# components

| 곳 | 무엇 | 규칙 |
|---|---|---|
| `index.ts` | 화면이 부품을 가져오는 **하나뿐인 문** | `make ui-add`가 씁니다. 손으로 고치지 않습니다 |
| `ui/` | shadcn이 만든 파일 | **고치지 않습니다.** `make ui-add name=<이름>`으로만 더하거나 새로 받습니다 |
| `wrappers/` | 모양을 바꾼 부품 | 모양을 바꿀 때는 여기만 고칩니다 |

```
화면 (src/pages/) → components/index.ts → wrappers/ (있으면) → ui/ (shadcn)
```

**화면에서 쓰는 법**

```tsx
import { Button, Card, Input } from '@/components'
```

화면은 부품이 `ui/`에서 오는지 `wrappers/`에서 오는지 모릅니다. 그리고 부품에 `className`을 주지 않습니다. `div` 같은 보통 태그에는 줄 수 있습니다.

**왜 이렇게 하나요?** shadcn의 새 버전을 받으면 `ui/`의 파일이 통째로 바뀝니다. 거기에 우리가 고친 것이 있으면 사라집니다. 고친 것이 모두 `wrappers/`에 있으면 새로 받아도 문제가 없습니다.

**부품을 더할 때**: `make ui-add name=dialog`. 파일을 받고 `index.ts`에 한 줄을 더합니다.

**모양을 바꿀 때**
1. `wrappers/<이름>.tsx`를 만듭니다. `ui/`의 부품을 감싸서 같은 이름으로 내놓습니다. 본보기는 [`wrappers/button.tsx`](wrappers/button.tsx)입니다.
2. `make ui-add`를 실행합니다. `index.ts`의 그 줄이 wrapper를 가리키게 바뀝니다. 화면의 코드는 고치지 않습니다.

wrapper는 `className`을 받지 않습니다. 대신 `fullWidth`처럼 뜻이 있는 이름을 받습니다. 색은 `bg-primary`, `text-muted-foreground`처럼 테마의 이름만 씁니다. `bg-red-500` 같은 색은 쓰지 않습니다. 그래야 테마를 바꾸면 모두 함께 바뀝니다.

**테마**는 `web/src/index.css`와 `web/index.html` 두 파일이 정합니다. [tweakcn](https://tweakcn.com/editor/theme)에서 받은 것으로 이 둘만 바꾸면 됩니다. 밝은 모드와 어두운 모드의 색이 모두 `index.css`에 있으므로, wrapper에도 `dark:`로 시작하는 class를 쓰지 않습니다.
