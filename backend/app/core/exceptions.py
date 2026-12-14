
class AppException(Exception):

    def __init__(
        self,
        message: str,
        status_code: int = 400,
        error_code: str = "APPLICATION_ERROR"
    ):

        self.message = message
        self.status_code = status_code
        self.error_code = error_code

        super().__init__(message)


class NotFoundException(AppException):

    def __init__(self, message="Resource not found"):

        super().__init__(
            message=message,
            status_code=404,
            error_code="RESOURCE_NOT_FOUND"
        )


class ConflictException(AppException):

    def __init__(self, message="Resource conflict"):

        super().__init__(
            message=message,
            status_code=409,
            error_code="RESOURCE_CONFLICT"
        )


class UnauthorizedException(AppException):

    def __init__(self, message="Authentication required"):

        super().__init__(
            message=message,
            status_code=401,
            error_code="UNAUTHORIZED"
        )


class ForbiddenException(AppException):

    def __init__(self, message="Access forbidden"):

        super().__init__(
            message=message,
            status_code=403,
            error_code="FORBIDDEN"
        )


class BusinessValidationException(AppException):

    def __init__(self, message="Invalid operation"):

        super().__init__(
            message=message,
            status_code=422,
            error_code="BUSINESS_VALIDATION_ERROR"
        )


class ServiceUnavailableException(AppException):

    def __init__(self, message="Service unavailable"):

        super().__init__(
            message=message,
            status_code=503,
            error_code="SERVICE_UNAVAILABLE"
        )
