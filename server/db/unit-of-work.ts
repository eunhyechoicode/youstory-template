// Unit of Work: 안의 일이 모두 저장되거나 모두 없던 일이 됩니다.
// 한 일과 그 활동 기록을 함께 저장할 때 씁니다. 규칙 안에서 부릅니다.
import type { Database } from './pool.ts'

export function unitOfWork<T>(database: Database, work: (transaction: Database) => Promise<T>): Promise<T> {
  return database.transaction(work)
}
