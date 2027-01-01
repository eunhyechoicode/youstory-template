// 빈 데이터베이스에 표를 만들고, 이미 있으면 아직 적용하지 않은 migration만 적용합니다.
import { join } from 'node:path'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import type { Pool } from 'pg'

// 서버는 언제나 저장소의 맨 위에서 실행합니다.
const MIGRATIONS_FOLDER = join('server', 'db', 'migrations')

export const migrateDatabase = (pool: Pool): Promise<void> =>
  migrate(drizzle(pool), { migrationsFolder: MIGRATIONS_FOLDER })
