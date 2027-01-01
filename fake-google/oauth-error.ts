// OAuth 규격이 정한 오류. code는 규격의 낱말(invalid_grant 등)이고 그대로 대답에 나갑니다.
export class OAuthError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status = 400,
  ) {
    super(message)
  }
}
