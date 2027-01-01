// 주소가 데이터베이스와 저장소를 받는 dependency.
// 테스트는 overrides로 database만 테스트용으로 바꾸면 됩니다. 저장소는 그 데이터베이스로 만들어집니다.
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { Dep } from '../depends.ts'
import { type Database, getDatabase } from './pool.ts'
import type * as schema from './schema.ts'

export const database: Dep<NodePgDatabase<typeof schema>> = () => getDatabase()

type RepositoryClass<Repository> = new (database: Database) => Repository

// 같은 class에는 언제나 같은 dependency를 줍니다. 그래야 한 요청에서 한 번만 만들어집니다.
const made = new Map<RepositoryClass<unknown>, Dep<unknown>>()

/** 주소가 저장소를 받는 법: { genres: repository(GenreRepository) } */
export function repository<Repository>(Class: RepositoryClass<Repository>): Dep<Repository> {
  const dependency = made.get(Class) ?? (async ({ get }) => new Class(await get(database)))
  made.set(Class, dependency)
  return dependency as Dep<Repository>
}
