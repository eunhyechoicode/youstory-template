# How this repository is written

The PRD (`docs/youstory-prd.html`) says what to build; this file says how the code is written.
Where the two differ, the PRD wins: say so in the pull request and correct this file there. These rules hold from
the first commit, so that no time goes into refactoring later. A reviewer checks every
change against them. A rule marked (test) has a test that fails when it is broken: most are
in `tests/rules/`. Add to those tests when you find a new old form. Never loosen,
skip or delete one to get green.

Read first: `server/README.md` (what each folder is) and `server/PATTERNS.md` (which design
pattern stands where, and why).

## Commands
| | |
|---|---|
| `mise install`, `npm ci`, `npm run setup` | once after cloning; `setup` again when a setting was added |
| `docker compose up -d --wait` | PostgreSQL on your own computer and in CI. A team's container has no Docker and gets a PostgreSQL beside it: `setup` writes its `DB_*` into `.env`. Do not install Docker there or look for a way around |
| `npm run ui:add -- <name>` | adds or renews a component of shadcn and writes `components/ui.lock.json` and `components/index.ts` |
| `npm run db:generate` | writes the next SQL migration from `server/db/schema.ts` |
| `npm run openapi` | writes `server/openapi.json` from the routes and `contract/`; run it after changing either (test) |
| `npm run test:e2e` | not in the starter: add it (Playwright, also in CI) |
| `npm run dev` | the site on port 3000 and the fake Google on 9000 |
| `node --test "tests/rules/*.test.mjs"` | the rules below, in a second |
| `npm run format` | Prettier writes the one form of the code; CI runs `format:check` |
| `npm run build`, `typecheck`, `lint`, `test` | all four pass before a pull request is opened |

Node cannot run an `enum` by itself: tests and scripts run with `tsx`, as `npm test` does.
The versions in `package.json` are fixed: do not change them.

## One source of truth
| What | Where | |
|---|---|---|
| Names and meaning of settings and secrets | `server/config.ts` | the only file in `server/` that reads `process.env`; `app/config.ts` and `fake-google/config.ts` read the same names for the screen and the fake Google (test) |
| Values of settings and secrets | `.env`, untracked | `npm run setup` makes it; no second `.env.*` file |
| The list of what `.env` needs | `.env.example` | secrets are marked `[SECRET]` and left empty (test) |
| Numbers in the product rules | `server/policy.ts` | once, with the unit in the name |
| The time now | `server/clock.ts` | nobody else calls `Date.now()`, `new Date()` or SQL `now()` (test) |
| Kinds of errors and their status | `server/errors.ts` | the shape of an error answer is `contract/errors.ts`: the server makes it, the screen reads it |
| Roles and permissions | `server/authorization/permissions.ts` | |
| Games and their outcomes | `games/<id>/game.json` | no game id in `server/` or `app/` (test) |
| Genres | the database | an operator changes them |
| Versions of Node and tools | `.tool-versions` | CI reads it; no version of Node elsewhere (test) |
| Version of PostgreSQL | `compose.yml` | |
| Shape of the tables | `server/db/schema.ts` | migrations are generated from it, never written by hand |
| Addresses, and the shape of requests and answers | `contract/<concept>.ts`, in zod | the server checks with it, `app/api.ts` takes its types from it, `npm run openapi` writes `server/openapi.json` from it (test). `contract/` imports nothing of ours but a file of enums, such as `permissions.ts` (test) |
| Colours, fonts, radius | `app/index.css` and `app/layout.tsx` | the owner replaces these two files with a theme from tweakcn; do not change them (test) |
| Dark and light mode | `app/theme-mode.ts` | the mode is the class on `<html>` and the cookie `theme`; nobody else types `dark` or `light` (test) |
| Components of shadcn | `components/ui/` | never edited; screens reach them only through `components/index.ts` (test) |

- No default stands twice. A wrong setting is named together with what is allowed.
- No real value in a tracked file, a commit message or a pull request: no key, account,
  host name, home folder, e-mail or person's name. Examples use `example.com`. (test)
- A secret that was ever pushed is replaced with a new one, not only deleted.

## Names
- Use the word of the platform or library in use. A word of our own only where it has none.
- A name says what the thing does or allows.
- The same thing has the same name in the settings, the code, the documents and the UI.
- A fixed set of words (role, permission, activity, rating, badge, status) is an `enum`,
  defined once beside what it describes. No bare string stands in its place. (test)
- Files and folders are in kebab-case and named after the one thing they do: `create-game.ts`,
  never `utils`, `helpers`, `common`, `types` or `constants`. A type stands with the code it
  describes. (test)
- Export by name. A default export only where Next.js or a tool reads it (`page.tsx`,
  `layout.tsx`, `*.config.ts`). (test)
- In TypeScript: `camelCase` for values and functions, `PascalCase` for types, components and
  enums, `UPPER_CASE` for a constant of the module. A function starts with a verb, a question
  with `is`, `has` or `can`.

## The server's addresses and the database
- An address is written once, as an endpoint in `contract/`: its `Method` (an enum), its path
  built on `API_V1`, and the shape of its answer. The server adds it with `addRoute` and the
  screen calls it with `call` of `app/api.ts`: nobody types `'/api/v1/...'` or `'GET'`. (test)
- An address names things in the plural and in kebab-case: `/api/v1/series/{id}/episodes`. An
  action that is no plain change is a verb at the end: `POST /api/v1/series/:id/hide`.
- JSON is in camelCase. A time is ISO 8601 with its offset. A list answers
  `{ "items": [...], "nextCursor": "..." | null }`. Creating answers 201, deleting 204, and
  every error has the shape of `contract/errors.ts`.
- Tables and columns are in snake_case; the code reads them in camelCase through
  `server/db/schema.ts`. A table of things is plural (`episodes`); the PRD's names stand as
  written (`request_log`, `user_roles`).
- Every table has `id` (uuid, made by the database) and `created_at`. A time is `timestamptz`,
  named `..._at`, and its value comes from `clock.ts`, never from the database. A link to
  another table is `<thing>_id` with a foreign key.
- What must never be wrong is also a constraint of the database (unique, not null, check), not
  only a rule in the code.

## Simple first
These rules come before the rest of the shape: most of what had to be rewritten in the starter
broke one of them.
- One way to do one thing. Where a helper exists (`addRoute`, `call`, `repository`,
  `prepareTestDatabase`, `unitOfWork`, `readInput`), nobody writes its inside by hand, and no
  second helper does the same. (test)
- Write the place of use first, as the sentence you want to read, and then the helper that
  makes it true. At the place of use stands only what differs from its neighbours; what every
  address, test or screen would repeat belongs to the helper. If adding the second one would
  mean copying lines of the first, move those lines before you add it.
- Count what a reader must know to add one more address, table, screen or test: names, files
  and steps. The change with the lower count wins. An address is measured against FastAPI:
  one decorator, its `Depends`, and a function that returns a value.
- A type or a value of a library gets one name in one file (`Database` in `server/db/pool.ts`);
  the rest of the code uses that name and never the library's long form. (test)
- Nothing before its first use: no export, parameter, option, wrapper function or type that no
  code here uses yet. An `index.ts` gives out only what another folder takes. (test)
- A schema in `contract/` is used by both sides, or it is not there.

## Shape of the code
- Folders in `server/` follow concepts. One question decides where a file stands: what role
  has it? `rules.ts` decides, `repository.ts` reads and writes the database with Drizzle, `routes.ts`
  takes the request,
  `index.ts` only gives the folder's parts to others. Make only the files that are needed.
- One file has one role and at most 300 lines. Split by role before it gets there. (test)
- Code reads like sentences: questions with a name (`isVisibleTo(user, series)`), early
  returns, no chain of `else if`, no long function without a stated reason.
- A line copied into several files is a sign of a wrong structure: fix the structure.
- Imports go in one direction. (test)
  - `server/` never imports `app/`, `next` or `react`. `app/` never imports `server/`,
    except a `route.ts` that only passes the request on.
  - `accounting`, `ranking`, `badges`, `placement`: a later one uses an earlier one, never the
    other way.
- ESLint holds the numbers: a function has at most 80 lines, 4 parameters, 3 levels of
  nesting and a complexity of 10; no nested `? :`, no `else` after `return`, no `!` after a
  value. Do not change `eslint.config.mjs` or `.prettierrc.json`.
- Use a design pattern where it has a real use; build no framework ahead of need.
- No `any`, `@ts-ignore`, `@ts-expect-error` or `eslint-disable`. (test)
- A new npm package needs a reason in the pull request. Look first whether Node, Next.js or
  the code here does it already.

## Screens
- Libraries: Tailwind CSS and shadcn/ui. Read `components/README.md` and `app/README.md`.
- A screen is a server component. A file starts with `'use client'` only when it needs the
  browser (state, events, the player, the game frame), and its first comment says why.
- A screen calls the server only with `call(ENDPOINT)` of `app/api.ts`, which checks every
  answer with the schema of `contract/`. No `fetch` elsewhere in `app/`. (test)
- Parts that only screens use stand in `app/_components/`; a part for one screen stands beside
  its `page.tsx`. Every control the PRD names carries its `data-testid`.
- A screen takes every component from one door: `import { Button, Card } from '@/components'`.
  Never from `components/ui/` or `components/wrappers/`. (test)
- `components/index.ts` is written by `npm run ui:add`: one line a component, from the wrapper
  when there is one, else from shadcn. After writing a new wrapper run `npm run ui:add`. (test)
- Never edit a file in `components/ui/`, and never give a component a `className` from a
  screen. To change the look, write `components/wrappers/<name>.tsx` and change only that, so
  that a new version of shadcn can replace `components/ui/` at any time. (test)
- A wrapper takes no `className`; it takes props with a meaning, such as `fullWidth`. (test)
- Use only the names of the theme (`bg-primary`, `text-muted-foreground`, `border-border`): no
  palette class such as `bg-red-500`, no hex or `oklch()` colour, no font outside the theme and no
  downloaded font (`next/font`, `@font-face`, a link to a font site): the theme uses the fonts of
  the computer. A game's own drawing inside `games/` is free. (test)
- A screen and a wrapper write no colour for one mode: no `dark:` class, no `localStorage`, no
  `prefers-color-scheme`, no `next-themes`. A name of the theme is right in both modes. (test)

## Safety
- The server checks every permission with `can` or `requirePermission`; hiding a button is not
  a check. What a person may not know about answers 404.
- Rules throw `AppError`; one place turns it into the answer. No empty `catch`: handle an error
  or let it go up.
- The routes of the server stand in one Hono app, `server/app.ts`; middleware is Hono middleware.
- SQL takes values as parameters, never by joining strings. Text from people is shown as text,
  never as HTML.
- What changes data and its activity record go through one `unitOfWork`.
- An address is added in one call: `addRoute(app, ENDPOINT, { what it needs }, async (values)
  => the answer)` of `server/hono.ts`. It names what it needs (`repository(GenreRepository)`,
  `requirePermission(...)`) and never makes it; it returns the value to answer, never a
  `Response`; it reads what came from outside with `readInput` of `server/input.ts`.
- A repository is a class made from the database it is given (`new GenreRepository(database)`),
  so that the same code runs on the pool, inside a unit of work and on a test database.
- A migration that is merged is never changed: write the next one.
- Never print, log or paste the contents of `.env`.

## Language
- What people see in the site, the READMEs and every comment in the code are in Korean, in
  short plain sentences: the owner of this repository learns from them. (test) Names and the
  titles of tests are in English; so is this file.
- A comment says why, not what the next line does.

## Tests and documents
- A test stands beside its code with the same name: `rules.ts` and `rules.test.ts`. What needs
  the database is in `repository.test.ts` or `routes.test.ts`. (test)
- A test never imports another test. Helpers that several tests use stand in `tests/helpers/`.
  (test) Tests of the whole repository and browser tests stand in `tests/`.
- A change of code changes the documents in the same pull request. After a rename, add the old
  name to `OLD_NAMES` in `tests/rules/`. (test)

- Each test run makes its own database on the server that `DB_*` names and drops it at the end
  (`tests/helpers/test-database.ts`), and takes free ports. Two developers may test at the same time; no test starts Docker.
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
  database with its three kinds of tests: make every other folder the same way. Also
  `server/config.ts` with `server/config.test.ts`, `server/authorization/permissions.ts`,
  `server/depends.ts` and `fake-google/` (one role a file). Do not wait for another one.
- Add the test that finds the old form, so that it does not come back.
