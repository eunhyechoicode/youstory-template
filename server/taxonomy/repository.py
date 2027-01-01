# 장르를 데이터베이스에서 읽고 씁니다. taxonomy/에서 SQLAlchemy로 묻는 곳은 여기뿐입니다.
from collections.abc import Sequence

from sqlalchemy import func, select

from server.clock import clock
from server.db.models import Genre
from server.db.session import SessionDep


class GenreRepository:
    """장르의 저장소. 받은 Session으로 만듭니다: GenreRepository(session)

    주소에서는 FastAPI가 만들어 줍니다: genres: Annotated[GenreRepository, Depends()]
    """

    def __init__(self, session: SessionDep) -> None:
        self._session = session

    def find_all(self) -> Sequence[Genre]:
        """이름의 순서대로 모두 돌려줍니다.

        글자의 순서는 데이터베이스의 설정마다 다르므로, 어디서나 같은 순서(글자 번호의 순서)를 씁니다.
        """
        return self._session.scalars(select(Genre).order_by(Genre.name.collate("C"))).all()

    def is_empty(self) -> bool:
        return self._session.scalar(select(func.count()).select_from(Genre)) == 0

    def add_top_with_children(self, name: str, children: list[str]) -> None:
        """큰 장르 하나와 그 아래의 세부 장르를 더합니다."""
        created_at = clock.now()
        top = Genre(name=name, created_at=created_at)
        self._session.add(top)
        self._session.flush()  # 데이터베이스가 만든 id를 받아 옵니다.
        self._session.add_all(Genre(name=child, parent_id=top.id, created_at=created_at) for child in children)
