# 빈 데이터베이스에 표를 만들고, 이미 있으면 아직 적용하지 않은 migration만 적용합니다.
from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import Engine

# 서버는 언제나 저장소의 맨 위에서 실행합니다. migration의 자리는 pyproject.toml의 [tool.alembic]에 있습니다.
ALEMBIC_SETTINGS = Path("pyproject.toml")


def migrate_database(engine: Engine) -> None:
    config = Config(toml_file=ALEMBIC_SETTINGS)
    with engine.begin() as connection:
        # env.py가 이 연결을 씁니다. 그래서 테스트용 데이터베이스에도 같은 코드로 적용합니다.
        config.attributes["connection"] = connection
        command.upgrade(config, "head")
