// 장르의 규칙. 데이터베이스와 HTTP를 모릅니다.
import type { TopGenre } from '../../contract/genres.ts'

/** 저장된 장르 한 줄. 부모가 없으면 큰 장르입니다. */
export type GenreRow = { id: string; name: string; parentId: string | null }

/** 처음 만들어지는 장르. PRD의 표 그대로입니다. */
export const FIRST_GENRES: Record<string, string[]> = {
  코미디: ['시트콤', '패러디'],
  드라마: ['로맨스', '가족'],
  스릴러: ['미스터리', '공포'],
  'SF·판타지': ['시간여행', '우주'],
  액션: ['모험', '재난'],
}

const isTop = (genre: GenreRow): boolean => genre.parentId === null

/** 한 줄씩 저장된 장르를 두 단계의 나무로 묶습니다. 순서는 받은 그대로입니다. */
export function toGenreTree(rows: GenreRow[]): TopGenre[] {
  const childrenOf = (parent: GenreRow) =>
    rows.filter((row) => row.parentId === parent.id).map(({ id, name }) => ({ id, name }))
  return rows.filter(isTop).map((top) => ({ id: top.id, name: top.name, children: childrenOf(top) }))
}
