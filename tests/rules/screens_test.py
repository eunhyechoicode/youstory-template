# 화면의 규칙: shadcn의 파일, 부품의 문, 테마, 서버를 부르는 곳.
import json
import re
import subprocess
from hashlib import sha256
from pathlib import Path

from tests.helpers.repository import SOURCES, code, expect_none, files_where, is_test

COMPONENTS = Path("web/src/components")
UPLOAD_FILE = "web/src/upload-file.ts"
SCREENS = {file: source for file, source in code("web/src").items() if not file.startswith("web/src/components/")}
WRAPPERS = code("web/src/components/wrappers")
# 테마를 아는 파일. 색과 모드는 여기에만 있습니다.
THEME_FILES = ("web/src/index.css", "web/index.html", "web/src/theme-mode.ts")
STYLED = {
    file: source
    for file, source in SOURCES.items()
    if file.startswith("web/src/") and re.search(r"\.(tsx?|css)$", file) and file not in THEME_FILES
    if not is_test(file)
}
PALETTE = (
    "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
    "|slate|gray|zinc|neutral|stone|black|white"
)


def test_a_screen_calls_the_server_only_through_the_generated_functions() -> None:
    # 파일을 올릴 때만은 진행률을 보여 줘야 해서 XMLHttpRequest를 씁니다. 그 한 파일만 예외입니다.
    sources = {file: source for file, source in SCREENS.items() if file != UPLOAD_FILE}
    expect_none(files_where(sources, r"\bfetch\s*\(|\bXMLHttpRequest\b|\baxios\b"), "Call a function of web/src/api/.")


def test_an_import_inside_the_screen_starts_with_the_alias() -> None:
    # 파일을 옮겨도 가져오는 줄이 그대로이게 합니다. 옆의 코드를 시험하는 테스트만 ./로 가져옵니다.
    sources = {file: source for file, source in SCREENS.items() if not is_test(file)}
    expect_none(files_where(sources, r"""from\s*['"]\.\.?/"""), "Import with @/, as in @/api.")


def test_a_component_of_shadcn_is_as_shadcn_made_it() -> None:
    lock = json.loads((COMPONENTS / "ui.lock.json").read_text())
    now = {file.name: sha256(file.read_bytes()).hexdigest() for file in sorted((COMPONENTS / "ui").iterdir())}
    changed = [f"{COMPONENTS}/ui/{name}" for name in lock.keys() | now.keys() if lock.get(name) != now.get(name)]
    expect_none(changed, "Do not edit it: change the wrapper. Get it again with make ui-add name=<name>.")


def test_the_index_gives_every_component_the_wrapper_first() -> None:
    script = "import { indexSource } from './scripts/ui.mjs'; process.stdout.write(indexSource())"
    written = subprocess.run(
        ["node", "--input-type=module", "-e", script], cwd="web", capture_output=True, text=True, check=True
    )
    assert (COMPONENTS / "index.ts").read_text() == written.stdout, "Run make ui-add."


def test_a_screen_takes_components_only_from_the_one_door_and_gives_them_no_class_name() -> None:
    inside = files_where(SCREENS, r"""from\s*['"][^'"]*components/(ui|wrappers)""")
    styled = []
    for file, source in SCREENS.items():
        imported = "".join(re.findall(r"""import\s*\{([^}]*)\}\s*from\s*['"]@/components['"]""", source))
        names = [name.split(" as ")[-1].strip() for name in imported.split(",") if name.strip()]
        styled += [
            f"{file}: <{name} className>" for name in names if re.search(rf"<{name}\b[^<>]*\sclassName=", source)
        ]
    expect_none(inside + styled, "Import from @/components. To change the look, write a wrapper.")


def test_only_a_wrapper_uses_a_component_of_shadcn_and_takes_no_class_name() -> None:
    found = files_where(SCREENS, r"""from\s*['"][^'"]*/ui/""")
    for file, source in WRAPPERS.items():
        props = re.sub(r"^\s*<\w+ className=.*$", "", re.sub(r"Omit<[^>]*>[^>]*>", "", source), flags=re.MULTILINE)
        if re.search(r"\bclassName\s*[,}:?]|\{\s*\.\.\.props\s*\}\s*className", props):
            found.append(f"{file}: takes className")
    expect_none(found, "Use or write a wrapper in components/wrappers/ with named props.")


def test_colours_and_fonts_come_only_from_the_theme() -> None:
    colour = (
        rf"(?i)#[0-9a-f]{{3,8}}\b|\b(rgba?|hsla?|oklch|oklab)\(|\b[a-z]+-({PALETTE})(-\d{{2,3}})?(?![\w-])|font-family"
    )
    expect_none(files_where(STYLED, colour), "Use a name of the theme, such as bg-primary or text-muted-foreground.")


def test_the_mode_of_the_theme_is_known_in_one_place() -> None:
    # 화면은 테마의 이름만 쓰므로 모드마다 색을 따로 적지 않습니다.
    second = r"""\bdark:|['"`](dark|light)['"`]|localStorage|prefers-color-scheme|next-themes"""
    assert "next-themes" not in Path("web/package.json").read_text(), "The mode is a class: no next-themes."
    expect_none(files_where(STYLED, second), "Use ThemeMode of theme-mode.ts and a name of the theme.")
