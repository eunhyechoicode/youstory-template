// 로그인 요청을 검사하고, 계정을 고른 사람을 앱으로 돌려보냅니다.
import type { Settings } from './config.ts'
import { OAuthError } from './oauth-error.ts'

type IssueCode = (email: string, form: URLSearchParams) => string

export function createAuthorize({ clientId, redirectUris }: Settings, issueCode: IssueCode) {
  // 구글처럼, 앱의 번호나 돌아갈 주소가 틀리면 여기서 보여 주고 그 주소로는 보내지 않습니다.
  const check = (query: URLSearchParams): void => {
    if (query.get('client_id') !== clientId)
      throw new OAuthError('invalid_client', 'The OAuth client was not found.', 401)
    if (!redirectUris.includes(query.get('redirect_uri') ?? '')) {
      throw new OAuthError('redirect_uri_mismatch', `Not registered: ${query.get('redirect_uri')}`)
    }
    if (query.get('response_type') !== 'code')
      throw new OAuthError('unsupported_response_type', 'response_type must be code')
    if (!(query.get('scope') ?? '').split(' ').includes('openid'))
      throw new OAuthError('invalid_scope', 'scope must include openid')
    if (query.has('code_challenge') && query.get('code_challenge_method') !== 'S256') {
      throw new OAuthError('invalid_request', 'code_challenge_method must be S256')
    }
  }

  /** 계정을 골랐으면 코드를, 취소했으면 access_denied를 붙인 주소를 돌려줍니다. */
  const finish = (form: URLSearchParams): string => {
    check(form)
    const back = new URL(form.get('redirect_uri') ?? '')
    const state = form.get('state')
    if (state) back.searchParams.set('state', state)
    const email = form.get('account')?.trim().toLowerCase()
    if (email) back.searchParams.set('code', issueCode(email, form))
    else back.searchParams.set('error', 'access_denied')
    return back.href
  }

  return { check, finish }
}
