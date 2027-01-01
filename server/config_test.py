import re
from collections.abc import Callable
from pathlib import Path

import pytest
from pydantic import ValidationError

from server.config import Settings

EXAMPLE_TEXT = Path(".env.example").read_text()
EXAMPLE = dict(re.findall(r"^(\w+)=(.*)$", EXAMPLE_TEXT, re.MULTILINE))
FILLED = EXAMPLE | {"OIDC_CLIENT_SECRET": "hush-1", "DB_PASSWORD": "hush-2"}


type Read = Callable[[dict[str, str]], Settings]


@pytest.fixture
def read(monkeypatch: pytest.MonkeyPatch) -> Read:
    """.env 파일과 이 컴퓨터의 환경 변수 대신, 받은 값만으로 설정을 읽습니다."""

    def read_from(values: dict[str, str]) -> Settings:
        for name in EXAMPLE:
            monkeypatch.delenv(name, raising=False)
        for name, value in values.items():
            monkeypatch.setenv(name, value)
        return Settings(_env_file=None)

    return read_from


def test_env_example_has_every_setting_and_leaves_only_the_secrets_empty(read: Read) -> None:
    with pytest.raises(ValidationError) as caught:
        read(EXAMPLE)
    assert {error["loc"][0] for error in caught.value.errors()} == {"oidc_client_secret", "db_password"}
    assert read(FILLED).db_password.get_secret_value() == "hush-2"


def test_env_example_has_no_setting_that_nobody_reads() -> None:
    read_by_server = {name.upper() for name in Settings.model_fields}
    assert read_by_server == set(EXAMPLE)


def test_a_printed_config_does_not_show_a_secret(read: Read) -> None:
    settings = read(FILLED)
    for shown in (repr(settings), settings.model_dump_json(), str(settings.db_password)):
        assert "hush" not in shown
        assert "**********" in shown


def test_env_example_marks_exactly_the_empty_settings_as_secret() -> None:
    marked = re.findall(r"^# \[SECRET\] .+\n(\w+)=", EXAMPLE_TEXT, re.MULTILINE)
    assert sorted(marked) == sorted(name for name, value in EXAMPLE.items() if not value)


def test_a_wrong_setting_is_named_and_its_value_is_not_shown(read: Read) -> None:
    with pytest.raises(ValidationError) as caught:
        read(FILLED | {"DB_PORT": "70000", "DB_PASSWORD": "hush-3", "TEST_MODE": "maybe"})
    assert "db_port" in str(caught.value)
    assert "test_mode" in str(caught.value)
    assert "70000" not in str(caught.value)
    assert "hush" not in str(caught.value)


def test_admin_emails_are_split_by_comma_and_lowered(read: Read) -> None:
    assert read(FILLED | {"ADMIN_EMAILS": "Admin@example.com, mina@example.com"}).admin_emails == [
        "admin@example.com",
        "mina@example.com",
    ]
