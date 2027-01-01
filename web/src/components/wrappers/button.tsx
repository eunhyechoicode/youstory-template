// 본보기 wrapper. 화면은 shadcn의 Button이 아니라 이 Button을 씁니다.
// shadcn의 파일(components/ui)은 고치지 않습니다. 모양을 바꾸고 싶으면 여기서 바꿉니다.
import type { ComponentProps } from 'react'
import { Button as ShadcnButton } from '@/components/ui/button'

type Props = Omit<ComponentProps<typeof ShadcnButton>, 'className'> & { fullWidth?: boolean }

export function Button({ fullWidth = false, ...props }: Props) {
  return <ShadcnButton className={fullWidth ? 'w-full' : undefined} {...props} />
}
