# Unit of Work: 안의 일이 모두 저장되거나 모두 없던 일이 됩니다.
# 한 일과 그 활동 기록을 함께 저장할 때 씁니다: with unit_of_work(session): ...
from collections.abc import Iterator
from contextlib import contextmanager

from sqlalchemy.orm import Session


@contextmanager
def unit_of_work(session: Session) -> Iterator[None]:
    try:
        yield
    except BaseException:
        session.rollback()
        raise
    session.commit()
