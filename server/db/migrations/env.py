# Alembic이 migration을 만들거나 적용할 때 읽는 파일. 표의 모양은 models.py에서 가져옵니다.
from alembic import context
from sqlalchemy import Connection

from server.db.engine import get_engine
from server.db.models import Base


def run(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()


# migrate_database가 준 연결이 있으면 그것을, 없으면(make migration) 개발용 데이터베이스를 씁니다.
given: Connection | None = context.config.attributes.get("connection")
if given is not None:
    run(given)
else:
    with get_engine().connect() as connection:
        run(connection)
