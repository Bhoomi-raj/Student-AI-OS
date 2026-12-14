
from starlette.datastructures import MutableHeaders


class SecurityHeadersMiddleware:

    def __init__(
        self,
        app,
        production=False
    ):

        self.app = app

        self.production = production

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

        path = scope.get("path", "")

        async def send_wrapper(message):

            if message["type"] == "http.response.start":

                headers = MutableHeaders(
                    scope=message
                )

                headers["X-Content-Type-Options"] = (
                    "nosniff"
                )

                headers["X-Frame-Options"] = (
                    "DENY"
                )

                headers["Referrer-Policy"] = (
                    "no-referrer"
                )

                headers["Permissions-Policy"] = (
                    "camera=(), "
                    "microphone=(), "
                    "geolocation=()"
                )

                headers["X-XSS-Protection"] = "0"

                # Prevent caching private API responses

                if path.startswith("/api/"):

                    headers["Cache-Control"] = (
                        "no-store"
                    )

                    headers["Content-Security-Policy"] = (
                        "default-src 'none'; "
                        "frame-ancestors 'none'; "
                        "base-uri 'none'"
                    )

                # Enable HSTS only for HTTPS production

                if (
                    self.production
                    and scope.get("scheme") == "https"
                ):

                    headers[
                        "Strict-Transport-Security"
                    ] = "max-age=31536000"

            await send(message)

        await self.app(
            scope,
            receive,
            send_wrapper
        )
