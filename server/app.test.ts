import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { API_V1 } from '../contract/http.ts'
import { createApp, openApiDocument } from './app.ts'

test('every answer carries a request id, and an unknown address answers in the shape of an error', async () => {
  const response = await createApp().fetch(new Request(`http://localhost${API_V1}/nothing`))
  assert.equal(response.status, 404)
  const requestId = response.headers.get('X-Request-Id')
  assert.match(requestId ?? '', /^[0-9a-f-]{36}$/)
  assert.deepEqual(await response.json(), {
    error: { code: 'not_found', message: '없는 주소입니다.', requestId },
  })
})

test('server/openapi.json is what npm run openapi writes now', () => {
  const written = JSON.parse(readFileSync(new URL('./openapi.json', import.meta.url), 'utf8'))
  assert.deepEqual(written, JSON.parse(JSON.stringify(openApiDocument())), 'Run npm run openapi.')
})
