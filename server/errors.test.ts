import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AppError, ErrorCode, toErrorResponse } from './errors.ts'

test('a known error says what is wrong', async () => {
  const response = toErrorResponse(new AppError(ErrorCode.NotFound, '작품이 없습니다.'), 'r1')
  assert.equal(response.status, 404)
  assert.deepEqual(await response.json(), {
    error: { code: 'not_found', message: '작품이 없습니다.', requestId: 'r1' },
  })
})

test('an unknown error gives away nothing', async () => {
  const response = toErrorResponse(new Error('password=hush'), 'r2')
  assert.equal(response.status, 500)
  assert.doesNotMatch(await response.text(), /hush/)
})
