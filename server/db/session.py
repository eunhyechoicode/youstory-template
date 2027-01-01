# 데이터베이스 창구(Session)를 만드는 하나뿐인 곳. 주소와 repository는 SessionDep로 받습니다.
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from server.db.engine import get_engine


@contextmanager
def open_session() -> Iterator[Session]:
    """요청 밖에서 쓸 때: with open_session() as session. 끝나면 닫습니다. 저장은 unit_of_work가 합니다."""
    with Session(get_engine()) as session:
        yield session


def get_session() -> Iterator[Session]:
    """요청 하나가 쓰는 Session. 테스트는 이 함수를 테스트용 Session으로 바꿉니다."""
    with open_session() as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
