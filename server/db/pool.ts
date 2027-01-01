// PostgreSQL 연결 묶음. Singleton: 여러 개면 연결이 모자라게 됩니다.
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { getConfig } from '../config.ts'
import * as schema from './schema.ts'

/**
 * 데이터베이스. 코드의 어디서나 이 이름 하나로 받습니다.
 * 연결 묶음으로 연 것도, unitOfWork가 준 transaction도 이 모양이라서 repository는 둘을 가리지 않습니다.
 */
export type Database = Pick<
  NodePgDatabase<typeof schema>,
  'select' | 'insert' | 'update' | 'delete' | 'execute' | 'transaction'
>

// 개발 중에는 Next.js가 파일을 다시 읽습니다. 그래도 하나만 있도록 globalThis에 둡니다.
const kept = globalThis as { youstoryPool?: Pool }

export function getPool(): Pool {
  const { host, port, database, user, password } = getConfig().db
  return (kept.youstoryPool ??= new Pool({ host, port, database, user, password: password.reveal() }))
}

export const openDatabase = (pool: Pool): Database => drizzle(pool, { schema })

export const getDatabase = (): Database => openDatabase(getPool())
