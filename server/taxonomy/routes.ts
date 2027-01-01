// 장르의 주소. 요청을 받아 repository와 rules를 부르고 대답합니다. 규칙은 여기에 쓰지 않습니다.
import { GenreListSchema, LIST_GENRES } from '../../contract/genres.ts'
import { database } from '../db/database-dependency.ts'
import { type Dep, route } from '../depends.ts'
import { addRoute, type App } from '../hono.ts'
import { GenreRepository } from './repository.ts'
import { toGenreTree } from './rules.ts'

export const genreRepository: Dep<GenreRepository> = async ({ get }) => new GenreRepository(await get(database))

const listGenres = route({ genres: genreRepository }, async ({ genres }) =>
  Response.json(GenreListSchema.parse({ items: toGenreTree(await genres.findAll()), nextCursor: null })),
)

export function addTaxonomyRoutes(app: App): void {
  addRoute(app, LIST_GENRES, listGenres)
}
