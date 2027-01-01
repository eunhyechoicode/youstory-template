# How this repository is written

The PRD (`docs/youstory-prd.html`) says what to build; this file says how the code is written.
Where the two differ, the PRD wins: say so in the pull request and correct this file there. These rules hold from
the first commit, so that no time goes into refactoring later. A reviewer checks every
change against them. A rule marked (test) has a test that fails when it is broken: most are
in `tests/rules/`. Add to those tests when you find a new old form. Never loosen,
skip or delete one to get green.

Two programs: `web/` is the screen (Vite, React, TypeScript) and `server/` is the server
(FastAPI, SQLAlchemy, Python). They share no code: the server writes `server/openapi.json`, and
the functions the screen calls are generated from it.

Read first: `server/README.md` (what each folder is), `server/PATTERNS.md` (which design
pattern stands where, and why) and `web/README.md`.

## Commands
Every command is a target of the `Makefile`; `make` alone lists them. CI runs the same targets.

| | |
|---|---|
| `mise install`, `make setup` | once after cloning; `setup` again when a setting or a package was added |
| `docker compose up -d --wait` | PostgreSQL on your own computer and in CI. A team's container has no Docker and gets a PostgreSQL beside it: `setup` writes its `DB_*` into `.env`. Do not install Docker there or look for a way around |
| `make dev` | the screen on port 3000 (`make dev WEB_PORT=3100` for another), the server on `SERVER_PORT` and the fake Google on 9000. Stop it with Ctrl-C, or with a signal to its whole process group: a signal to `make` alone leaves Vite on 3000. Then see that the three ports are free |
| `make check`, `make test` | both pass before a pull request is opened |
| `make format` | Ruff and Prettier write the one form of the code |
| `make openapi` | writes `server/openapi.json` and `web/src/api/` from the routes; run it after changing a route or a schema (`make check` fails when it is old) |
| `make migration name=<name>` | writes the next migration from `server/db/models.py` |
| `make ui-add name=<name>` | adds or renews a component of shadcn and writes `ui.lock.json` and `index.ts` in `web/src/components/` |
| `uv run pytest tests/rules` | the rules below, in a second |
| browser tests | not in the starter: add them (Playwright, as a target of the `Makefile`, also in CI) |

The versions in `pyproject.toml` and `web/package.json` are fixed: do not change them.
Python packages are added with `uv add`, packages of the screen with `npm install --prefix web`.

## One source of truth
| What | Where | |
|---|---|---|
| Names and meaning of settings and secrets | `server/config.py` | the only file in `server/` that reads the environment; `fake_google/config.py` and `web/vite.config.ts` read the same names for the fake Google and the development server (test) |
| Values of settings and secrets | `.env`, untracked | `make setup` makes it; no second `.env.*` file |
| The list of what `.env` needs | `.env.example` | secrets are marked `[SECRET]` and left empty (test) |
| Numbers in the product rules | `server/policy.py` | once, with the unit in the name; a duration is a `timedelta`. The screen holds no limit: the server answers which field is wrong |
| The time now | `server/clock.py` | `clock.now()`; nobody else calls `datetime.now()` or SQL `now()` (test) |
| Kinds of errors, their status and the shape of an error answer | `server/errors.py` | |
| Roles and permissions | `server/authorization/permissions.py` | |
| Games and their outcomes | `games/<id>/game.json` | no game id in `server/` or `web/` (test) |
| Genres | the database | an operator changes them |
| Versions of Node, Python and tools | `.tool-versions` | CI and the `Makefile` read it; no version elsewhere (test) |
| Version of PostgreSQL | `compose.yml` | |
| Shape of the tables | `server/db/models.py` | migrations are generated from it, never written by hand |
| Addresses, and the shape of requests and answers | the routes and `schemas.py` of each folder in `server/` | FastAPI checks with them; `make openapi` writes `server/openapi.json` and the functions and types of `web/src/api/` from them. Nobody edits a generated file |
| Colours, fonts, radius | `web/src/index.css` and `web/index.html` | the owner replaces these with a theme from tweakcn; do not change them |
| Dark and light mode | `web/src/theme-mode.ts` | the mode is the class on `<html>`, kept in `localStorage`; nobody else types `dark` or `light` (test) |
| Components of shadcn | `web/src/components/ui/` | never edited; screens reach them only through `web/src/components/index.ts` (test) |

- No default stands twice. A wrong setting is named together with what is allowed.
- No real value in a tracked file, a commit message or a pull request: no key, account,
  host name, home folder, e-mail or person's name. Examples use `example.com`. (test)
- A secret that was ever pushed is replaced with a new one, not only deleted.

## Names
- Use the word of the platform or library in use. A word of our own only where it has none.
- A name says what the thing does or allows.
- The same thing has the same name in the settings, the code, the documents and the UI.
- Two things never share a name. A table is `Genre` (`server/db/models.py`); the shape an
  address answers ends with `Public`, as in the documents of FastAPI: `GenrePublic`. The shape
  of a request says what it is for: `SeriesCreate`, `SeriesUpdate`.
- A fixed set of words (role, permission, activity, rating, badge, status) is an enum
  (`StrEnum` in Python), defined once beside what it describes. No bare string stands in its
  place. (test)
- A file is named after the one thing it does: `create_game.py`, never `utils`, `helpers`,
  `common`, `types` or `constants`. Python files and folders are in snake_case, those of `web/`
  in kebab-case. A type stands with the code it describes. (test)
- In Python (PEP 8): `snake_case` for values and functions, `PascalCase` for classes,
  `UPPER_CASE` for a constant of the module and a member of an enum. In TypeScript:
  `camelCase` for values and functions, `PascalCase` for types and components. A function
  starts with a verb, a question with `is`, `has` or `can`.
- In `web/` export by name. A default export only where a tool reads it (`*.config.ts`). (test)

## The server's addresses and the database
- An address is written once, as a function in `routes.py`. Its name is the name the screen
  calls: `list_genres` becomes `listGenres()` in `web/src/api/`. The prefix `/api/v1` stands
  once, in `server/app.py`. The screen types no address and no `fetch`. (test) The one exception is
  `web/src/upload-file.ts`: it sends a file with `XMLHttpRequest`, because only that shows the
  progress of an upload.
- An address names things in the plural and in kebab-case: `/api/v1/series/{id}/episodes`. An
  action that is no plain change is a verb at the end: `POST /api/v1/series/{id}/hide`.
- JSON is in camelCase: a schema extends `ApiModel` of `server/api_model.py`. A time is ISO 8601
  with its offset. A list answers `Page[Item]`: `{ "items": [...], "nextCursor": "..." | null }`.
  Creating answers 201, deleting 204, and every error has the shape of `ErrorAnswer`.
- Tables and columns are in snake_case. A table of things is plural (`episodes`); the PRD's
  names stand as written (`request_log`, `user_roles`).
- Every table has `id` (uuid, made by the database) and `created_at`. A time is `timestamptz`,
  named `..._at`, and its value comes from `clock.py`, never from the database. A link to
  another table is `<thing>_id` with a foreign key.
- What must never be wrong is also a constraint of the database (unique, not null, check), not
  only a rule in the code.

## Simple first
These rules come before the rest of the shape.
- One way to do one thing. Where the framework or a helper here does it (`Depends`,
  `SessionDep`, `open_session`, `unit_of_work`, `Page`, `AppError`, the fixtures `session` and `client`, the
  functions of `web/src/api/`), nobody writes its inside by hand, and no second helper does
  the same. (test)
- Write the place of use first, as the sentence you want to read, and then the helper that
  makes it true. At the place of use stands only what differs from its neighbours; what every
  address, test or screen would repeat belongs to the helper. If adding the second one would
  mean copying lines of the first, move those lines before you add it.
- Count what a reader must know to add one more address, table, screen or test: names, files
  and steps. The change with the lower count wins.
- Use FastAPI, Pydantic, SQLAlchemy, react-router and react-hook-form as their documents show
  them. Build no layer of our own over them.
- Python code is not `async`: a route is a plain `def`, and FastAPI runs it in a thread. (An
  exception is middleware, where Starlette asks for `async`.)
- Nothing before its first use: no function, parameter, option, wrapper or type that no code
  here uses yet. An `__init__.py` gives out (`__all__`) only what another folder takes. (test)

## Shape of the code
- Folders in `server/` follow concepts. One question decides where a file stands: what role
  has it? `rules.py` decides, `repository.py` reads and writes the database with SQLAlchemy,
  `schemas.py` holds the shapes of requests and answers, `routes.py` takes the request,
  `__init__.py` only gives the folder's parts to others. Make only the files that are needed.
- One file has one role and at most 300 lines. Split by role before it gets there. (test)
- Code reads like sentences: questions with a name (`is_visible_to(user, series)`), early
  returns, no chain of `elif`, no long function without a stated reason.
- A line copied into several files is a sign of a wrong structure: fix the structure.
- Imports go in one direction. (test)
  - `server/` and `fake_google/` never import each other, and `server/` never imports `tests/`.
  - `accounting`, `ranking`, `badges`, `placement`: a later one uses an earlier one, never the
    other way.
- The linters hold the numbers, the same on both sides: a function has at most 4 parameters,
  3 levels of nesting and a complexity of 10; no `else` after `return`. Do not change the
  settings of Ruff and mypy in `pyproject.toml`, `web/eslint.config.mjs` or
  `web/.prettierrc.json`.
- Every Python function states the types of its parameters and of what it returns; mypy runs
  in strict mode.
- Use a design pattern where it has a real use; build no framework ahead of need.
- No way around a check: no `Any`, `cast`, `# type: ignore` or `# noqa` in Python; no `any`,
  `@ts-ignore`, `@ts-expect-error` or `eslint-disable` in TypeScript. (test)
- A new package needs a reason in the pull request. Look first whether Python, the browser or
  the code here does it already.

## Screens
- Libraries: React, react-router, react-hook-form, Tailwind CSS and shadcn/ui. Read
  `web/README.md` and `web/src/components/README.md`.
- A screen is one file in `web/src/pages/` and one line in `web/src/router.tsx`. It reads with
  a `loader`, which calls a function of `web/src/api/`. An error of the server goes to
  `web/src/error-page.tsx`.
- A form is made with react-hook-form. It writes no rule of its own about length or format:
  the server answers `fields`, and the form shows each with `setError`.
- Parts that several screens use stand in `web/src/parts/`; a part for one screen stands
  beside its page. Every control the PRD names carries its `data-testid`.
- Inside `web/src/` an import starts with `@/`: `@/api`, `@/components`, never `../`.
- A screen takes every component from one door: `import { Button, Card } from '@/components'`.
  Never from `components/ui/` or `components/wrappers/`. (test)
- `web/src/components/index.ts` is written by `make ui-add`: one line a component, from the
  wrapper when there is one, else from shadcn. After writing a new wrapper run `make ui-add`. (test)
- Never edit a file in `components/ui/`, and never give a component a `className` from a
  screen. To change the look, write `components/wrappers/<name>.tsx` and change only that, so
  that a new version of shadcn can replace `components/ui/` at any time. (test)
- A wrapper takes no `className`; it takes props with a meaning, such as `fullWidth`. (test)
- Use only the names of the theme (`bg-primary`, `text-muted-foreground`, `border-border`): no
  palette class such as `bg-red-500`, no hex or `oklch()` colour, no font outside the theme and no
  downloaded font (`@font-face`, a link to a font site): the theme uses the fonts of
  the computer. A game's own drawing inside `games/` is free. (test)
- A screen and a wrapper write no colour for one mode: no `dark:` class, no `localStorage`, no
  `prefers-color-scheme`, no `next-themes`. A name of the theme is right in both modes. A
  control that changes the mode calls `applyThemeMode`. (test)

## Safety
- The server checks every permission with `can` or `Depends(require_permission(...))`; hiding
  a button is not a check. What a person may not know about answers 404.
- Rules raise `AppError`; one place (`server/middleware/error_answer.py`) turns it into the
  answer. No bare `except` and no `except` that only passes: handle an error or let it go up.
- The routes of the server stand in one FastAPI app, `server/app.py`; middleware is FastAPI
  middleware.
- SQL takes values as parameters, never by joining strings. Text from people is shown as text,
  never as HTML.
- What changes data and its activity record go through one `unit_of_work`.
- An address names what it needs with `Depends` and never makes it:
  `genres: Annotated[GenreRepository, Depends()]`. It returns the value to answer, never a
  `Response`, and states that type after `->`. What comes from outside is a Pydantic schema
  in the parameters. (test)
- A repository is a class made from the session it is given (`GenreRepository(session)`),
  so that the same code runs in a request, inside a unit of work and on a test database.
  Only a repository asks the database, and only `server/db/session.py` makes a `Session`:
  `SessionDep` in an address, `open_session()` outside a request. (test)
- A migration that is merged is never changed: write the next one.
- Never print, log or paste the contents of `.env`.

## Language
- What people see in the site, the READMEs and every comment in the code are in Korean, in
  short plain sentences: the owner of this repository learns from them. (test) Names and the
  titles of tests are in English; so is this file.
- A comment says why, not what the next line does.

## Tests and documents
- A test stands beside its code with the same name: `rules.py` and `rules_test.py`,
  `theme-mode.ts` and `theme-mode.test.ts`. (test)
- A test that needs the database takes the fixture `session` (a repository) or `client` (an
  address) of `conftest.py`. Each test run makes its own database on the server that `DB_*`
  names and drops it at the end; what one test wrote is rolled back. Two developers may test
  at the same time; no test starts Docker. (test)
- A test never imports another test. What several tests use is a fixture in `conftest.py`.
  (test) Tests of the whole repository and browser tests stand in `tests/`.
- A change of code changes the documents in the same pull request. After a rename, add the old
  name to `OLD_NAMES` in `tests/rules/files_test.py`. (test)
- Do not ask a person while you work, and do not wait for one. The PRD's section "묻지 않고
  스스로 정하기" gives the order: the PRD, then this file and the examples, then the simplest
  way, written in the README under "PRD에 없어서 정한 것". What cannot be done goes under "하지
  못한 것", and the rest goes on.
- A rule test that catches right code is made more exact, never looser: what it was written
  to stop stays stopped. Say so in the pull request. CI only gets steps added.
- Split the PRD into stories yourselves. Every change reaches main through a pull request that
  is merged only when CI is green.
- When you fix a bug, first write the test that shows it.

## When a refactoring is needed after all
- Behaviour stays: same answers, same order, same words, shown by a comparison with main.
- One refactoring stays under 1,500 changed lines. If it does not fit, cut it; do not raise
  the limit.
- Refactoring first, features after. The next change opens only when main is green.
- First one file as the example to look at; the rest follows that file. For new code the
  examples are here already: `server/taxonomy/` is one whole concept from the address to the
  database with its three kinds of tests, and `web/src/pages/home-page.tsx` is the screen
  that shows it: make every other folder and screen the same way. Also `server/config.py`
  with `server/config_test.py`, `server/authorization/permissions.py` and `fake_google/`
  (one role a file). Do not wait for another one.
- Add the test that finds the old form, so that it does not come back.
