// 장르를 데이터베이스에서 읽고 씁니다. taxonomy/에서 Drizzle을 쓰는 곳은 여기뿐입니다.
import { asc, count } from 'drizzle-orm'
import { now } from '../clock.ts'
import type { Database } from '../db/pool.ts'
import { genres } from '../db/schema.ts'
import type { GenreRow } from './rules.ts'

export type GenreRepository = ReturnType<typeof createGenreRepository>

export function createGenreRepository(database: Database) {
  return {
    /** 이름의 순서대로 모두 돌려줍니다. 언제 불러도 순서가 같습니다. */
    findAll: (): Promise<GenreRow[]> =>
      database
        .select({ id: genres.id, name: genres.name, parentId: genres.parentId })
        .from(genres)
        .orderBy(asc(genres.name)),

    async isEmpty(): Promise<boolean> {
      const [found] = await database.select({ total: count() }).from(genres)
      return found?.total === 0
    },

    /** 큰 장르 하나와 그 아래의 세부 장르를 더합니다. */
    async addTopWithChildren(name: string, children: string[]): Promise<void> {
      const createdAt = now()
      const [top] = await database.insert(genres).values({ name, createdAt }).returning({ id: genres.id })
      if (!top) return
      await database.insert(genres).values(children.map((child) => ({ name: child, parentId: top.id, createdAt })))
    },
  }
}
