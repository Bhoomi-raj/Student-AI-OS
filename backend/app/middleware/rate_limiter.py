
import time
import math

from collections import deque
from threading import Lock

from starlette.responses import JSONResponse
from starlette.datastructures import MutableHeaders


class RateLimitMiddleware:

    def __init__(
        self,
        app,
        max_clients=10000
    ):

        self.app = app

        self.max_clients = max_clients

        self.requests = {}

        self.lock = Lock()

        self.last_cleanup = time.monotonic()

        self.rules = {

            ("POST", "/api/v1/auth/login"): (
                10, 60
            ),

            ("POST", "/api/v1/auth/register"): (
                5, 60
            ),

            ("POST", "/api/v1/ai/chat"): (
                10, 60
            ),

            (
                "POST",
                "/api/v1/ai/recommendations/generate"
            ): (
                10, 60
            )
        }

        self.default_rule = (120, 60)


    # ======================================
    # CLIENT IDENTIFICATION
    # ======================================

    def get_client_ip(self, scope):

        client = scope.get("client")

        if client:
            return client[0]

        return "unknown"


    # ======================================
    # RATE LIMIT RULE
    # ======================================

    def get_rule(self, method, path):

        key = (method, path)

        if key in self.rules:

            limit, window = self.rules[key]

            return key, limit, window

        limit, window = self.default_rule

        return "general", limit, window


    # ======================================
    # EXEMPT ROUTES
    # ======================================

    def is_exempt(self, method, path):

        if method == "OPTIONS":
            return True

        return path in {

            "/health",

            "/api/v1/health/server",

            "/api/v1/health/database"
        }


    # ======================================
    # REMOVE EXPIRED RECORDS
    # ======================================

    def cleanup(self, now):

        if now - self.last_cleanup < 60:
            return

        expired_keys = []

        for key, entry in self.requests.items():

            timestamps, window = entry

            while (
                timestamps
                and timestamps[0] <= now - window
            ):

                timestamps.popleft()

            if not timestamps:

                expired_keys.append(key)

        for key in expired_keys:

            del self.requests[key]

        self.last_cleanup = now


    # ======================================
    # CHECK REQUEST LIMIT
    # ======================================

    def check_limit(
        self,
        client_ip,
        bucket,
        limit,
        window
    ):

        now = time.monotonic()

        key = (client_ip, bucket)

        with self.lock:

            self.cleanup(now)

            if key not in self.requests:

                if len(self.requests) >= self.max_clients:

                    return False, 0, window

                self.requests[key] = (
                    deque(),
                    window
                )

            timestamps, _ = self.requests[key]

            while (
                timestamps
                and timestamps[0] <= now - window
            ):

                timestamps.popleft()

            if len(timestamps) >= limit:

                retry_after = max(

                    1,

                    math.ceil(
                        window - (
                            now - timestamps[0]
                        )
                    )
                )

                return False, 0, retry_after

            timestamps.append(now)

            remaining = limit - len(timestamps)

            return True, remaining, 0


    # ======================================
    # MIDDLEWARE EXECUTION
    # ======================================

    async def __call__(
        self,
        scope,
        receive,
        send
    ):

        if scope["type"] != "http":

            await self.app(
                scope, receive, send
            )

            return

        method = scope.get("method", "")

        path = scope.get("path", "")

        if self.is_exempt(method, path):

            await self.app(
                scope, receive, send
            )

            return

        client_ip = self.get_client_ip(scope)

        bucket, limit, window = self.get_rule(
            method,
            path
        )

        allowed, remaining, retry_after = (
            self.check_limit(
                client_ip,
                bucket,
                limit,
                window
            )
        )

        if not allowed:

            response = JSONResponse(

                status_code=429,

                content={

                    "success": False,

                    "detail": (
                        "Too many requests. "
                        "Please try again later."
                    ),

                    "error_code": (
                        "RATE_LIMIT_EXCEEDED"
                    ),

                    "request_id": scope.get(
                        "state", {}
                    ).get("request_id")

                },

                headers={

                    "Retry-After": str(retry_after),

                    "X-RateLimit-Limit": str(limit),

                    "X-RateLimit-Remaining": "0"

                }
            )

            await response(
                scope, receive, send
            )

            return

        async def send_wrapper(message):

            if message["type"] == "http.response.start":

                headers = MutableHeaders(
                    scope=message
                )

                headers["X-RateLimit-Limit"] = (
                    str(limit)
                )

                headers["X-RateLimit-Remaining"] = (
                    str(remaining)
                )

            await send(message)

        await self.app(
            scope,
            receive,
            send_wrapper
        )
