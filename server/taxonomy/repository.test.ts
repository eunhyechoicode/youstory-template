import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createTestDatabase, type TestDatabase } from '../../tests/helpers/test-database.ts'
import { setNowForTest } from '../clock.ts'
import { genres } from '../db/schema.ts'
import { unitOfWork } from '../db/unit-of-work.ts'
import { addFirstGenres } from './first-genres.ts'
import { createGenreRepository } from './repository.ts'

let testDatabase: TestDatabase
before(async () => {
  testDatabase = await createTestDatabase()
})
after(async () => {
  setNowForTest(undefined)
  await testDatabase.drop()
})

test('an empty database gets the first genres once, and not again', async () => {
  const repository = createGenreRepository(testDatabase.database)
  assert.equal(await repository.isEmpty(), true)
  await addFirstGenres(testDatabase.database)
  await addFirstGenres(testDatabase.database)
  const all = await repository.findAll()
  assert.equal(all.filter((genre) => genre.parentId === null).length, 5)
  assert.equal(all.length, 15)
})

test('created_at comes from clock.ts, not from the database', async () => {
  setNowForTest(new Date('2027-01-08T00:00:00+09:00'))
  await createGenreRepository(testDatabase.database).addTopWithChildren('다큐멘터리', ['자연'])
  const rows = await testDatabase.database.select().from(genres)
  const made = rows.find((row) => row.name === '자연')
  assert.equal(made?.createdAt.toISOString(), '2027-01-07T15:00:00.000Z')
})

test('the database refuses the same name under the same parent', async () => {
  const repository = createGenreRepository(testDatabase.database)
  await assert.rejects(repository.addTopWithChildren('코미디', []))
})

test('a unit of work that fails leaves nothing behind', async () => {
  const work = unitOfWork(testDatabase.database, async (transaction) => {
    await createGenreRepository(transaction).addTopWithChildren('뮤지컬', ['오페라'])
    throw new Error('stop')
  })
  await assert.rejects(work, /stop/)
  const names = (await createGenreRepository(testDatabase.database).findAll()).map((genre) => genre.name)
  assert.equal(names.includes('뮤지컬'), false)
})
