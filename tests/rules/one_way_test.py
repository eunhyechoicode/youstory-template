# 같은 일을 하는 방법은 하나입니다. 도우미가 있으면 그 속을 손으로 다시 쓰지 않습니다.
import re
from pathlib import Path

from tests.helpers.repository import code, expect_none, files_where, is_test

SERVER = code("server")


def without(sources: dict[str, str], *allowed: str) -> dict[str, str]:
    return {file: source for file, source in sources.items() if not file.startswith(allowed)}


def test_the_connection_to_the_database_is_made_in_one_place() -> None:
    found = files_where(
        without(code(), "server/db/", "conftest.py", "tests/"), r"\bcreate_engine\(|\bsessionmaker\(|\bSession\("
    )
    expect_none(
        found,
        "Take a Session: SessionDep in an address, open_session() outside a request, the session fixture in a test.",
    )


def test_only_a_repository_asks_the_database() -> None:
    # 규칙과 주소가 SQL을 알면, 같은 질문이 여러 곳에 흩어집니다.
    others = {file: source for file, source in without(SERVER, "server/db/").items() if not is_test(file)}
    others = {file: source for file, source in others.items() if Path(file).name != "repository.py"}
    found = files_where(others, r"\bselect\(|\.scalars?\(|\.execute\(|\bsession\.(add|delete|get)\(|\btext\(")
    expect_none(found, "Ask the database in repository.py.")


def test_an_address_returns_a_value_and_leaves_the_answer_to_fastapi() -> None:
    routes = {file: source for file, source in SERVER.items() if Path(file).name == "routes.py"}
    found = files_where(routes, r"\w*Response\b|\.model_validate\(|\.model_dump|\bSession\(|\bjson\.dumps\(")
    expect_none(found, "In routes.py, name what the address needs with Depends and return the value to answer.")


def test_a_test_gets_its_database_from_the_fixture() -> None:
    tests = {file: source for file, source in code("server", "fake_google").items() if is_test(file)}
    found = files_where(tests, r"\bSession\(|\bget_engine\(|CREATE DATABASE")
    expect_none(found, "Use the session and client fixtures of conftest.py.")


def test_a_folder_gives_out_only_what_another_folder_takes() -> None:
    found = []
    for file, source in SERVER.items():
        names = re.findall(r'"(\w+)"', "".join(re.findall(r"__all__ = \[([^\]]*)\]", source)))
        folder = str(Path(file).parent)
        module = folder.replace("/", ".")
        outside = [other for name, other in code().items() if not name.startswith(f"{folder}/")]
        takers = [
            other
            for other in outside
            if re.search(rf"from {module} import|from server import .*\b{Path(folder).name}\b", other)
        ]
        found += [f"{file}: {name}" for name in names if not any(re.search(rf"\b{name}\b", other) for other in takers)]
    expect_none(found, "Put a name in __all__ when the first other folder needs it, not before.")
