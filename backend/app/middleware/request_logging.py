
import logging
import time
import uuid

from starlette.datastructures import MutableHeaders


logger = logging.getLogger(
    "student_ai_os.requests"
)


class RequestLoggingMiddleware:

    def __init__(self, app):

        self.app = app

    async def __call__(
        self,
        scope,
        receive,
        send
    ):

        if scope["type"] != "http":

            await self.app(
                scope,
                receive,
                send
            )

            return

        request_id = uuid.uuid4().hex

        scope.setdefault(
            "state", {}
        )["request_id"] = request_id

        method = scope.get(
            "method", "UNKNOWN"
        )

        start_time = time.perf_counter()

        status_code = 500

        response_started = False

        async def send_wrapper(message):

            nonlocal status_code
            nonlocal response_started

            if message["type"] == "http.response.start":

                response_started = True

                status_code = message["status"]

                headers = MutableHeaders(
                    scope=message
                )

                duration_ms = (
                    time.perf_counter() - start_time
                ) * 1000

                headers["X-Request-ID"] = request_id

                headers["X-Response-Time-MS"] = (
                    f"{duration_ms:.2f}"
                )

            await send(message)

        try:

            await self.app(
                scope,
                receive,
                send_wrapper
            )

        except Exception:

            logger.error(
                "Request failed | request_id=%s",
                request_id
            )

            raise

        finally:

            duration_ms = (
                time.perf_counter() - start_time
            ) * 1000

            route = scope.get("route")

            route_path = getattr(
                route,
                "path",
                "<unmatched>"
            )

            log_level = (

                logging.ERROR

                if status_code >= 500

                else logging.WARNING

                if status_code >= 400

                else logging.INFO
            )

            logger.log(

                log_level,

                (
                    "request_id=%s | "
                    "method=%s | "
                    "route=%s | "
                    "status=%s | "
                    "duration_ms=%.2f | "
                    "response_started=%s"
                ),

                request_id,

                method,

                route_path,

                status_code,

                duration_ms,

                response_started
            )
