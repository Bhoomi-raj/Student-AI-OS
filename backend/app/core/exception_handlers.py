
import logging

from fastapi import FastAPI, Request

from fastapi.exceptions import RequestValidationError

from fastapi.responses import JSONResponse

from fastapi.encoders import jsonable_encoder

from starlette.exceptions import HTTPException

from sqlalchemy.exc import (
    SQLAlchemyError,
    IntegrityError
)

from app.core.exceptions import AppException


logger = logging.getLogger("student_ai_os.errors")


# ==========================================
# REQUEST ID
# ==========================================

def get_request_id(request: Request):

    return getattr(
        request.state,
        "request_id",
        None
    )


# ==========================================
# STANDARD ERROR RESPONSE
# ==========================================

def build_error_response(
    request: Request,
    status_code: int,
    detail,
    error_code: str,
    headers=None
):

    response_headers = dict(headers or {})

    request_id = get_request_id(request)

    if request_id:

        response_headers["X-Request-ID"] = request_id

    return JSONResponse(

        status_code=status_code,

        content=jsonable_encoder({

            "success": False,

            "detail": detail,

            "error_code": error_code,

            "request_id": request_id

        }),

        headers=response_headers
    )


# ==========================================
# APPLICATION EXCEPTIONS
# ==========================================

async def app_exception_handler(
    request: Request,
    exc: AppException
):

    return build_error_response(

        request=request,

        status_code=exc.status_code,

        detail=exc.message,

        error_code=exc.error_code
    )


# ==========================================
# HTTP EXCEPTIONS
# ==========================================

async def http_exception_handler(
    request: Request,
    exc: HTTPException
):

    error_codes = {

        400: "BAD_REQUEST",
        401: "UNAUTHORIZED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        405: "METHOD_NOT_ALLOWED",
        409: "CONFLICT",
        422: "VALIDATION_ERROR",
        429: "RATE_LIMIT_EXCEEDED",
        500: "INTERNAL_SERVER_ERROR",
        502: "BAD_GATEWAY",
        503: "SERVICE_UNAVAILABLE",
        504: "GATEWAY_TIMEOUT"
    }

    return build_error_response(

        request=request,

        status_code=exc.status_code,

        detail=exc.detail,

        error_code=error_codes.get(
            exc.status_code,
            "HTTP_ERROR"
        ),

        headers=exc.headers
    )


# ==========================================
# REQUEST VALIDATION ERRORS
# ==========================================

async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):

    errors = []

    for error in exc.errors():

        errors.append({

            "loc": error.get("loc", []),

            "msg": error.get("msg", "Invalid value"),

            "type": error.get("type", "validation_error")
        })

    return build_error_response(

        request=request,

        status_code=422,

        detail=errors,

        error_code="VALIDATION_ERROR"
    )


# ==========================================
# DATABASE EXCEPTIONS
# ==========================================

async def database_exception_handler(
    request: Request,
    exc: SQLAlchemyError
):

    logger.error(
        "Database error | request_id=%s | type=%s",
        get_request_id(request),
        type(exc).__name__
    )

    if isinstance(exc, IntegrityError):

        return build_error_response(

            request=request,

            status_code=409,

            detail="Database constraint conflict",

            error_code="DATABASE_CONFLICT"
        )

    return build_error_response(

        request=request,

        status_code=500,

        detail="A database operation failed",

        error_code="DATABASE_ERROR"
    )


# ==========================================
# UNEXPECTED EXCEPTIONS
# ==========================================

async def unexpected_exception_handler(
    request: Request,
    exc: Exception
):

    logger.error(
        "Unexpected error | request_id=%s | type=%s",
        get_request_id(request),
        type(exc).__name__
    )

    return build_error_response(

        request=request,

        status_code=500,

        detail="An unexpected server error occurred",

        error_code="INTERNAL_SERVER_ERROR"
    )


# ==========================================
# REGISTER ALL HANDLERS
# ==========================================

def register_exception_handlers(app: FastAPI):

    app.add_exception_handler(
        AppException,
        app_exception_handler
    )

    app.add_exception_handler(
        HTTPException,
        http_exception_handler
    )

    app.add_exception_handler(
        RequestValidationError,
        validation_exception_handler
    )

    app.add_exception_handler(
        SQLAlchemyError,
        database_exception_handler
    )

    app.add_exception_handler(
        Exception,
        unexpected_exception_handler
    )
