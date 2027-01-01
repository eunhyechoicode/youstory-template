// 장르의 주소. 요청을 받아 repository와 rules를 부르고 대답합니다. 규칙은 여기에 쓰지 않습니다.
import { createRoute } from '@hono/zod-openapi'
import { GenreListSchema } from '../../contract/genres.ts'
import { database } from '../db/database-dependency.ts'
import { type Dep, route } from '../depends.ts'
import { addRoute, type App } from '../hono.ts'
import { createGenreRepository, type GenreRepository } from './repository.ts'
import { toGenreTree } from './rules.ts'

export const genreRepository: Dep<GenreRepository> = async ({ get }) => createGenreRepository(await get(database))

const listGenres = route({ genres: genreRepository }, async ({ genres }) =>
  Response.json(GenreListSchema.parse({ items: toGenreTree(await genres.findAll()), nextCursor: null })),
)

const listGenresConfig = createRoute({
  method: 'get',
  path: '/api/v1/genres',
  summary: '장르 나무',
  responses: {
    200: {
      description: '큰 장르와 그 아래의 세부 장르',
      content: { 'application/json': { schema: GenreListSchema } },
    },
  },
})

export function addTaxonomyRoutes(app: App): void {
  addRoute(app, listGenresConfig, listGenres)
}
