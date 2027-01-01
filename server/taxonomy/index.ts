// taxonomy/가 다른 폴더에 내놓는 것. 다른 폴더는 이 파일만 가져옵니다.
export { addFirstGenres } from './first-genres.ts'
export { createGenreRepository, type GenreRepository } from './repository.ts'
export { addTaxonomyRoutes, genreRepository } from './routes.ts'
export { type GenreRow, toGenreTree } from './rules.ts'
