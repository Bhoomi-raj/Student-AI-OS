
import pytest

from fastapi import FastAPI

from fastapi.testclient import TestClient

from fastapi.middleware.cors import CORSMiddleware

from app.middleware.rate_limiter import (
    RateLimitMiddleware
)

from app.middleware.security_headers import (
    SecurityHeadersMiddleware
)


# ==========================================
# TEST APPLICATION
# ==========================================

def create_test_app():

    app = FastAPI()

    app.add_middleware(
        RateLimitMiddleware
    )

    app.add_middleware(
        SecurityHeadersMiddleware
    )

    app.add_middleware(

        CORSMiddleware,

        allow_origins=[
            "http://localhost:5173"
        ],

        allow_methods=["GET", "POST"],

        allow_headers=[
            "Authorization",
            "Content-Type"
        ]
    )

    @app.get("/api/v1/test")
    def test_endpoint():

        return {"message": "Success"}

    @app.post("/api/v1/auth/login")
    def login():

        return {"message": "Login"}

    @app.post("/api/v1/auth/register")
    def register():

        return {"message": "Register"}

    @app.post("/api/v1/ai/chat")
    def chat():

        return {"message": "Chat"}

    @app.get("/health")
    def health():

        return {"status": "healthy"}

    return app


# ==========================================
# RATE LIMIT TESTS
# ==========================================

@pytest.mark.parametrize(
    "path,limit",
    [
        ("/api/v1/auth/login", 10),
        ("/api/v1/auth/register", 5),
        ("/api/v1/ai/chat", 10)
    ]
)
def test_sensitive_rate_limits(
    path,
    limit
):

    with TestClient(create_test_app()) as client:

        for _ in range(limit):

            response = client.post(path)

            assert response.status_code == 200

        response = client.post(path)

        assert response.status_code == 429

        assert response.json()["error_code"] == (
            "RATE_LIMIT_EXCEEDED"
        )

        assert "Retry-After" in response.headers


def test_general_rate_limit():

    with TestClient(create_test_app()) as client:

        for _ in range(120):

            response = client.get(
                "/api/v1/test"
            )

            assert response.status_code == 200

        response = client.get(
            "/api/v1/test"
        )

        assert response.status_code == 429


def test_rate_limit_headers():

    with TestClient(create_test_app()) as client:

        response = client.get(
            "/api/v1/test"
        )

        assert response.headers[
            "X-RateLimit-Limit"
        ] == "120"

        assert response.headers[
            "X-RateLimit-Remaining"
        ] == "119"


def test_health_exemption():

    with TestClient(create_test_app()) as client:

        for _ in range(130):

            response = client.get("/health")

            assert response.status_code == 200


def test_rate_limit_window_expiration(
    monkeypatch
):

    from app.middleware import rate_limiter

    clock = [1000.0]

    monkeypatch.setattr(
        rate_limiter.time,
        "monotonic",
        lambda: clock[0]
    )

    limiter = RateLimitMiddleware(
        app=None
    )

    first = limiter.check_limit(
        "test-client",
        "test-bucket",
        1,
        60
    )

    assert first[0] is True

    second = limiter.check_limit(
        "test-client",
        "test-bucket",
        1,
        60
    )

    assert second[0] is False

    clock[0] += 61

    third = limiter.check_limit(
        "test-client",
        "test-bucket",
        1,
        60
    )

    assert third[0] is True


# ==========================================
# SECURITY HEADER TESTS
# ==========================================

@pytest.mark.parametrize(
    "header,expected",
    [
        ("X-Content-Type-Options", "nosniff"),
        ("X-Frame-Options", "DENY"),
        ("Referrer-Policy", "no-referrer"),
        ("Cache-Control", "no-store"),
        ("X-XSS-Protection", "0")
    ]
)
def test_security_headers(
    header,
    expected
):

    with TestClient(create_test_app()) as client:

        response = client.get(
            "/api/v1/test"
        )

        assert response.headers[header] == expected


def test_content_security_policy():

    with TestClient(create_test_app()) as client:

        response = client.get(
            "/api/v1/test"
        )

        assert "Content-Security-Policy" in (
            response.headers
        )


def test_hsts_disabled_in_development():

    with TestClient(create_test_app()) as client:

        response = client.get(
            "/api/v1/test"
        )

        assert "Strict-Transport-Security" not in (
            response.headers
        )


# ==========================================
# CORS TESTS
# ==========================================

def test_allowed_origin():

    with TestClient(create_test_app()) as client:

        response = client.get(

            "/api/v1/test",

            headers={
                "Origin": "http://localhost:5173"
            }
        )

        assert response.headers[
            "Access-Control-Allow-Origin"
        ] == "http://localhost:5173"


def test_disallowed_origin():

    with TestClient(create_test_app()) as client:

        response = client.get(

            "/api/v1/test",

            headers={
                "Origin": "https://untrusted.example"
            }
        )

        assert "Access-Control-Allow-Origin" not in (
            response.headers
        )


def test_cors_preflight():

    with TestClient(create_test_app()) as client:

        response = client.options(

            "/api/v1/test",

            headers={

                "Origin": "http://localhost:5173",

                "Access-Control-Request-Method": "GET",

                "Access-Control-Request-Headers": (
                    "Authorization"
                )
            }
        )

        assert response.status_code == 200
