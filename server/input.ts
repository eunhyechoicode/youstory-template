// 요청에서 온 값을 contract/의 모양으로 확인합니다. 틀리면 무엇이 틀렸는지 말하는 오류를 던집니다.
import type { z } from '@hono/zod-openapi'
import { AppError, ErrorCode } from './errors.ts'

export function readInput<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  const first = result.error.issues[0]
  const where = first?.path.join('.') || '입력'
  throw new AppError(ErrorCode.InvalidInput, `${where}: ${first?.message ?? '값이 틀렸습니다.'}`)
}
