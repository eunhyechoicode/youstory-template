// Unit of Work: 안의 일이 모두 저장되거나 모두 없던 일이 됩니다.
// 한 일과 그 활동 기록을 함께 저장할 때 씁니다. 규칙 안에서 부릅니다.
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { Database } from './pool.ts'
import type * as schema from './schema.ts'

export function unitOfWork<T>(
  database: NodePgDatabase<typeof schema>,
  work: (transaction: Database) => Promise<T>,
): Promise<T> {
  return database.transaction(work)
}
