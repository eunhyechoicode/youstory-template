// 서버가 시작할 때 한 번 하는 일. 하나라도 실패하면 이유를 말하고 멈춥니다.
import { migrateDatabase } from './db/migrate.ts'
import { getDatabase, getPool } from './db/pool.ts'
import { addFirstGenres } from './taxonomy/index.ts'

export async function start(): Promise<void> {
  await migrateDatabase(getPool())
  await addFirstGenres(getDatabase())
}
