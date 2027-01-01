// 오류를 대답으로 바꾸는 하나뿐인 곳. 규칙은 AppError를 던지기만 합니다.
import type { ErrorHandler, NotFoundHandler } from 'hono'
import { AppError, ErrorCode, toErrorResponse } from '../errors.ts'
import type { AppEnv } from '../hono.ts'

export const answerError: ErrorHandler<AppEnv> = (error, context) => {
  // 모르는 오류는 자세한 내용을 밖으로 보내지 않으므로, 찾을 수 있게 요청 번호와 함께 남깁니다.
  if (!(error instanceof AppError)) console.error(context.get('requestId'), error)
  return toErrorResponse(error, context.get('requestId'))
}

export const answerNotFound: NotFoundHandler<AppEnv> = (context) =>
  toErrorResponse(new AppError(ErrorCode.NotFound, '없는 주소입니다.'), context.get('requestId'))
