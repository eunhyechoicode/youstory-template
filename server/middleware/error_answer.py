# 오류를 대답으로 바꾸는 하나뿐인 곳. 규칙은 AppError를 던지기만 합니다.
import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from server.errors import STATUS, AppError, ErrorAnswer, ErrorCode, ErrorDetail
from server.middleware.request_id import REQUEST_ID_HEADER, request_id_of

logger = logging.getLogger(__name__)

# 입력 칸이 틀렸을 때 보여 주는 말. 여기에 없는 종류는 WRONG_VALUE로 대답합니다.
FIELD_MESSAGES = {
    "missing": "꼭 적어야 합니다.",
    "string_too_short": "너무 짧습니다.",
    "string_too_long": "너무 깁니다.",
}
WRONG_VALUE = "값이 틀렸습니다."
METHOD_NOT_ALLOWED = 405


def to_response(error: AppError, request: Request) -> JSONResponse:
    request_id = request_id_of(request)
    detail = ErrorDetail(code=error.code, message=error.message, request_id=request_id, fields=error.fields)
    content = ErrorAnswer(error=detail).model_dump(mode="json", by_alias=True)
    return JSONResponse(content, status_code=STATUS[error.code], headers={REQUEST_ID_HEADER: request_id})


def add_error_answers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    def answer_app_error(request: Request, error: AppError) -> JSONResponse:
        return to_response(error, request)

    @app.exception_handler(RequestValidationError)
    def answer_wrong_input(request: Request, error: RequestValidationError) -> JSONResponse:
        # FastAPI가 요청의 모양을 검사하다 찾은 것을, 칸의 이름과 이유로 바꿉니다.
        fields = {str(found["loc"][-1]): FIELD_MESSAGES.get(found["type"], WRONG_VALUE) for found in error.errors()}
        return to_response(AppError(ErrorCode.INVALID_INPUT, "입력을 확인해 주세요.", fields), request)

    @app.exception_handler(HTTPException)
    def answer_no_such_route(request: Request, error: HTTPException) -> JSONResponse:
        # FastAPI가 주소를 찾다가 던집니다: 주소는 있는데 방법(GET, POST)이 다르면 405, 주소가 없으면 404.
        if error.status_code == METHOD_NOT_ALLOWED:
            return to_response(AppError(ErrorCode.METHOD_NOT_ALLOWED, "이 주소에서 쓸 수 없는 방법입니다."), request)
        return to_response(AppError(ErrorCode.NOT_FOUND, "없는 주소입니다."), request)

    @app.exception_handler(Exception)
    def answer_unexpected(request: Request, error: Exception) -> JSONResponse:
        # 모르는 오류는 자세한 내용을 밖으로 보내지 않으므로, 찾을 수 있게 요청 번호와 함께 남깁니다.
        logger.error("요청 %s", request_id_of(request), exc_info=error)
        return to_response(AppError(ErrorCode.UNEXPECTED, "잠시 뒤에 다시 시도해 주세요."), request)
