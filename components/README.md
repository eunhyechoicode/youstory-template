# components

| 폴더 | 무엇 | 규칙 |
|---|---|---|
| `ui/` | shadcn이 만든 파일 | **고치지 않습니다.** `npm run ui:add -- <이름>`으로만 더하거나 새로 받습니다 |
| `wrappers/` | 우리가 쓰는 부품 | 화면은 여기 것만 씁니다. 모양을 바꿀 때는 여기만 고칩니다 |

```
화면 (app/) → wrappers/ → ui/ (shadcn)
```

**왜 이렇게 하나요?** shadcn의 새 버전을 받으면 `ui/`의 파일이 통째로 바뀝니다. 거기에 우리가 고친 것이 있으면 사라집니다. 고친 것이 모두 `wrappers/`에 있으면 새로 받아도 문제가 없습니다.

**wrapper를 쓰는 법**
- `ui/`의 부품을 감싸서 같은 이름으로 내놓습니다. 본보기는 [`wrappers/button.tsx`](wrappers/button.tsx)입니다.
- wrapper는 `className`을 받지 않습니다. 대신 `fullWidth`처럼 뜻이 있는 이름을 받습니다. 그래서 화면에서 Tailwind class로 shadcn의 모양을 바꿀 수 없습니다.
- 색은 `bg-primary`, `text-muted-foreground`처럼 테마의 이름만 씁니다. `bg-red-500`이나 `#ff0000`은 쓰지 않습니다. 그래야 테마를 바꾸면 모두 함께 바뀝니다.

**테마**는 `app/index.css`와 `app/layout.tsx` 두 파일이 정합니다. [tweakcn](https://tweakcn.com/editor/theme)에서 받은 것으로 이 둘만 바꾸면 됩니다.
