# 빈 데이터베이스에 처음 장르를 넣습니다. 서버가 시작할 때 한 번 부릅니다.
from sqlalchemy.orm import Session

from server.db.unit_of_work import unit_of_work
from server.taxonomy.repository import GenreRepository
from server.taxonomy.rules import FIRST_GENRES


def add_first_genres(session: Session) -> None:
    repository = GenreRepository(session)
    # 반쯤 들어간 채로 남지 않도록 모두 함께 저장합니다.
    with unit_of_work(session):
        if not repository.is_empty():
            return
        for name, children in FIRST_GENRES.items():
            repository.add_top_with_children(name, children)
