import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { now, setNowForTest } from './clock.ts'

afterEach(() => setNowForTest(undefined))

test('a test can move the time and go back to the real one', () => {
  setNowForTest(new Date('2027-01-08T00:00:00+09:00'))
  assert.equal(now().toISOString(), '2027-01-07T15:00:00.000Z')
  setNowForTest(undefined)
  assert.ok(Math.abs(now().getTime() - Date.now()) < 1000)
})
