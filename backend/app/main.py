from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.logging import configure_logging
from app.core.exception_handlers import register_exception_handlers

from app.middleware.rate_limiter import RateLimitMiddleware
from app.middleware.security_headers import SecurityHeadersMiddleware
from app.middleware.request_logging import RequestLoggingMiddleware

import app.models


# ==========================================
# APPLICATION INITIALIZATION
# ==========================================

configure_logging()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG
)

register_exception_handlers(app)


# ==========================================
# RATE LIMITING
# ==========================================

if settings.RATE_LIMIT_ENABLED:

    app.add_middleware(
        RateLimitMiddleware
    )


# ==========================================
# SECURITY HEADERS
# ==========================================

app.add_middleware(
    SecurityHeadersMiddleware,
    production=(
        settings.APP_ENV.lower() == "production"
    )
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

allowed_origins = [
    origin.strip().rstrip("/")
    for origin in settings.CORS_ORIGINS.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,

    allow_origins=allowed_origins,

    allow_credentials=False,

    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allow_headers=[
        "Authorization",
        "Content-Type"
    ],

    expose_headers=[
        "X-Request-ID",
        "X-Response-Time-MS",
        "X-RateLimit-Limit",
        "X-RateLimit-Remaining",
        "Retry-After"
    ],

    max_age=600
)


# ==========================================
# REQUEST LOGGING
# ==========================================

app.add_middleware(
    RequestLoggingMiddleware
)


# ==========================================
# API ROUTER
# ==========================================

app.include_router(
    api_router,
    prefix="/api/v1"
)


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
def root():

    return {
        "message": "Welcome to Student AI OS",
        "version": settings.APP_VERSION
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health_check():

    return {
        "server": "Student AI OS",
        "status": "healthy"
    }