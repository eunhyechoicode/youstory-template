# YouStory

영상 사이에 게임이 들어가는 작품을 올리고, 찾고, 즐기는 웹사이트입니다.

- 무엇을 만드는지: [`docs/youstory-prd.html`](docs/youstory-prd.html)
- 코드를 어떻게 쓰는지: [`AGENTS.md`](AGENTS.md)

## 실행 방법

```bash
mise install                    # .tool-versions의 Node, Python, uv, gitleaks
make setup                      # 필요한 것을 설치하고, .env를 만들고, commit 검사를 켭니다
docker compose up -d --wait     # PostgreSQL. 팀 컨테이너에서는 이미 켜져 있어서 건너뜁니다
make dev                        # 화면 http://localhost:3000, 서버 8000, 가짜 구글 9000
```

명령은 모두 [`Makefile`](Makefile)에 있습니다. `make`만 치면 목록이 나옵니다.

| 명령 | 하는 일 |
|---|---|
| `make check` | 코드의 모양, lint, 타입, 화면 build, 만들어진 파일이 최신인지 확인 |
| `make test` | 서버와 가짜 구글과 규칙의 테스트(pytest), 화면의 테스트(vitest) |
| `make format` | 코드의 모양을 하나로 맞춤 |
| `make openapi` | 서버의 주소에서 `server/openapi.json`과 화면이 부르는 함수(`web/src/api/`)를 만듦 |
| `make migration name=<이름>` | `server/db/models.py`에서 다음 migration을 만듦 |
| `make ui-add name=<이름>` | shadcn의 부품을 더하거나 새로 받음 |

## 코드 구조

| 폴더 | 무엇 | 읽을 것 |
|---|---|---|
| `web/` | 화면. Vite와 React (TypeScript) | [`web/README.md`](web/README.md) |
| `web/src/components/` | 화면의 부품 (shadcn과 wrapper) | [`web/src/components/README.md`](web/src/components/README.md) |
| `server/` | 서버. FastAPI (Python) | [`server/README.md`](server/README.md) |
| `games/` | 게임. 폴더 하나가 게임 하나 | [`games/README.md`](games/README.md) |
| `fake_google/` | 개발과 테스트에서 구글 로그인을 대신하는 것 | [`fake_google/README.md`](fake_google/README.md) |
| `samples/` | 테스트와 시연에 쓰는 영상 | [`samples/README.md`](samples/README.md) |
| `tests/` | 저장소 전체의 규칙 테스트와 브라우저 테스트 | |
| `scripts/` | `make`가 부르는 작은 프로그램 | |

화면과 서버는 따로 실행되는 두 프로그램입니다. 화면은 서버의 주소를 직접 적지 않고, `make openapi`가 만든 함수를 부릅니다.

```
화면 (web/, 3000) ── /api, /auth, /media ──▶ 서버 (server/, 8000) ──▶ PostgreSQL
                                              └─ 로그인 ──▶ 가짜 구글 (fake_google/, 9000)
```

## 저장소 설정

`main`을 지키는 규칙은 [`.github/rulesets/`](.github/rulesets/README.md)에 있습니다. 저장소의 주인이 한 번 적용합니다.

## 진짜 구글로 바꾸는 방법

개발팀이 씁니다.

## PRD에 없어서 정한 것

개발팀이 씁니다. PRD와 다르게 만든 것이 있으면 이유도 적습니다.

## 하지 못한 것

개발팀이 씁니다. 무엇을 왜 못 했는지, 대신 무엇을 만들었는지 적습니다. 없으면 "없음"이라고 적습니다.
