// 같은 일을 하는 방법은 하나입니다. 도우미가 있으면 그 속을 손으로 다시 쓰지 않습니다.
import { dirname } from 'node:path'
import { test } from 'node:test'
import { code, expectNone, importsOf, isRuleFile, isTest } from '../helpers/repository.mjs'

const except = (...allowed) => code.filter(([file]) => !allowed.some((start) => file.startsWith(start)))

test('the type of the database from the library is named once', () => {
  const found = except('server/db/pool.ts', 'tests/rules/').filter(([, source]) =>
    /\b(NodePgDatabase|PgTransaction|PgDatabase)\b/.test(source),
  )
  expectNone(
    found.map(([file]) => file),
    'Take the database as Database of server/db/pool.ts.',
  )
})

test('an address returns a value and leaves the answer to addRoute', () => {
  const routes = code.filter(([file]) => /^server\/.+\/routes\.ts$/.test(file))
  const found = routes.filter(([, source]) =>
    /\bResponse\b|\.parse\(|\bresolve\(|\bapp\.(get|post|put|patch|delete|on)\(/.test(source),
  )
  expectNone(
    found.map(([file]) => file),
    'In routes.ts, add an address with addRoute and return the value to answer.',
  )
})

test('a test gets its database from prepareTestDatabase', () => {
  const found = code.filter(
    ([file, source]) =>
      isTest(file) && !isRuleFile(file) && /\bnew Pool\(|\bopenDatabase\(|CREATE DATABASE/.test(source),
  )
  expectNone(
    found.map(([file]) => file),
    'Use prepareTestDatabase of tests/helpers/test-database.ts.',
  )
})

test('an index.ts gives out only what another folder takes', () => {
  const found = code
    .filter(([file]) => /^server\/.+\/index\.ts$/.test(file))
    .flatMap(([file, source]) => {
      const folder = `${dirname(file)}/`
      const outside = code.filter(([other]) => !other.startsWith(folder))
      const names = [...source.matchAll(/export \{([^}]+)\}/g)].flatMap((match) =>
        match[1].split(',').map((name) => name.replace(/\btype\b/, '').trim()),
      )
      const isTaken = (name) =>
        outside.some(
          ([, other]) => importsOf(other).some((path) => path.includes(folder.split('/')[1])) && other.includes(name),
        )
      return names.filter((name) => name && !isTaken(name)).map((name) => `${file}: ${name}`)
    })
  expectNone(found, 'Export from index.ts when the first other folder needs it, not before.')
})
