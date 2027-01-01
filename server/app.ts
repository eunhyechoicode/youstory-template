// 서버의 모든 주소가 모이는 Hono 앱 하나. Next.js의 route.ts는 요청을 여기에 넘기기만 합니다.
import { OpenAPIHono } from '@hono/zod-openapi'
import type { App, AppEnv } from './hono.ts'
import { answerError, answerNotFound } from './middleware/error-answer.ts'
import { requestId } from './middleware/request-id.ts'
import { addTaxonomyRoutes } from './taxonomy/index.ts'

export function createApp(): App {
  const app = new OpenAPIHono<AppEnv>()
  // 모든 요청이 차례로 지나는 길. 새 단계는 여기에 순서대로 더합니다.
  app.use(requestId)
  app.onError(answerError)
  app.notFound(answerNotFound)
  // 개념 폴더마다 자기 주소를 더합니다. 새 폴더는 여기에 한 줄을 더합니다.
  addTaxonomyRoutes(app)
  return app
}

export const app = createApp()

/** server/openapi.json의 내용. npm run openapi가 파일로 씁니다. */
export const openApiDocument = () =>
  app.getOpenAPI31Document({ openapi: '3.1.0', info: { title: 'YouStory', version: '1.0.0' } })
