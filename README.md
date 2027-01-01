# YouStory

영상 사이에 게임이 들어가는 작품을 올리고, 찾고, 즐기는 웹사이트입니다.

- 무엇을 만드는지: [`docs/youstory-prd.html`](docs/youstory-prd.html)
- 코드를 어떻게 쓰는지: [`AGENTS.md`](AGENTS.md)

## 실행 방법

```bash
mise install                    # .tool-versions의 Node와 gitleaks
npm ci
npm run setup                   # .env를 만들고 commit 검사를 켭니다
docker compose up -d --wait     # PostgreSQL. 팀 컨테이너에서는 이미 켜져 있어서 건너뜁니다
npm run dev                     # 사이트 http://localhost:3000, 가짜 구글 http://localhost:9000
```

확인: `npm run format:check`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`

## 코드 구조

| 폴더 | 무엇 | 읽을 것 |
|---|---|---|
| `app/` | 화면 | [`app/README.md`](app/README.md) |
| `components/` | 화면의 부품 (shadcn과 wrapper) | [`components/README.md`](components/README.md) |
| `server/` | 서버. 나중에 FastAPI로 떼어 낼 수 있습니다 | [`server/README.md`](server/README.md) |
| `contract/` | 요청과 대답의 모양. 서버와 화면이 함께 씁니다 | |
| `games/` | 게임. 폴더 하나가 게임 하나 | [`games/README.md`](games/README.md) |
| `fake-google/` | 개발과 테스트에서 구글 로그인을 대신하는 것 | [`fake-google/README.md`](fake-google/README.md) |
| `samples/` | 테스트와 시연에 쓰는 영상 | [`samples/README.md`](samples/README.md) |
| `tests/` | 저장소 전체의 규칙 테스트와 브라우저 테스트 | |

## 저장소 설정

`main`을 지키는 규칙은 [`.github/rulesets/`](.github/rulesets/README.md)에 있습니다. 저장소의 주인이 한 번 적용합니다.

## 진짜 구글로 바꾸는 방법

개발팀이 씁니다.

## PRD에 없어서 정한 것

개발팀이 씁니다. PRD와 다르게 만든 것이 있으면 이유도 적습니다.

## 하지 못한 것

개발팀이 씁니다. 무엇을 왜 못 했는지, 대신 무엇을 만들었는지 적습니다. 없으면 "없음"이라고 적습니다.
