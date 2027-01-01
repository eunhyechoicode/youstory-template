# 서버가 시작할 때 한 번 하는 일. 하나라도 실패하면 이유를 말하고 멈춥니다.
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy.orm import Session

from server.db.engine import get_engine
from server.db.migrate import migrate_database
from server.taxonomy import add_first_genres


@asynccontextmanager
async def start(_app: FastAPI) -> AsyncIterator[None]:
    engine = get_engine()
    migrate_database(engine)
    with Session(engine) as session:
        add_first_genres(session)
    yield
