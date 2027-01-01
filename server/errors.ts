// 오류의 종류와 대답. 규칙은 AppError를 던지고, middleware가 한곳에서 대답으로 바꿉니다.
import type { ErrorAnswer } from '../contract/errors.ts'

export enum ErrorCode {
  InvalidInput = 'invalid_input',
  LoginRequired = 'login_required',
  NotAllowed = 'not_allowed',
  NotFound = 'not_found',
  Conflict = 'conflict',
  Unexpected = 'unexpected',
}

const STATUS: Record<ErrorCode, number> = {
  [ErrorCode.InvalidInput]: 400,
  [ErrorCode.LoginRequired]: 401,
  [ErrorCode.NotAllowed]: 403,
  [ErrorCode.NotFound]: 404,
  [ErrorCode.Conflict]: 409,
  [ErrorCode.Unexpected]: 500,
}

/** message는 사용자에게 보입니다: 무엇이 잘못됐고 무엇을 하면 되는지 씁니다. */
export class AppError extends Error {
  readonly code: ErrorCode
  constructor(code: ErrorCode, message: string) {
    super(message)
    this.code = code
  }
}

/** 모르는 오류는 자세한 내용을 밖으로 보내지 않습니다. 로그에서 요청 번호로 찾습니다. */
export function toErrorResponse(error: unknown, requestId: string): Response {
  const known = error instanceof AppError ? error : new AppError(ErrorCode.Unexpected, '잠시 뒤에 다시 시도해 주세요.')
  const answer: ErrorAnswer = { error: { code: known.code, message: known.message, requestId } }
  return Response.json(answer, { status: STATUS[known.code] })
}
