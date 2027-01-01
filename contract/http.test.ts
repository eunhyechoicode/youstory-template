import assert from 'node:assert/strict'
import { test } from 'node:test'
import { API_V1, fillPath } from './http.ts'

test('a value takes the place of its name in the path, and cannot break out of it', () => {
  assert.equal(
    fillPath(`${API_V1}/series/{id}/episodes/{episodeId}`, { id: '7', episodeId: 'a/b' }),
    '/api/v1/series/7/episodes/a%2Fb',
  )
})

test('a path without names stays as it is, and a missing value is named', () => {
  assert.equal(fillPath(`${API_V1}/genres`), '/api/v1/genres')
  assert.throws(() => fillPath(`${API_V1}/series/{id}`), /id/)
})
