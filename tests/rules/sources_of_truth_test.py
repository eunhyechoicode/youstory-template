# 한 가지는 한곳에만: 설정, 시각, 버전, enum의 낱말, 게임의 이름, 주소.
import re
from pathlib import Path

from tests.helpers.repository import FILES, SOURCES, code, expect_none, files_where, is_rule_file, is_test, literals_of

NOT_TESTS = {file: source for file, source in code("server", "web/src").items() if not is_test(file)}
ENUM_BODY = re.compile(r"class \w+\(StrEnum\):\n(?:(?:    .*)?\n)+")


def test_the_versions_of_the_tools_stand_only_in_tool_versions() -> None:
    again = [file for file in FILES if Path(file).name in {".nvmrc", ".node-version", ".python-version"}]
    sources = {file: source for file, source in SOURCES.items() if not is_rule_file(file)}
    written = r'\bnode-version\s*:|\bpython-version\s*:|\bFROM\s+(node|python):|image:\s*(node|python):|"engines"\s*:'
    expect_none(again + files_where(sources, written), "Read .tool-versions instead.")


def test_only_the_config_files_read_the_environment() -> None:
    allowed = ("server/config.py", "fake_google/config.py", "scripts/setup.py", "web/vite.config.ts")
    sources = {file: source for file, source in code().items() if file not in allowed and not is_test(file)}
    found = files_where(sources, r"\bos\.environ\b|\bos\.getenv\b|\bprocess\.env\b|\bimport\.meta\.env\b|\bloadEnv\(")
    expect_none(found, "Use get_settings().")


def test_only_the_clock_asks_for_the_time() -> None:
    sources = {
        file: source for file, source in code("server").items() if not is_test(file) and file != "server/clock.py"
    }
    python = r"\bdatetime\.(now|utcnow|today)\(|\bdate\.today\(|\btime\.time\("
    sql = r"\bfunc\.now\(|\bnow\(\)['\"]|current_(timestamp|date)"
    expect_none(files_where(sources, f"{python}|{sql}"), "Take the time from clock.py and give it to SQL as a value.")


def test_a_word_of_an_enum_is_not_typed_again() -> None:
    server = {file: source for file, source in code("server").items() if not is_test(file)}
    words = {word for source in server.values() for body in ENUM_BODY.findall(source) for word in literals_of(body)}
    found = [
        f"{file}: '{word}'"
        for file, source in server.items()
        for word in literals_of(ENUM_BODY.sub("", source))
        if word in words
    ]
    expect_none(found, "Use the member of the enum.")


def test_no_game_id_in_the_server_or_the_screens() -> None:
    ids = {folder.name for folder in Path("games").iterdir() if folder.is_dir()}
    found = [f"{file}: '{word}'" for file, source in NOT_TESTS.items() for word in literals_of(source) if word in ids]
    expect_none(found, "Read game.json instead.")


def test_an_address_of_the_api_is_written_once_in_the_server() -> None:
    # 화면은 주소를 적지 않습니다. make openapi가 만든 web/src/api/의 함수를 부릅니다.
    # 화면에서 주소를 적는 곳은 파일을 올리는 한 파일뿐입니다.
    written = ("server/app.py", "web/src/upload-file.ts")
    sources = {file: source for file, source in NOT_TESTS.items() if file not in written}
    found = [file for file, source in sources.items() if any("/api/" in literal for literal in literals_of(source))]
    expect_none(found, "In the server use API_V1 of app.py; in a screen call a function of web/src/api/.")
