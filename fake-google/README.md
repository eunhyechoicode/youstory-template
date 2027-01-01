# 가짜 구글

개발과 테스트에서 구글 로그인을 대신합니다. 구글과 같은 규격(OpenID Connect)으로 대답하므로, 앱은 **코드를 바꾸지 않고 설정만 바꿔서** 진짜 구글로 넘어갑니다. 누구로든 로그인할 수 있으니 실제 서비스에는 쓰지 않습니다.

```bash
# 저장소의 맨 위에서. 앱과 같은 .env를 읽습니다
npx tsx --env-file=.env fake-google/main.ts   # http://localhost:9000 (OIDC_ISSUER의 포트)
npm test                                      # 로그인 흐름 시험도 함께 실행됩니다
```

## 앱이 읽는 설정

| 이름 | 가짜 구글 | 진짜 구글 |
|---|---|---|
| `OIDC_ISSUER` | `http://localhost:9000` | `https://accounts.google.com` |
| `OIDC_CLIENT_ID` | `youstory-dev` | Google Cloud에서 받은 값 |
| `OIDC_CLIENT_SECRET` | `npm run setup`이 만든 무작위 값 | Google Cloud에서 받은 값 |
| `OIDC_REDIRECT_URI` | `http://localhost:3000/auth/callback` | Google Cloud에 등록한 것과 똑같은 주소 |

앱이 지킬 것:
- 로그인, 토큰, 키의 주소를 코드에 적지 않고 `OIDC_ISSUER`의 `/.well-known/openid-configuration`에서 읽습니다. 가짜와 진짜는 이 주소들이 다릅니다.
- 사람은 이메일이 아니라 `sub`로 구분합니다. 가짜와 진짜의 `sub`는 다르므로, 진짜로 바꿀 때는 빈 데이터베이스로 시작합니다.
- `http` 주소의 issuer는 `localhost`일 때만 받습니다.

진짜 값은 `.env`에만 적고 저장소에 올리지 않습니다.

## 테스트에서 누르는 곳

`account-admin@example.com`, `account-mina@example.com`, `account-joon@example.com`, `account-cancel` (`data-testid`). 다른 이메일은 `account-other`에 적고 `account-other-submit`을 누릅니다.

서버를 다시 켜면 열쇠가 바뀝니다. 앱이 이미 만든 로그인 상태에는 영향이 없습니다.
