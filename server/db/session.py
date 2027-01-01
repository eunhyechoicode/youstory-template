# 요청 하나가 쓰는 데이터베이스 창구(Session). 주소와 repository는 SessionDep로 받습니다.
from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from server.db.engine import get_engine


def get_session() -> Iterator[Session]:
    """요청이 끝나면 닫습니다. 저장은 unit_of_work가 합니다. 테스트는 이 함수를 테스트용 Session으로 바꿉니다."""
    with Session(get_engine()) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
