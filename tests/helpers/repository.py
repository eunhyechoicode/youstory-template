# 규칙 테스트가 함께 쓰는 것: 저장소의 파일 목록과 글자를 읽는 도우미.
import re
import subprocess
from pathlib import Path

# 도구가 만드는 파일과 shadcn의 부품. 우리가 쓴 코드가 아니라서 규칙을 적용하지 않습니다.
GENERATED = re.compile(
    r"(^|/)(package-lock\.json|uv\.lock|openapi\.json|ui\.lock\.json)$"
    r"|^web/src/(api|components/ui)/|^server/db/migrations/versions/|^docs/|^samples/"
)
TEXT = re.compile(r"\.(py|tsx?|mjs|json|md|html|ya?ml|toml|css|sh|mako)$|(^|/)(\.[\w.-]+|[A-Z]\w*)$")
CODE = re.compile(r"\.(py|tsx?|mjs)$")
TEST = re.compile(r"(_test\.py|\.test\.tsx?)$")
LITERAL = re.compile(r"""(['"`])((?:(?!\1).)*)\1""")

listed = subprocess.run(
    ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    capture_output=True,
    text=True,
    check=True,
).stdout.split("\0")
FILES = [file for file in listed if file and Path(file).is_file() and not GENERATED.search(file)]
# 파일의 이름과 그 글자. 글자로 읽을 수 있는 파일만 있습니다.
SOURCES = {file: Path(file).read_text() for file in FILES if TEXT.search(file)}


def is_rule_file(file: str) -> bool:
    """규칙 테스트 자신. 찾는 글자가 테스트 안에 적혀 있으므로 몇몇 규칙에서 뺍니다."""
    return file.startswith("tests/")


def is_test(file: str) -> bool:
    return bool(TEST.search(file)) or file == "conftest.py"


def code(*folders: str) -> dict[str, str]:
    """코드 파일. 폴더를 주면 그 안의 것만 돌려줍니다: code("server", "fake_google")"""
    starts = tuple(f"{folder}/" for folder in folders) or ("",)
    return {file: source for file, source in SOURCES.items() if CODE.search(file) and file.startswith(starts)}


def literals_of(source: str) -> list[str]:
    """코드에 적힌 글자. 주석과 설명글(docstring)에 적힌 것은 코드가 아니라서 뺍니다."""
    spoken = re.sub(r'''"""[\s\S]*?"""|^\s*(#|//).*$|\s(#|//) .*$''', "", source, flags=re.MULTILINE)
    return [found[1] for found in LITERAL.findall(spoken) if found[1]]


def files_where(sources: dict[str, str], pattern: str) -> list[str]:
    """pattern이 나오는 파일의 이름."""
    return [file for file, source in sources.items() if re.search(pattern, source, re.MULTILINE)]


def expect_none(found: list[str], rule: str) -> None:
    assert not found, f"{rule}\n" + "\n".join(found)
