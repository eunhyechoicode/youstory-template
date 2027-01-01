// 테스트 파일마다 자기 데이터베이스를 새로 만들고 끝나면 지웁니다.
// 그래서 개발용 데이터를 건드리지 않고, 두 사람이 동시에 테스트해도 부딪히지 않습니다.
import { randomBytes } from 'node:crypto'
import { after, before } from 'node:test'
import { Pool } from 'pg'
import { getConfig } from '../../server/config.ts'
import { database as databaseDependency } from '../../server/db/dependencies.ts'
import { migrateDatabase } from '../../server/db/migrate.ts'
import { type Database, openDatabase } from '../../server/db/pool.ts'
import { overrides } from '../../server/depends.ts'

/**
 * 테스트 파일의 맨 위에서 한 번 부릅니다: const database = prepareTestDatabase()
 * 테스트 안에서는 database()로 받습니다. 주소도 이 데이터베이스를 받습니다.
 * 처음에 넣어 둘 것이 있으면 넣는 함수를 줍니다: prepareTestDatabase(addFirstGenres)
 */
export function prepareTestDatabase(fill?: (database: Database) => Promise<void>): () => Database {
  const { host, port, database: mainName, user, password } = getConfig().db
  const connect = (database: string) => new Pool({ host, port, database, user, password: password.reveal() })
  // 이름은 우리가 만든 글자뿐이라 SQL에 그대로 넣어도 안전합니다.
  const name = `youstory_test_${randomBytes(6).toString('hex')}`
  const main = connect(mainName)
  const pool = connect(name)
  const database = openDatabase(pool)

  before(async () => {
    await main.query(`CREATE DATABASE ${name}`)
    await migrateDatabase(pool)
    await fill?.(database)
    overrides.set(databaseDependency, () => database)
  })
  after(async () => {
    overrides.delete(databaseDependency)
    await pool.end()
    await main.query(`DROP DATABASE ${name}`)
    await main.end()
  })
  return () => database
}
