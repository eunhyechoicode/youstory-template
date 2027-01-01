# 설정이 빠졌거나 위험하면 켜지지 않는지 확인합니다.
import pytest
from pydantic import ValidationError

from fake_google.config import Settings

GOOD = {
    "OIDC_ISSUER": "http://localhost:9000",
    "OIDC_CLIENT_ID": "id",
    "OIDC_CLIENT_SECRET": "secret",
    "OIDC_REDIRECT_URI": "http://localhost:3000/auth/callback",
}


def read(monkeypatch: pytest.MonkeyPatch, change: dict[str, str]) -> Settings:
    for name, value in (GOOD | change).items():
        monkeypatch.setenv(name, value)
    return Settings(_env_file=None)


def test_reads_the_same_four_settings_as_the_app(monkeypatch: pytest.MonkeyPatch) -> None:
    settings = read(monkeypatch, {})
    assert settings.oidc_client_secret == "secret"
    assert settings.port == 9000


def test_names_a_missing_setting_and_never_starts_for_the_real_google(monkeypatch: pytest.MonkeyPatch) -> None:
    with pytest.raises(ValidationError, match="oidc_client_secret"):
        read(monkeypatch, {"OIDC_CLIENT_SECRET": ""})
    with pytest.raises(ValidationError, match="localhost"):
        read(monkeypatch, {"OIDC_ISSUER": "https://accounts.google.com"})
