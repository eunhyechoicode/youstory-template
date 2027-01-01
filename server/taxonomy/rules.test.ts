import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FIRST_GENRES, type GenreRow, toGenreTree } from './rules.ts'

const comedy: GenreRow = { id: '1', name: '코미디', parentId: null }
const sitcom: GenreRow = { id: '11', name: '시트콤', parentId: '1' }
const drama: GenreRow = { id: '2', name: '드라마', parentId: null }

test('a genre under another one is shown as its child', () => {
  assert.deepEqual(toGenreTree([comedy, sitcom, drama]), [
    { id: '1', name: '코미디', children: [{ id: '11', name: '시트콤' }] },
    { id: '2', name: '드라마', children: [] },
  ])
})

test('the tree keeps the order it was given', () => {
  assert.deepEqual(
    toGenreTree([drama, comedy]).map((genre) => genre.name),
    ['드라마', '코미디'],
  )
})

test('the first genres are five, each with two kinds', () => {
  assert.equal(Object.keys(FIRST_GENRES).length, 5)
  for (const kinds of Object.values(FIRST_GENRES)) assert.equal(kinds.length, 2)
})
