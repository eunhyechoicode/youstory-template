// 로그인 코드와 토큰을 만들고 확인합니다. 구글이 하는 검사를 그대로 합니다.
import { createHash, createSign, generateKeyPairSync, randomBytes } from 'node:crypto'
import { type Profile, profileOf } from './accounts.ts'
import type { Settings } from './config.ts'
import { OAuthError } from './oauth-error.ts'

const CODE_LIFETIME_MS = 60_000
const TOKEN_LIFETIME_SECONDS = 3600
const KEY_ID = 'fake-google-key'
export const SCOPES = ['openid', 'email', 'profile']

type Grant = {
  email: string
  redirectUri: string | null
  nonce: string | null
  challenge: string | null
  expiresAt: number
}

// 가짜 구글의 시각은 진짜 시각입니다. 앱의 테스트용 시계(server/clock.ts)와 상관없습니다.
const nowMs = (): number => Date.now()
const random = (): string => randomBytes(24).toString('base64url')
const base64url = (value: object): string => Buffer.from(JSON.stringify(value)).toString('base64url')

export function createTokens({ issuer, clientId, clientSecret }: Settings) {
  // 열쇠는 켤 때마다 새로 만듭니다. 저장소에 열쇠 파일을 두지 않기 위해서입니다.
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const codes = new Map<string, Grant>()
  const accessTokens = new Map<string, { profile: Profile; expiresAt: number }>()

  const sign = (claims: object): string => {
    const input = `${base64url({ alg: 'RS256', kid: KEY_ID, typ: 'JWT' })}.${base64url(claims)}`
    return `${input}.${createSign('RSA-SHA256').update(input).sign(privateKey, 'base64url')}`
  }

  const isValid = (grant: Grant | undefined, form: URLSearchParams): grant is Grant => {
    if (!grant || grant.expiresAt <= nowMs()) return false
    if (grant.redirectUri !== form.get('redirect_uri')) return false
    const verifier = form.get('code_verifier') ?? ''
    return !grant.challenge || createHash('sha256').update(verifier).digest('base64url') === grant.challenge
  }

  return {
    publicKeys: { keys: [{ ...publicKey.export({ format: 'jwk' }), kid: KEY_ID, use: 'sig', alg: 'RS256' }] },

    /** 계정을 고른 사람에게 한 번만 쓸 수 있는 코드를 줍니다. */
    issueCode(email: string, form: URLSearchParams): string {
      const code = `4/${random()}`
      codes.set(code, {
        email,
        redirectUri: form.get('redirect_uri'),
        nonce: form.get('nonce'),
        challenge: form.get('code_challenge'),
        expiresAt: nowMs() + CODE_LIFETIME_MS,
      })
      return code
    },

    /** 코드를 토큰으로 바꿉니다. 코드는 맞든 틀리든 한 번 쓰면 없어집니다. */
    exchange(form: URLSearchParams, [id, secret]: (string | null)[]) {
      if (id !== clientId || secret !== clientSecret)
        throw new OAuthError('invalid_client', 'The client id or secret is wrong', 401)
      if (form.get('grant_type') !== 'authorization_code') {
        throw new OAuthError('unsupported_grant_type', 'grant_type must be authorization_code')
      }
      const code = form.get('code') ?? ''
      const grant = codes.get(code)
      codes.delete(code)
      if (!isValid(grant, form)) throw new OAuthError('invalid_grant', 'The code is wrong, used or expired')
      const profile = profileOf(grant.email)
      const accessToken = `ya29.${random()}`
      accessTokens.set(accessToken, { profile, expiresAt: nowMs() + TOKEN_LIFETIME_SECONDS * 1000 })
      const issuedAt = Math.floor(nowMs() / 1000)
      return {
        access_token: accessToken,
        expires_in: TOKEN_LIFETIME_SECONDS,
        scope: SCOPES.join(' '),
        token_type: 'Bearer',
        id_token: sign({
          iss: issuer,
          azp: clientId,
          aud: clientId,
          ...profile,
          ...(grant.nonce ? { nonce: grant.nonce } : {}),
          iat: issuedAt,
          exp: issuedAt + TOKEN_LIFETIME_SECONDS,
        }),
      }
    },

    profileFor(accessToken: string): Profile {
      const entry = accessTokens.get(accessToken)
      if (!entry || entry.expiresAt < nowMs())
        throw new OAuthError('invalid_token', 'The access token is wrong or expired', 401)
      return entry.profile
    },
  }
}
