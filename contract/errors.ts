// 오류 대답의 모양. 값은 server/errors.ts가 만듭니다.
import { z } from '@hono/zod-openapi'

export const ErrorSchema = z
  .object({ error: z.object({ code: z.string(), message: z.string(), requestId: z.string() }) })
  .openapi('Error')
