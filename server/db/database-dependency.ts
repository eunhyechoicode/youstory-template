// 주소가 데이터베이스를 받는 dependency. 테스트는 overrides로 테스트용 데이터베이스를 넣습니다.
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { Dep } from '../depends.ts'
import { getDatabase } from './pool.ts'
import type * as schema from './schema.ts'

export const database: Dep<NodePgDatabase<typeof schema>> = () => getDatabase()
