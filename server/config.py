# 설정과 secrets의 source of truth. 환경 변수와 .env는 이 파일만 읽습니다.
# 값은 .env(이 컴퓨터)나 서버의 환경 변수(실제 서비스)에 있고, 이 파일에는 이름과 뜻만 있습니다.
from functools import cache
from typing import Annotated

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

# 비어 있으면 안 되는 글자, 비어 있으면 안 되는 secret, 포트 번호.
Text = Annotated[str, Field(min_length=1)]
# SecretStr은 찍어도 값이 보이지 않습니다. 쓸 때만 get_secret_value()를 부릅니다.
Secret = Annotated[SecretStr, Field(min_length=1)]
Port = Annotated[int, Field(ge=1, le=65535)]


class Settings(BaseSettings):
    """이름은 .env의 이름을 소문자로 쓴 것입니다. 빠지거나 틀린 것이 있으면 이름과 이유를 말하고 멈춥니다."""

    # hide_input_in_errors: 틀린 값은 secret일 수 있어서 오류에 찍지 않습니다.
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", hide_input_in_errors=True)

    oidc_issuer: Text  # 가짜 구글이나 진짜 구글의 주소
    oidc_client_id: Text
    oidc_client_secret: Secret
    oidc_redirect_uri: Text
    admin_emails: Annotated[list[str], NoDecode]  # 쉼표로 나눔

    db_host: Text
    db_port: Port
    db_name: Text
    db_user: Text
    db_password: Secret

    server_port: Port  # 서버(FastAPI)가 열리는 포트
    data_dir: Text  # 영상과 표지
    games_dir: Text  # 게임 폴더
    test_mode: bool  # 1이면 테스트용 시계가 열림

    @field_validator("admin_emails", mode="before")
    @classmethod
    def split_emails(cls, value: str) -> list[str]:
        return [email.strip().lower() for email in value.split(",") if email.strip()]


@cache
def get_settings() -> Settings:
    """Singleton: 처음 부를 때 한 번만 읽습니다."""
    return Settings()
