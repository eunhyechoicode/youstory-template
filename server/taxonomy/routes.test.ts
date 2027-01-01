import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GenreListSchema, LIST_GENRES } from '../../contract/genres.ts'
import { prepareTestDatabase } from '../../tests/helpers/test-database.ts'
import { createApp } from '../app.ts'
import { addFirstGenres } from './first-genres.ts'

prepareTestDatabase(addFirstGenres)

test('the list of genres answers the tree in the shape of the contract', async () => {
  const response = await createApp().fetch(new Request(`http://localhost${LIST_GENRES.path}`))
  assert.equal(response.status, 200)
  const list = GenreListSchema.parse(await response.json())
  assert.deepEqual(
    list.items.map((genre) => genre.name),
    ['SF·판타지', '드라마', '스릴러', '액션', '코미디'],
  )
  const comedy = list.items.find((genre) => genre.name === '코미디')
  assert.deepEqual(
    comedy?.children.map((genre) => genre.name),
    ['시트콤', '패러디'],
  )
})
