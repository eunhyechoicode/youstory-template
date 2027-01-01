# server

폴더 이름이 곧 개념입니다. 궁금한 개념의 폴더를 열고 `README.md`, `rules.ts` 순서로 읽으면 됩니다.

| 읽는 순서 | 폴더 | 답하는 질문 |
|---|---|---|
| 1 | [`authentication/`](authentication/README.md) | 누구인가? |
| 2 | [`authorization/`](authorization/README.md) | 무엇을 해도 되나? |
| 3 | [`accounting/`](accounting/README.md) | 무엇을 했나? |
| 4 | [`taxonomy/`](taxonomy/README.md) | 어느 장르인가? |
| 5 | [`tags/`](tags/README.md) | 창작자는 뭐라고 부르나? |
| 6 | [`ranking/`](ranking/README.md) | 무엇이 인기 있나? |
| 7 | [`badges/`](badges/README.md) | 어떤 표시를 붙이나? |
| 8 | [`placement/`](placement/README.md) | 홈의 어디에 놓나? |

개념을 받쳐 주는 폴더: [`catalog/`](catalog/README.md)(시리즈와 회차), [`games/`](games/README.md)(영상 사이의 게임과 결과에 따른 다음 영상), [`middleware/`](middleware/README.md)(모든 요청이 지나는 길), [`db/`](db/README.md)(PostgreSQL 연결, 표의 모양, migration).

설정과 secrets는 [`config.ts`](config.ts)에서만 읽고, 규칙에 나오는 숫자는 [`policy.ts`](policy.ts)에만 적습니다. 지금 시각은 [`clock.ts`](clock.ts)에서만 묻고, 오류의 종류는 [`errors.ts`](errors.ts)에, 오류 대답의 모양은 [`../contract/errors.ts`](../contract/errors.ts)에 있습니다.

역할과 권한은 [`authorization/permissions.ts`](authorization/permissions.ts) 한 파일에만 적습니다. 주소가 필요한 것을 받는 방법은 [`depends.ts`](depends.ts)에 있고, 주소는 [`hono.ts`](hono.ts)의 `addRoute`로 더합니다.

## 본보기: `taxonomy/`

주소에서 데이터베이스까지 한 개념을 끝까지 만든 폴더입니다. 다른 폴더도 똑같이 만듭니다.

```
GET /api/v1/genres
  → app.ts (모든 주소가 모이는 곳)  → middleware/request-id.ts
  → taxonomy/routes.ts (주소)       → taxonomy/repository.ts (데이터베이스)
  → taxonomy/rules.ts (규칙)        → 대답 (contract/genres.ts의 모양)
```

| 파일 | 하는 일 |
|---|---|
| [`app.ts`](app.ts) | Hono 앱 하나. middleware의 순서와 폴더마다의 주소를 여기서 더함 |
| [`hono.ts`](hono.ts) | `addRoute`: 주소 하나를 앱과 `openapi.json`에 함께 더함 |
| [`input.ts`](input.ts) | `readInput`: 요청에서 온 값을 `contract/`의 모양으로 확인 |
| [`start.ts`](start.ts) | 서버가 시작할 때 한 번 하는 일 (표 만들기, 처음 장르) |
| [`../contract/`](../contract) | 요청과 대답의 모양. 서버와 화면이 함께 씀 |

## 폴더 안의 파일

| 파일 | 하는 일 |
|---|---|
| `README.md` | 개념, 규칙, 예. 코드를 몰라도 읽을 수 있게 |
| `rules.ts` | 규칙만. 데이터베이스와 HTTP를 모름 |
| `rules.test.ts` | 규칙의 예. README의 예가 모두 들어 있음 |
| `repository.ts` | Drizzle로 데이터베이스를 읽고 쓰는 곳. 여기뿐 |
| `routes.ts` | 주소를 받아 rules와 repository를 부름 |

필요 없는 파일은 만들지 않습니다. 다른 폴더의 것을 쓸 때는 그 폴더의 `index.ts`가 내놓은 것만 씁니다.

어느 곳에 어떤 design pattern을 썼는지는 [`PATTERNS.md`](PATTERNS.md)에 있습니다.

## 이어지는 순서

```
accounting (조회) → ranking (순위) → badges (인기) → placement (홈의 줄)
taxonomy (장르) ─────────────────────────────────→ placement (장르 줄)
```

화살표의 반대쪽으로는 가져다 쓰지 않습니다. 예를 들어 ranking은 badges를 모릅니다.
