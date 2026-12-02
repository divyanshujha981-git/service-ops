from fastapi import HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from constants import ErrorCode


async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    error_code = (exc.headers or {}).get("X-Error-Code", ErrorCode.INTERNAL_SERVER_ERROR.value)
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "error_code": error_code},
    )


async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors(), "error_code": ErrorCode.VALIDATION_ERROR.value},
    )