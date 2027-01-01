# 장르의 규칙. 데이터베이스의 창구(Session)와 HTTP를 모릅니다.
from collections.abc import Sequence

from server.db.models import Genre
from server.taxonomy.schemas import GenrePublic, TopGenrePublic

# 처음 만들어지는 장르. PRD의 표 그대로입니다.
FIRST_GENRES: dict[str, list[str]] = {
    "코미디": ["시트콤", "패러디"],
    "드라마": ["로맨스", "가족"],
    "스릴러": ["미스터리", "공포"],
    "SF·판타지": ["시간여행", "우주"],
    "액션": ["모험", "재난"],
}


def is_top(genre: Genre) -> bool:
    return genre.parent_id is None


def to_genre_tree(genres: Sequence[Genre]) -> list[TopGenrePublic]:
    """한 줄씩 저장된 장르를 두 단계의 나무로 묶습니다. 순서는 받은 그대로입니다."""

    def children_of(top: Genre) -> list[GenrePublic]:
        return [GenrePublic(id=genre.id, name=genre.name) for genre in genres if genre.parent_id == top.id]

    return [TopGenrePublic(id=top.id, name=top.name, children=children_of(top)) for top in genres if is_top(top)]
