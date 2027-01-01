# 오류의 종류, 상태 번호, 대답의 모양. 규칙은 AppError를 던지고, middleware가 한곳에서 대답으로 바꿉니다.
from enum import StrEnum

from server.api_model import ApiModel


class ErrorCode(StrEnum):
    INVALID_INPUT = "invalid_input"
    LOGIN_REQUIRED = "login_required"
    NOT_ALLOWED = "not_allowed"
    NOT_FOUND = "not_found"
    METHOD_NOT_ALLOWED = "method_not_allowed"
    CONFLICT = "conflict"
    UNEXPECTED = "unexpected"


STATUS: dict[ErrorCode, int] = {
    ErrorCode.INVALID_INPUT: 400,
    ErrorCode.LOGIN_REQUIRED: 401,
    ErrorCode.NOT_ALLOWED: 403,
    ErrorCode.NOT_FOUND: 404,
    ErrorCode.METHOD_NOT_ALLOWED: 405,
    ErrorCode.CONFLICT: 409,
    ErrorCode.UNEXPECTED: 500,
}


class AppError(Exception):
    """message는 사용자에게 보입니다: 무엇이 잘못됐고 무엇을 하면 되는지 씁니다.

    fields에는 틀린 입력 칸의 이름과 이유를 넣습니다. 화면이 그 칸 아래에 보여 줍니다.
    """

    def __init__(self, code: ErrorCode, message: str, fields: dict[str, str] | None = None) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.fields = fields or {}


class ErrorDetail(ApiModel):
    code: ErrorCode
    message: str
    request_id: str
    fields: dict[str, str]


class ErrorAnswer(ApiModel):
    """모든 오류의 대답. 화면은 이 모양 하나만 읽습니다."""

    error: ErrorDetail
