# 장르의 주소. 필요한 것을 받아 repository와 rules를 부르고, 대답할 값을 돌려줍니다. 규칙은 여기에 쓰지 않습니다.
from typing import Annotated

from fastapi import APIRouter, Depends

from server.api_model import Page
from server.taxonomy.repository import GenreRepository
from server.taxonomy.rules import to_genre_tree
from server.taxonomy.schemas import TopGenrePublic

router = APIRouter(prefix="/genres", tags=["taxonomy"])


@router.get("", summary="큰 장르와 그 아래의 세부 장르")
def list_genres(genres: Annotated[GenreRepository, Depends()]) -> Page[TopGenrePublic]:
    # 장르는 한 번에 다 주므로 다음 쪽이 없습니다.
    return Page(items=to_genre_tree(genres.find_all()), next_cursor=None)
