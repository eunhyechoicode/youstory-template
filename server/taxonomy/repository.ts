// 장르를 데이터베이스에서 읽고 씁니다. taxonomy/에서 Drizzle을 쓰는 곳은 여기뿐입니다.
import { asc, count, sql } from 'drizzle-orm'
import { now } from '../clock.ts'
import type { Database } from '../db/pool.ts'
import { genres } from '../db/schema.ts'
import type { GenreRow } from './rules.ts'

export type GenreRepository = ReturnType<typeof createGenreRepository>

export function createGenreRepository(database: Database) {
  return {
    /**
     * 이름의 순서대로 모두 돌려줍니다.
     * 글자의 순서는 데이터베이스의 설정마다 다르므로, 어디서나 같은 순서(글자 번호의 순서)를 씁니다.
     */
    findAll: (): Promise<GenreRow[]> =>
      database
        .select({ id: genres.id, name: genres.name, parentId: genres.parentId })
        .from(genres)
        .orderBy(asc(sql`${genres.name} collate "C"`)),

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
