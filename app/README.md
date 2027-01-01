# app: 화면

Next.js의 App Router입니다. 폴더가 곧 주소입니다.

```
app/
├ page.tsx                  홈 /
├ series/[id]/page.tsx      작품 /series/:id
├ watch/[episodeId]/…       재생
├ studio/…                  내 작품
├ admin/…                   운영자
├ _components/              여러 화면이 함께 쓰는 부품
├ api.ts                    서버를 부르는 곳 (하나뿐)
├ config.ts                 화면의 설정 (하나뿐)
├ api/v1/[...path]/route.ts 요청을 server/에 넘기기만 함
├ layout.tsx  index.css     테마. 고치지 않습니다
├ theme-mode.ts             밝은/어두운 모드의 이름과 쿠키 (하나뿐)
```

**규칙**
- 화면은 `server/`의 코드를 가져오지 않습니다. 데이터는 `api.ts`의 `call`로만 읽고 씁니다: `await call(LIST_GENRES)`. 다른 파일에는 `fetch`를 쓰지 않습니다. 주소와 방법(GET, POST)은 글자로 적지 않고 `contract/`의 endpoint를 넘깁니다.
- 대답의 타입은 `contract/`에서 가져옵니다. `api.ts`가 서버의 대답을 그 모양으로 확인합니다.
- 부품은 `import { Button } from '@/components'`로만 가져옵니다. 부품에 `className`을 주지 않습니다.
- 화면은 서버에서 그립니다. 브라우저가 꼭 필요한 파일(상태, 클릭, 재생, 게임 칸)만 `'use client'`로 시작하고, 첫 주석에 이유를 적습니다.
- 한 화면만 쓰는 부품은 그 `page.tsx` 옆에, 여러 화면이 쓰는 부품은 `_components/`에 둡니다.
- 색과 글꼴은 테마의 이름(`bg-primary`)만 씁니다.
- 모드는 `html`의 class(`dark`, `light`)와 쿠키 `theme`입니다. 이름은 `theme-mode.ts`의 `ThemeMode`와 `THEME_COOKIE`를 씁니다. `layout.tsx`가 쿠키를 읽어 class를 붙입니다. 모드를 바꾸는 단추는 class와 쿠키를 함께 바꿉니다. `dark:`로 시작하는 class는 쓰지 않습니다. 테마의 이름이 두 모드에서 알아서 바뀝니다.
- PRD에 적힌 `data-testid`를 그대로 붙입니다.
- 화면의 말은 한국어입니다.
