import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { prepareTestDatabase } from '../../tests/helpers/test-database.ts'
import { setNowForTest } from '../clock.ts'
import { genres } from '../db/schema.ts'
import { unitOfWork } from '../db/unit-of-work.ts'
import { addFirstGenres } from './first-genres.ts'
import { GenreRepository } from './repository.ts'

const database = prepareTestDatabase()
after(() => setNowForTest(undefined))

test('an empty database gets the first genres once, and not again', async () => {
  const repository = new GenreRepository(database())
  assert.equal(await repository.isEmpty(), true)
  await addFirstGenres(database())
  await addFirstGenres(database())
  const all = await repository.findAll()
  assert.equal(all.filter((genre) => genre.parentId === null).length, 5)
  assert.equal(all.length, 15)
})

test('created_at comes from clock.ts, not from the database', async () => {
  setNowForTest(new Date('2027-01-08T00:00:00+09:00'))
  await new GenreRepository(database()).addTopWithChildren('다큐멘터리', ['자연'])
  const rows = await database().select().from(genres)
  const made = rows.find((row) => row.name === '자연')
  assert.equal(made?.createdAt.toISOString(), '2027-01-07T15:00:00.000Z')
})

test('the database refuses the same name under the same parent', async () => {
  const repository = new GenreRepository(database())
  await assert.rejects(repository.addTopWithChildren('코미디', []))
})

test('a unit of work that fails leaves nothing behind', async () => {
  const work = unitOfWork(database(), async (transaction) => {
    await new GenreRepository(transaction).addTopWithChildren('뮤지컬', ['오페라'])
    throw new Error('stop')
  })
  await assert.rejects(work, /stop/)
  const names = (await new GenreRepository(database()).findAll()).map((genre) => genre.name)
  assert.equal(names.includes('뮤지컬'), false)
})
