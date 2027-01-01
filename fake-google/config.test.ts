// 설정이 빠졌거나 위험하면 켜지지 않는지 확인합니다.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readSettings } from './config.ts'

const good = {
  OIDC_ISSUER: 'http://localhost:9000',
  OIDC_CLIENT_ID: 'id',
  OIDC_CLIENT_SECRET: 'secret',
  OIDC_REDIRECT_URI: 'http://localhost:3000/auth/callback',
}

test('reads the same four settings as the app', () => {
  assert.deepEqual(readSettings(good), {
    issuer: good.OIDC_ISSUER,
    clientId: 'id',
    clientSecret: 'secret',
    redirectUris: [good.OIDC_REDIRECT_URI],
  })
})

test('names a missing setting and never starts in production or for the real Google', () => {
  assert.throws(() => readSettings({ ...good, OIDC_CLIENT_SECRET: '' }), /OIDC_CLIENT_SECRET/)
  assert.throws(() => readSettings({ ...good, NODE_ENV: 'production' }))
  assert.throws(() => readSettings({ ...good, OIDC_ISSUER: 'https://accounts.google.com' }), /localhost/)
})
