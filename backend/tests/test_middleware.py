
from fastapi import FastAPI, HTTPException

from fastapi.testclient import TestClient

from app.core.exception_handlers import (
    register_exception_handlers
)

from app.core.exceptions import NotFoundException

from app.middleware.request_logging import (
    RequestLoggingMiddleware
)


def create_test_app():

    app = FastAPI()

    register_exception_handlers(app)

    app.add_middleware(
        RequestLoggingMiddleware
    )

    @app.get("/success")
    def success():

        return {"message": "Success"}

    @app.get("/not-found")
    def not_found():

        raise HTTPException(
            status_code=404,
            detail="Resource not found"
        )

    @app.get("/custom-error")
    def custom_error():

        raise NotFoundException()

    @app.get("/validation")
    def validation(value: int):

        return {"value": value}

    @app.get("/server-error")
    def server_error():

        raise RuntimeError(
            "Private internal error"
        )

    @app.get("/unauthorized")
    def unauthorized():

        raise HTTPException(
            status_code=401,
            detail="Authentication required",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )

    return app


def test_request_id_header():

    with TestClient(create_test_app()) as client:

        response = client.get("/success")

        assert response.status_code == 200

        assert "X-Request-ID" in response.headers

        assert len(
            response.headers["X-Request-ID"]
        ) == 32


def test_unique_request_ids():

    with TestClient(create_test_app()) as client:

        first = client.get("/success")

        second = client.get("/success")

        assert first.headers["X-Request-ID"] != (
            second.headers["X-Request-ID"]
        )


def test_response_time_header():

    with TestClient(create_test_app()) as client:

        response = client.get("/success")

        assert float(
            response.headers["X-Response-Time-MS"]
        ) >= 0


def test_http_exception():

    with TestClient(create_test_app()) as client:

        response = client.get("/not-found")

        assert response.status_code == 404

        data = response.json()

        assert data["success"] is False

        assert data["error_code"] == "NOT_FOUND"

        assert data["request_id"] == (
            response.headers["X-Request-ID"]
        )


def test_custom_exception():

    with TestClient(create_test_app()) as client:

        response = client.get("/custom-error")

        assert response.status_code == 404

        assert response.json()["error_code"] == (
            "RESOURCE_NOT_FOUND"
        )


def test_validation_error():

    with TestClient(create_test_app()) as client:

        response = client.get(
            "/validation?value=invalid"
        )

        assert response.status_code == 422

        assert response.json()["error_code"] == (
            "VALIDATION_ERROR"
        )

        assert "input" not in (
            response.json()["detail"][0]
        )


def test_internal_error_privacy():

    with TestClient(
        create_test_app(),
        raise_server_exceptions=False
    ) as client:

        response = client.get("/server-error")

        assert response.status_code == 500

        assert "Private internal error" not in (
            response.text
        )

        assert response.json()["error_code"] == (
            "INTERNAL_SERVER_ERROR"
        )

        assert response.json()["request_id"] == (
            response.headers["X-Request-ID"]
        )


def test_authentication_header_preserved():

    with TestClient(create_test_app()) as client:

        response = client.get("/unauthorized")

        assert response.status_code == 401

        assert response.headers[
            "WWW-Authenticate"
        ] == "Bearer"
