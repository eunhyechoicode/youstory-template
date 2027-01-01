// 1단계: 요청마다 번호를 만들어 대답의 X-Request-Id에 넣습니다. 오류와 기록을 이 번호로 찾습니다.
import { randomUUID } from 'node:crypto'
import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../hono.ts'

export const requestId = createMiddleware<AppEnv>(async (context, next) => {
  const id = randomUUID()
  context.set('requestId', id)
  await next()
  context.header('X-Request-Id', id)
})
