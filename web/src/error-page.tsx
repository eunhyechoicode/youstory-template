// 화면을 그리다 실패했을 때와 없는 주소일 때 보이는 화면. 서버가 말한 이유와 요청 번호를 보여 줍니다.
import { useRouteError } from 'react-router'
import type { ErrorAnswer } from './api'

const isErrorAnswer = (value: unknown): value is ErrorAnswer =>
  typeof value === 'object' && value !== null && 'error' in value

export function ErrorPage() {
  const error = useRouteError()
  if (isErrorAnswer(error)) return <Message text={error.error.message} requestId={error.error.requestId} />
  return <Message text="잠시 뒤에 다시 시도해 주세요." />
}

export function NotFoundPage() {
  return <Message text="없는 화면입니다." />
}

function Message({ text, requestId }: { text: string; requestId?: string }) {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <p>{text}</p>
      {requestId && (
        <p className="text-sm text-muted-foreground">
          요청 번호 <span data-testid="request-id">{requestId}</span>
        </p>
      )}
    </main>
  )
}
