# PostgreSQL 연결 묶음. Singleton: 여러 개면 연결이 모자라게 됩니다.
from functools import cache

from sqlalchemy import URL, Engine, create_engine

from server.config import get_settings


def database_url(name: str) -> URL:
    """이 서버의 데이터베이스 하나의 주소. 테스트는 같은 서버에 다른 이름으로 만듭니다."""
    settings = get_settings()
    return URL.create(
        "postgresql+psycopg",
        username=settings.db_user,
        password=settings.db_password.get_secret_value(),
        host=settings.db_host,
        port=settings.db_port,
        database=name,
    )


@cache
def get_engine() -> Engine:
    return create_engine(database_url(get_settings().db_name))
