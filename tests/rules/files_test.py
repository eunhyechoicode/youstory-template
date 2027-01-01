# 파일 하나하나가 지키는 규칙: 길이, 이름, 주석, 옛 이름, 진짜 값.
import re

from tests.helpers.repository import CODE, FILES, SOURCES, code, expect_none, files_where, is_rule_file

MAX_LINES = 300
# 바꾼 옛 이름. 코드와 문서에 다시 나오면 안 됩니다.
OLD_NAMES = [
    "DATABASE_URL",
    "FAKE_GOOGLE_PORT",
    "API_BASE_URL",
    "addRoute",
    "prepareTestDatabase",
    "next.config.ts",
    "layout.tsx",
    "npm run setup",
    "npm run openapi",
    "npm run db:generate",
    "fake-google/",
    "contract/",
    "set_now_for_test",
    "TopGenre",
]
OURS = ("web/src/", "web/scripts/", "server/", "fake_google/", "scripts/", "tests/")
KEBAB = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+)*|[A-Z]+\.md")
SNAKE = re.compile(r"_{0,2}[a-z0-9]+(_[a-z0-9]+)*_{0,2}(\.[a-z0-9]+)*|[A-Z]+\.md")
VAGUE = re.compile(r"(^|/)(utils?|helpers?|common|misc|shared|types?|constants?)(\.\w+)+$")


def test_a_code_file_has_at_most_300_lines() -> None:
    lengths = {file: len(source.rstrip().split("\n")) for file, source in SOURCES.items() if CODE.search(file)}
    long = [f"{file}: {lines} lines" for file, lines in lengths.items() if lines > MAX_LINES]
    expect_none(long, "Split the file by role.")


def test_no_email_address_or_home_folder_of_a_real_person() -> None:
    found = []
    for file, source in SOURCES.items():
        emails = [match.group() for match in re.finditer(r"[\w.+-]+@([\w-]+\.)+[a-z]{2,}", source, re.IGNORECASE)]
        real = [email for email in emails if not re.search(r"@(\w+\.)*example\.(com|org|net)$", email, re.IGNORECASE)]
        homes = [match.group() for match in re.finditer(r"(/Users/|/home/|C:\\Users\\)\w+", source)]
        found += [f"{file}: {value}" for value in real + homes if not is_rule_file(file)]
    expect_none(found, "Use example.com and relative paths.")


def test_no_way_around_the_types_or_the_lint() -> None:
    sources = {file: source for file, source in code().items() if not is_rule_file(file)}
    typescript = r"@ts-ignore|@ts-expect-error|@ts-nocheck|eslint-disable|(:|\bas|<)\s*any\b"
    python = r"#\s*type:\s*ignore|#\s*noqa|\bfrom typing import .*\bAny\b|\btyping\.Any\b|\bcast\("
    expect_none(files_where(sources, f"{typescript}|{python}"), "Give it its real type.")


def test_a_file_name_follows_its_language_and_says_what_it_does() -> None:
    # 화면(TypeScript)은 kebab-case, 서버(Python)는 snake_case입니다. Python은 이름에 -를 쓰면 가져올 수 없습니다.
    # utils 같은 이름은 무엇이든 들어가는 서랍이 됩니다. tests/helpers/는 폴더이고, 안의 파일은 하는 일의 이름입니다.
    ours = [file for file in FILES if file.startswith(OURS)]
    shape = {file: KEBAB if file.startswith("web/") else SNAKE for file in ours}
    shaped = [file for file in ours if not all(shape[file].fullmatch(part) for part in file.split("/"))]
    vague = [file for file in ours if VAGUE.search(file) and file != "web/src/lib/utils.ts"]
    expect_none(
        shaped + vague, "Use kebab-case in web/ and snake_case in Python, and name the file after what it does."
    )


def test_only_a_file_that_a_tool_reads_has_a_default_export() -> None:
    sources = {file: source for file, source in code("web").items() if not re.search(r"\.config\.(ts|mjs)$", file)}
    expect_none(files_where(sources, r"^export\s+default\b"), "Export by name.")


def test_a_comment_is_in_korean() -> None:
    # 주석은 이 저장소의 주인이 읽고 배우는 글입니다. 영어 낱말이 넷 이상이고 한글이 없으면 영어 주석으로 봅니다.
    def is_english(line: str) -> bool:
        is_comment = re.match(r"\s*(//|/?\*+|#|\"\"\")\s?\S", line)
        return bool(is_comment) and not re.search("[가-힣]", line) and len(re.findall(r"\b[A-Za-z]{2,}\b", line)) >= 4

    commented = re.compile(r"\.(py|tsx?|mjs|ya?ml|sh|css|toml)$|^\.githooks/|^Makefile$")
    found = [
        f"{file}: {line.strip()}"
        for file, source in SOURCES.items()
        if commented.search(file) and not is_rule_file(file)
        for line in source.split("\n")
        if is_english(line)
    ]
    expect_none(found, "Write the comment in Korean.")


def test_an_old_name_does_not_come_back() -> None:
    found = [
        f"{file}: {name}"
        for file, source in SOURCES.items()
        if not is_rule_file(file)
        for name in OLD_NAMES
        if re.search(rf"(?<![\w-]){re.escape(name)}(?!\w)", source)
    ]
    expect_none(found, "Use the new name.")
