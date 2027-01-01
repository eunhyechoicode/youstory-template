// 오류 대답의 모양. 서버는 이 모양으로 만들고(server/errors.ts), 화면은 이 모양으로 읽습니다(app/api.ts).
import { z } from '@hono/zod-openapi'

export const ErrorSchema = z
  .object({ error: z.object({ code: z.string(), message: z.string(), requestId: z.string() }) })
  .openapi('Error')

export type ErrorAnswer = z.infer<typeof ErrorSchema>
