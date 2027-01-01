import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { inspect, parseEnv } from 'node:util'
import { readConfig } from './config.ts'

const example = parseEnv(readFileSync(new URL('../.env.example', import.meta.url), 'utf8')) as Record<string, string>
const filled = { ...example, OIDC_CLIENT_SECRET: 'hush-1', DB_PASSWORD: 'hush-2' }

test('.env.example has every setting, and leaves only the secrets empty', () => {
  assert.throws(() => readConfig(example), {
    message: '설정이 없거나 틀렸습니다: OIDC_CLIENT_SECRET (비어 있음), DB_PASSWORD (비어 있음)',
  })
  assert.equal(readConfig(filled).db.password.reveal(), 'hush-2')
})

test('.env.example has no setting that nobody reads', () => {
  const asked = new Set<string>()
  readConfig(new Proxy(filled, { get: (env, name: string) => (asked.add(name), Reflect.get(env, name)) }))
  asked.add('API_BASE_URL') // app/config.ts가 읽습니다
  assert.deepEqual([...asked].sort(), Object.keys(example).sort())
})

test('a printed config does not show a secret', () => {
  const config = readConfig(filled)
  for (const shown of [inspect(config, { depth: 9 }), JSON.stringify(config), `${config.db.password}`]) {
    assert.doesNotMatch(shown, /hush/)
    assert.match(shown, /\[secret\]/)
  }
})

test('.env.example marks exactly the empty settings as [SECRET]', () => {
  const text = readFileSync(new URL('../.env.example', import.meta.url), 'utf8')
  const marked = [...text.matchAll(/^# \[SECRET\] .+\n(\w+)=/gm)].map((match) => match[1])
  assert.deepEqual(
    marked.sort(),
    Object.keys(example)
      .filter((name) => example[name] === '')
      .sort(),
  )
})

test('a wrong setting is named with what is allowed, and its value is not shown', () => {
  assert.throws(() => readConfig({ ...filled, DB_PORT: '70000', TEST_MODE: 'yes' }), {
    message: '설정이 없거나 틀렸습니다: DB_PORT (1~65535), TEST_MODE (0이나 1)',
  })
})
