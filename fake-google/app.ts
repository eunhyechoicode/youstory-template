// 가짜 구글. 개발과 테스트에서 구글 로그인을 대신합니다.
// 구글과 같은 규격(OpenID Connect)으로 대답하므로 앱은 설정만 바꿔서 진짜 구글로 넘어갑니다.
import { createServer, type IncomingMessage, type Server } from 'node:http'
import { createAuthorize } from './authorize.ts'
import type { Settings } from './config.ts'
import { discoveryOf } from './discovery.ts'
import { OAuthError } from './oauth-error.ts'
import { accountsPage, errorPage } from './pages.ts'
import { createTokens } from './tokens.ts'

const MAX_BODY_LENGTH = 20_000
type Answer = { status?: number; html?: string; json?: object; location?: string }
type Handler = (request: IncomingMessage, query: URLSearchParams) => Answer | Promise<Answer>

async function readForm(request: IncomingMessage): Promise<URLSearchParams> {
  let text = ''
  for await (const chunk of request) {
    text += String(chunk)
    if (text.length > MAX_BODY_LENGTH) throw new OAuthError('invalid_request', 'The body is too large', 413)
  }
  return new URLSearchParams(text)
}

// 앱의 번호와 비밀번호는 Authorization header로도, 본문으로도 올 수 있습니다.
function clientOf(request: IncomingMessage, form: URLSearchParams): (string | null)[] {
  const header = request.headers.authorization ?? ''
  if (!header.startsWith('Basic ')) return [form.get('client_id'), form.get('client_secret')]
  const text = Buffer.from(header.slice('Basic '.length), 'base64').toString()
  const colon = text.indexOf(':')
  return [text.slice(0, colon), text.slice(colon + 1)].map(decodeURIComponent)
}

export function createFakeGoogle(settings: Settings): Server {
  const tokens = createTokens(settings)
  const authorize = createAuthorize(settings, tokens.issueCode)

  // 주소마다 하는 일. 새 주소는 여기에 한 줄을 더합니다.
  const routes: Record<string, Handler> = {
    'GET /.well-known/openid-configuration': () => ({ json: discoveryOf(settings.issuer) }),
    'GET /jwks': () => ({ json: tokens.publicKeys }),
    'GET /authorize': (_request, query) => {
      authorize.check(query)
      return { html: accountsPage(query) }
    },
    'POST /authorize': async (request) => ({ status: 303, location: authorize.finish(await readForm(request)) }),
    'POST /token': async (request) => {
      const form = await readForm(request)
      return { json: tokens.exchange(form, clientOf(request, form)) }
    },
    'GET /userinfo': (request) => ({
      json: tokens.profileFor((request.headers.authorization ?? '').replace(/^Bearer /, '')),
    }),
  }

  // 사람이 보는 주소(/authorize)의 오류는 화면으로, 나머지는 규격의 JSON으로 대답합니다.
  const answerError = (error: unknown, path: string): Answer => {
    const { code, status, message } =
      error instanceof OAuthError ? error : new OAuthError('server_error', 'Server error', 500)
    if (path === '/authorize') return { status, html: errorPage(code, message) }
    return { status, json: { error: code, error_description: message } }
  }

  return createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', settings.issuer)
    const handler = routes[`${request.method} ${url.pathname}`]
    const answer = handler
      ? await Promise.resolve()
          .then(() => handler(request, url.searchParams))
          .catch((error: unknown) => answerError(error, url.pathname))
      : { status: 404, json: { error: 'not_found' } }
    const type = answer.html === undefined ? 'application/json' : 'text/html; charset=utf-8'
    const headers = {
      'content-type': type,
      'cache-control': 'no-store',
      ...(answer.location ? { location: answer.location } : {}),
    }
    response.writeHead(answer.status ?? 200, headers).end(answer.html ?? JSON.stringify(answer.json ?? {}))
  })
}
