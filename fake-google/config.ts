// 가짜 구글의 설정. 앱과 같은 .env의 같은 이름을 읽으므로 둘이 달라질 수 없습니다.
// 가짜 구글은 따로 실행되는 프로그램이라 server/config.ts를 가져오지 않습니다.
// fake-google/에서 process.env를 읽는 곳은 이 파일뿐입니다.
export type Settings = { issuer: string; clientId: string; clientSecret: string; redirectUris: string[] }

const NAMES = ['OIDC_ISSUER', 'OIDC_CLIENT_ID', 'OIDC_CLIENT_SECRET', 'OIDC_REDIRECT_URI'] as const

export function readSettings(env: Record<string, string | undefined> = process.env): Settings {
  // 누구로든 로그인할 수 있으므로 실제 서비스에서는 켜지지 않습니다.
  if (env.NODE_ENV === 'production') throw new Error('가짜 구글은 실제 서비스에서 실행하지 않습니다.')
  const missing = NAMES.filter((name) => !env[name]?.trim())
  if (missing.length > 0) throw new Error(`설정이 없습니다: ${missing.join(', ')}. npm run setup을 먼저 실행하세요.`)
  const [issuer, clientId, clientSecret, redirectUri] = NAMES.map((name) => env[name]?.trim() ?? '')
  if (new URL(issuer ?? '').hostname !== 'localhost') {
    throw new Error('OIDC_ISSUER가 http://localhost:<port>일 때만 가짜 구글을 켭니다.')
  }
  return {
    issuer: issuer ?? '',
    clientId: clientId ?? '',
    clientSecret: clientSecret ?? '',
    redirectUris: [redirectUri ?? ''],
  }
}
