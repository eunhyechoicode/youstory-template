// 장르 목록의 요청과 대답의 모양. 서버는 이것으로 검사하고, 화면은 이것으로 타입을 받습니다.
import { z } from '@hono/zod-openapi'
import { API_V1, type Endpoint, Method } from './http.ts'

export const GenreSchema = z.object({ id: z.uuid(), name: z.string() }).openapi('Genre')

export const TopGenreSchema = GenreSchema.extend({ children: z.array(GenreSchema) }).openapi('TopGenre')

// 목록은 언제나 items와 nextCursor로 대답합니다. 장르는 한 번에 다 주므로 nextCursor는 언제나 null입니다.
export const GenreListSchema = z.object({ items: z.array(TopGenreSchema), nextCursor: z.null() }).openapi('GenreList')

export type Genre = z.infer<typeof GenreSchema>
export type TopGenre = z.infer<typeof TopGenreSchema>
export type GenreList = z.infer<typeof GenreListSchema>

export const LIST_GENRES: Endpoint<GenreList> = {
  method: Method.Get,
  path: `${API_V1}/genres`,
  summary: '큰 장르와 그 아래의 세부 장르',
  answer: GenreListSchema,
}
