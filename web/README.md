# web: 화면

Vite와 React로 만든 화면입니다. 브라우저에서 돌아가는 파일만 있고, 서버는 [`../server/`](../server/README.md)에 따로 있습니다.

```
web/
├ index.html                처음 열리는 파일. 테마의 글꼴을 붙입니다
├ vite.config.ts            개발 서버. /api, /auth, /media는 서버로 넘깁니다
└ src/
  ├ main.tsx                시작하는 곳. 저장된 모드를 붙이고 화면을 그립니다
  ├ router.tsx              주소와 화면을 잇는 표 (하나뿐)
  ├ pages/                  화면. 파일 하나가 화면 하나: home-page.tsx
  ├ error-page.tsx          오류와 없는 주소의 화면
  ├ api/                    서버를 부르는 함수. make openapi가 만듭니다. 고치지 않습니다
  ├ components/             부품 (shadcn과 wrapper)
  ├ theme-mode.ts           밝은/어두운 모드의 이름과 저장하는 자리 (하나뿐)
  └ index.css               테마. 고치지 않습니다
```

## 화면 하나를 더하는 법

1. `src/pages/<이름>-page.tsx`에 화면과, 화면이 그려지기 전에 데이터를 읽는 `loader`를 씁니다.
2. `src/router.tsx`에 한 줄을 더합니다.

```tsx
export async function loadHome() {
  const { data } = await listGenres() // 서버의 list_genres 주소. 타입도 함께 옵니다
  return data
}

export function HomePage() {
  const genres = useLoaderData<typeof loadHome>()
  ...
}
```

## 규칙
- 서버는 `src/api/`의 함수로만 부릅니다: `await listGenres()`. 주소(`/api/v1/...`)와 `fetch`를 손으로 적지 않습니다. 서버의 주소가 바뀌면 `make openapi`를 다시 실행합니다.
- 예외는 파일 올리기입니다. 진행률을 보여 주려면 `XMLHttpRequest`가 필요해서 `src/upload-file.ts` 한 파일에서만 씁니다.
- 읽기는 `loader`에서 합니다. 서버가 오류로 답하면 `error-page.tsx`가 오류의 말과 요청 번호를 보여 줍니다.
- 입력 칸은 react-hook-form으로 만듭니다. 길이 같은 제한은 화면에 적지 않습니다. 서버가 틀린 칸을 `fields`로 알려 주면 `setError`로 그 칸 아래에 보여 줍니다. 그래야 숫자가 `server/policy.py` 한곳에만 있습니다.
- 가져올 때는 `@/`로 시작합니다: `@/api`, `@/components`. `../`는 쓰지 않습니다.
- 부품은 `import { Button } from '@/components'`로만 가져옵니다. 부품에 `className`을 주지 않습니다.
- 한 화면만 쓰는 부품은 그 화면 파일 옆에, 여러 화면이 쓰는 부품은 `src/parts/`에 둡니다.
- 색과 글꼴은 테마의 이름(`bg-primary`)만 씁니다.
- 모드는 `html`의 class 하나이고, 고른 값은 브라우저의 `localStorage`에 둡니다. 이름과 저장하는 자리는 `theme-mode.ts`만 압니다. 모드를 바꾸는 단추는 `applyThemeMode(ThemeMode.Light)`를 부릅니다. 모드마다 색을 따로 적는 class는 쓰지 않습니다. 테마의 이름이 두 모드에서 알아서 바뀝니다.
- PRD에 적힌 `data-testid`를 그대로 붙입니다.
- 화면의 말은 한국어입니다.
- 파일 이름은 kebab-case이고, 이름으로 내보냅니다(`export function HomePage`).
