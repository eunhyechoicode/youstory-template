import assert from 'node:assert/strict'
import { test } from 'node:test'
import { z } from '@hono/zod-openapi'
import { API_V1, type Endpoint, Method } from '../contract/http.ts'
import { createApp } from './app.ts'
import type { Dep } from './depends.ts'
import { addRoute } from './hono.ts'

const CREATE_NOTE: Endpoint<{ id: string; by: string }> = {
  method: Method.Post,
  path: `${API_V1}/notes/{id}`,
  summary: 'a note',
  status: 201,
  answer: z.object({ id: z.string(), by: z.string() }),
}
const currentUser: Dep<string> = () => 'mina'
const call = (app: ReturnType<typeof createApp>) =>
  app.fetch(new Request(`http://localhost${API_V1}/notes/7`, { method: Method.Post }))

test('an address gets what it needs and the value of its path, and answers with its status', async () => {
  const app = createApp()
  addRoute(app, CREATE_NOTE, { user: currentUser }, async ({ user }, { params }) => ({ id: params.id ?? '', by: user }))
  const response = await call(app)
  assert.equal(response.status, 201)
  assert.deepEqual(await response.json(), { id: '7', by: 'mina' })
})

test('an answer that is not in the shape of its endpoint never leaves the server', async () => {
  const app = createApp()
  const wrong = { id: 7 } as unknown as { id: string; by: string }
  addRoute(app, CREATE_NOTE, {}, async () => wrong)
  const response = await call(app)
  assert.equal(response.status, 500)
  assert.equal((await response.json()).error.code, 'unexpected')
})
