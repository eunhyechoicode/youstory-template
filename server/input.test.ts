import assert from 'node:assert/strict'
import { test } from 'node:test'
import { z } from '@hono/zod-openapi'
import { AppError, ErrorCode } from './errors.ts'
import { readInput } from './input.ts'

const TitleSchema = z.object({ title: z.string().min(1).max(80) })

test('a right input comes back as it is', () => {
  assert.deepEqual(readInput(TitleSchema, { title: '마지막 피자' }), { title: '마지막 피자' })
})

test('a wrong input names the field and is an invalid_input error', () => {
  assert.throws(
    () => readInput(TitleSchema, { title: '' }),
    (error: unknown) =>
      error instanceof AppError && error.code === ErrorCode.InvalidInput && /^title: /.test(error.message),
  )
})
