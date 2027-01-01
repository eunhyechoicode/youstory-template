import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { type Dep, overrides, route } from './depends.ts'

afterEach(() => overrides.clear())

const request = new Request('http://localhost/api/v1/example')
let asked = 0
const currentUser: Dep<string> = () => {
  asked += 1
  return 'mina'
}
// 다른 dependency를 쓰는 dependency. FastAPI의 Depends 안의 Depends와 같습니다.
const greeting: Dep<string> = async ({ get }) => `안녕, ${await get(currentUser)}`

test('a route gets what it names, and the same dependency runs once for a request', async () => {
  asked = 0
  const hello = route({ user: currentUser, greeting }, async ({ user, greeting }) => Response.json({ user, greeting }))
  assert.deepEqual(await (await hello(request)).json(), { user: 'mina', greeting: '안녕, mina' })
  assert.equal(asked, 1)
})

test('a test puts a fake in the place of a dependency', async () => {
  overrides.set(currentUser, () => 'joon')
  const hello = route({ greeting }, async ({ greeting }) => new Response(greeting))
  assert.equal(await (await hello(request)).text(), '안녕, joon')
})

test('a dependency that refuses stops the route before it starts', async () => {
  const refuse: Dep<never> = () => {
    throw new Error('login_required')
  }
  let started = false
  const hidden = route({ refuse }, async () => {
    started = true
    return new Response('')
  })
  await assert.rejects(hidden(request), /login_required/)
  assert.equal(started, false)
})
