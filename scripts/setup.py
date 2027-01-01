# 저장소를 받은 뒤, 그리고 설정이 늘었을 때 실행합니다: make setup
# 1. .env.example에 있는데 .env에 없는 이름을 더합니다. 있는 값은 바꾸지 않습니다.
#    환경 변수로 받은 값이 있으면 그 값을 적습니다. 팀 컨테이너의 DB_PASSWORD가 그렇습니다.
# 2. commit할 때마다 secret을 찾는 hook을 켭니다.
import os
import re
import subprocess
import sys
from pathlib import Path
from secrets import token_hex

ENV = Path(".env")
HOOK = Path(".githooks/pre-commit")


def names_and_values(text: str) -> dict[str, str]:
    return dict(re.findall(r"^(\w+)=(.*)$", text, re.MULTILINE))


def refuse_second_env_file() -> None:
    """.env.local 같은 파일이 있으면 도구마다 읽는 파일이 달라져서 값이 서로 달라집니다."""
    others = [path.name for path in Path().glob(".env.*") if path.name != ".env.example"]
    if others:
        sys.exit(f"값은 .env 한 파일에만 둡니다. 옮긴 뒤 지워 주세요: {', '.join(others)}")


def add_missing_settings() -> list[str]:
    example = names_and_values(Path(".env.example").read_text())
    old = ENV.read_text() if ENV.exists() else ""
    added = [name for name in example if name not in names_and_values(old)]
    if added:
        # 빈 값은 secret입니다. 환경 변수에도 없으면 무작위 값을 만듭니다.
        lines = [f"{name}={os.environ.get(name) or example[name] or token_hex(24)}\n" for name in added]
        ENV.touch(mode=0o600)
        ENV.write_text(old + ("\n" if old and not old.endswith("\n") else "") + "".join(lines))
    return added


def turn_on_commit_check() -> None:
    HOOK.chmod(0o755)  # git은 실행할 수 없는 hook을 조용히 건너뜁니다
    subprocess.run(["git", "config", "core.hooksPath", ".githooks"], check=True)


refuse_second_env_file()
added = add_missing_settings()
print(f".env에 더했습니다: {', '.join(added)}" if added else ".env에 빠진 이름이 없습니다.")
turn_on_commit_check()
print("commit 검사를 켰습니다.")
