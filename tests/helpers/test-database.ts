// 테스트마다 자기 데이터베이스를 새로 만들고 끝나면 지웁니다.
// 그래서 개발용 데이터를 건드리지 않고, 두 사람이 동시에 테스트해도 부딪히지 않습니다.
import { randomBytes } from 'node:crypto'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { getConfig } from '../../server/config.ts'
import { migrateDatabase } from '../../server/db/migrate.ts'
import { openDatabase } from '../../server/db/pool.ts'
import type * as schema from '../../server/db/schema.ts'

export type TestDatabase = { database: NodePgDatabase<typeof schema>; drop: () => Promise<void> }

export async function createTestDatabase(): Promise<TestDatabase> {
  const { host, port, database: mainName, user, password } = getConfig().db
  const connect = (database: string) => new Pool({ host, port, database, user, password: password.reveal() })
  // 이름은 우리가 만든 글자뿐이라 SQL에 그대로 넣어도 안전합니다.
  const name = `youstory_test_${randomBytes(6).toString('hex')}`
  const main = connect(mainName)
  await main.query(`CREATE DATABASE ${name}`)
  const pool = connect(name)
  const database = openDatabase(pool)
  await migrateDatabase(database)
  return {
    database,
    async drop() {
      await pool.end()
      await main.query(`DROP DATABASE ${name}`)
      await main.end()
    },
  }
}
