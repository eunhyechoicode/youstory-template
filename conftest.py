# 테스트가 함께 쓰는 준비물(pytest의 fixture). 테스트 함수가 이름을 적으면 pytest가 넣어 줍니다.
from collections.abc import Iterator
from secrets import token_hex

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine, create_engine, text
from sqlalchemy.orm import Session

from server.app import app
from server.config import get_settings
from server.db.engine import database_url
from server.db.migrate import migrate_database
from server.db.session import get_session


@pytest.fixture(scope="session")
def test_engine() -> Iterator[Engine]:
    """테스트를 돌릴 때마다 자기 데이터베이스를 새로 만들고 끝나면 지웁니다.

    그래서 개발용 데이터를 건드리지 않고, 두 사람이 동시에 테스트해도 부딪히지 않습니다.
    """
    # 이름은 우리가 만든 글자뿐이라 SQL에 그대로 넣어도 안전합니다.
    name = f"youstory_test_{token_hex(6)}"
    main = create_engine(database_url(get_settings().db_name), isolation_level="AUTOCOMMIT")
    with main.connect() as connection:
        connection.execute(text(f"CREATE DATABASE {name}"))
    engine = create_engine(database_url(name))
    migrate_database(engine)
    yield engine
    engine.dispose()
    with main.connect() as connection:
        connection.execute(text(f"DROP DATABASE {name}"))
    main.dispose()


@pytest.fixture
def session(test_engine: Engine) -> Iterator[Session]:
    """테스트 하나가 쓰는 Session. 테스트가 끝나면 저장한 것까지 모두 되돌려서, 다음 테스트는 빈 표에서 시작합니다."""
    with test_engine.connect() as connection:
        transaction = connection.begin()
        with Session(connection, join_transaction_mode="create_savepoint") as session:
            yield session
        transaction.rollback()


@pytest.fixture
def client(session: Session) -> Iterator[TestClient]:
    """주소를 부르는 손님. 주소도 같은 테스트용 Session을 받습니다."""
    app.dependency_overrides[get_session] = lambda: session
    yield TestClient(app)
    app.dependency_overrides.clear()
