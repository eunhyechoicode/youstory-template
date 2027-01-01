// 장르의 주소. 필요한 것을 받아 repository와 rules를 부르고, 대답할 값을 돌려줍니다. 규칙은 여기에 쓰지 않습니다.
import { LIST_GENRES } from '../../contract/genres.ts'
import { repository } from '../db/dependencies.ts'
import { addRoute, type App } from '../hono.ts'
import { GenreRepository } from './repository.ts'
import { toGenreTree } from './rules.ts'

export function addTaxonomyRoutes(app: App): void {
  addRoute(app, LIST_GENRES, { genres: repository(GenreRepository) }, async ({ genres }) => ({
    items: toGenreTree(await genres.findAll()),
    nextCursor: null,
  }))
}
