// 빈 데이터베이스에 처음 장르를 넣습니다. 서버가 시작할 때 한 번 부릅니다.
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type * as schema from '../db/schema.ts'
import { unitOfWork } from '../db/unit-of-work.ts'
import { createGenreRepository } from './repository.ts'
import { FIRST_GENRES } from './rules.ts'

export async function addFirstGenres(database: NodePgDatabase<typeof schema>): Promise<void> {
  // 반쯤 들어간 채로 남지 않도록 모두 함께 저장합니다.
  await unitOfWork(database, async (transaction) => {
    const repository = createGenreRepository(transaction)
    if (!(await repository.isEmpty())) return
    for (const [name, children] of Object.entries(FIRST_GENRES)) await repository.addTopWithChildren(name, children)
  })
}
