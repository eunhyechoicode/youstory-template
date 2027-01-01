import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { GenreListSchema, LIST_GENRES } from '../../contract/genres.ts'
import { createTestDatabase, type TestDatabase } from '../../tests/helpers/test-database.ts'
import { createApp } from '../app.ts'
import { database } from '../db/database-dependency.ts'
import { overrides } from '../depends.ts'
import { addFirstGenres } from './first-genres.ts'

let testDatabase: TestDatabase
before(async () => {
  testDatabase = await createTestDatabase()
  await addFirstGenres(testDatabase.database)
  // 주소가 받는 데이터베이스를 테스트용으로 바꿉니다.
  overrides.set(database, () => testDatabase.database)
})
after(async () => {
  overrides.clear()
  await testDatabase.drop()
})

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
