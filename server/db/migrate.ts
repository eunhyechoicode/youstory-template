// 빈 데이터베이스에 표를 만들고, 이미 있으면 아직 적용하지 않은 migration만 적용합니다.
import { join } from 'node:path'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import type * as schema from './schema.ts'

// 서버는 언제나 저장소의 맨 위에서 실행합니다.
const MIGRATIONS_FOLDER = join('server', 'db', 'migrations')

export const migrateDatabase = (database: NodePgDatabase<typeof schema>): Promise<void> =>
  migrate(database, { migrationsFolder: MIGRATIONS_FOLDER })
