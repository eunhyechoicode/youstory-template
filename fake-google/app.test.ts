// 앱이 진짜 구글에도 쓸 라이브러리(openid-client)로 로그인해 봅니다.
import assert from 'node:assert/strict'
import { type AddressInfo, createServer } from 'node:net'
import type { Server } from 'node:http'
import { after, before, test } from 'node:test'
import * as oidc from 'openid-client'
import { createFakeGoogle } from './app.ts'

const redirectUri = 'http://localhost:3000/auth/callback'
let issuer = ''
let server: Server

// 비어 있는 포트를 하나 받아 옵니다. 그래서 두 사람이 동시에 테스트해도 부딪히지 않습니다.
const freePort = () =>
  new Promise<number>((resolve) => {
    const probe = createServer().listen(0, '127.0.0.1', () => {
      const { port } = probe.address() as AddressInfo
      probe.close(() => resolve(port))
    })
  })

before(async () => {
  const port = await freePort()
  issuer = `http://localhost:${port}`
  server = createFakeGoogle({ issuer, clientId: 'id', clientSecret: 'secret', redirectUris: [redirectUri] })
  await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve))
})
after(() => server.close())

const discover = (secret = 'secret') =>
  oidc.discovery(new URL(issuer), 'id', secret, undefined, { execute: [oidc.allowInsecureRequests] })

async function signIn(config: oidc.Configuration, account: string, change: Record<string, string> = {}) {
  const verifier = oidc.randomPKCECodeVerifier()
  const nonce = oidc.randomNonce()
  const state = oidc.randomState()
  const address = oidc.buildAuthorizationUrl(config, {
    redirect_uri: redirectUri,
    scope: 'openid email profile',
    state,
    nonce,
    code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
    code_challenge_method: 'S256',
    ...change,
  })
  const shown = await fetch(address)
  const body = new URLSearchParams(address.searchParams)
  body.set('account', account)
  const answer = await fetch(`${issuer}/authorize`, { method: 'POST', body, redirect: 'manual' })
  const location = answer.headers.get('location')
  return { shown, location, checks: { pkceCodeVerifier: verifier, expectedNonce: nonce, expectedState: state } }
}

// 로그인에 성공했을 때 돌아온 주소. 없으면 테스트가 여기서 실패합니다.
const backOf = (location: string | null): URL => {
  assert.ok(location, 'the fake Google sent nobody back')
  return new URL(location)
}

test('a person signs in, and keeps the same sub the next time', async () => {
  const config = await discover()
  const subjects: string[] = []
  for (let round = 0; round < 2; round += 1) {
    const { shown, location, checks } = await signIn(config, 'mina@example.com')
    assert.equal(shown.status, 200)
    const tokens = await oidc.authorizationCodeGrant(config, backOf(location), checks)
    const claims = tokens.claims()
    assert.ok(claims)
    assert.equal(claims.email_verified, true)
    assert.equal(claims.name, '미나')
    subjects.push(claims.sub)
    const info = await oidc.fetchUserInfo(config, tokens.access_token, claims.sub)
    assert.equal(info.email, 'mina@example.com')
  }
  assert.equal(subjects[0], subjects[1])
})

test('a code works once', async () => {
  const config = await discover()
  const { location, checks } = await signIn(config, 'joon@example.com')
  await oidc.authorizationCodeGrant(config, backOf(location), checks)
  await assert.rejects(oidc.authorizationCodeGrant(config, backOf(location), checks), { error: 'invalid_grant' })
})

test('a wrong verifier and a wrong secret are refused', async () => {
  const config = await discover()
  const first = await signIn(config, 'joon@example.com')
  const checks = { ...first.checks, pkceCodeVerifier: oidc.randomPKCECodeVerifier() }
  await assert.rejects(oidc.authorizationCodeGrant(config, backOf(first.location), checks), { error: 'invalid_grant' })
  const second = await signIn(config, 'joon@example.com')
  await assert.rejects(oidc.authorizationCodeGrant(await discover('wrong'), backOf(second.location), second.checks))
})

test('cancel goes back with access_denied', async () => {
  const { location } = await signIn(await discover(), '')
  assert.equal(backOf(location).searchParams.get('error'), 'access_denied')
})

test('an address that is not registered is never sent a code', async () => {
  const { shown, location } = await signIn(await discover(), 'mina@example.com', {
    redirect_uri: 'http://localhost:3000/"><script>',
  })
  assert.equal(shown.status, 400)
  assert.equal(location, null)
  assert.ok(!(await shown.text()).includes('<script>'))
})
