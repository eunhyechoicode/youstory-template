# 폴더와 파일이 서로 이어지는 방향.
import re
from pathlib import Path

from tests.helpers.repository import code, expect_none, is_test

# 뒤의 폴더가 앞의 폴더를 씁니다. 반대로는 쓰지 않습니다.
ORDER = ["accounting", "ranking", "badges", "placement"]
PYTHON_IMPORT = re.compile(r"^\s*(?:from|import)\s+([\w.]+)", re.MULTILINE)
TYPESCRIPT_IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]""")


def imports_of(file: str, source: str) -> list[str]:
    return (PYTHON_IMPORT if file.endswith(".py") else TYPESCRIPT_IMPORT).findall(source)


def is_wrong(file: str, path: str) -> bool:
    # 가짜 구글과 서버는 따로 실행되는 프로그램이라 서로 가져오지 않습니다.
    if file.startswith("server/") and path.startswith("fake_google"):
        return True
    if file.startswith("fake_google/") and path.startswith("server"):
        return True
    # 서버의 코드는 테스트의 준비물을 가져오지 않습니다.
    if file.startswith("server/") and not is_test(file) and path.startswith(("tests", "conftest")):
        return True
    concept = file.split("/")[1] if file.startswith("server/") else ""
    later = ORDER[ORDER.index(concept) + 1 :] if concept in ORDER else []
    return any(path.startswith(f"server.{folder}") for folder in later)


def test_imports_go_in_one_direction() -> None:
    found = [
        f"{file} -> {path}"
        for file, source in code("server", "fake_google").items()
        for path in imports_of(file, source)
        if is_wrong(file, path)
    ]
    expect_none(found, "Turn the import around.")


def test_a_test_stands_beside_its_code_and_imports_no_other_test() -> None:
    tests = {file: source for file, source in code("server", "fake_google", "web/src").items() if is_test(file)}
    beside = {file: re.sub(r"_test\.py$", ".py", re.sub(r"\.test\.(tsx?)$", r".\1", file)) for file in tests}
    alone = [file for file, code_file in beside.items() if not Path(code_file).exists()]
    shared = [
        f"{file} -> {path}"
        for file, source in tests.items()
        for path in imports_of(file, source)
        if re.search(r"(_test|\.test)$", path)
    ]
    expect_none(alone + shared, "Give the test the name of its code file; put helpers in conftest.py.")
