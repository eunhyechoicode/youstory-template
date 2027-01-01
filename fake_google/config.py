# 가짜 구글의 설정. 앱과 같은 .env의 같은 이름을 읽으므로 둘이 달라질 수 없습니다.
# 가짜 구글은 따로 실행되는 프로그램이라 server/config.py를 가져오지 않습니다.
# fake_google/에서 환경 변수와 .env를 읽는 곳은 이 파일뿐입니다.
from urllib.parse import urlsplit

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", hide_input_in_errors=True)

    oidc_issuer: str
    oidc_client_id: str = Field(min_length=1)
    oidc_client_secret: str = Field(min_length=1)
    oidc_redirect_uri: str = Field(min_length=1)

    @field_validator("oidc_issuer")
    @classmethod
    def only_on_this_computer(cls, issuer: str) -> str:
        # 누구로든 로그인할 수 있으므로, 진짜 구글의 주소나 실제 서비스의 주소로는 켜지지 않습니다.
        if urlsplit(issuer).hostname != "localhost":
            raise ValueError("OIDC_ISSUER가 http://localhost:<port>일 때만 가짜 구글을 켭니다.")
        return issuer

    @property
    def port(self) -> int:
        return urlsplit(self.oidc_issuer).port or 80
