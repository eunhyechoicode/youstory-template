# OAuth 규격이 정한 오류. code는 규격의 낱말(invalid_grant 등)이고 그대로 대답에 나갑니다.
class OAuthError(Exception):
    def __init__(self, code: str, message: str, status: int = 400) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status = status
