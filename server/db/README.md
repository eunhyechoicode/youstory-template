# db: 데이터베이스

| 파일 | 하는 일 |
|---|---|
| `models.py` | 표의 모양의 source of truth. SQLAlchemy로 적습니다 |
| `migrations/` | `make migration name=<이름>`이 `models.py`에서 만든 파일(Alembic). 손으로 쓰지 않고, merge된 것은 고치지 않습니다 |
| `engine.py` | PostgreSQL 연결 묶음. 하나만 있습니다(Singleton) |
| `session.py` | Session을 만드는 하나뿐인 곳. 주소는 `SessionDep`로 받고(요청 하나에 하나), 요청 밖에서는 `with open_session() as session`으로 엽니다 |
| `migrate.py` | 아직 적용하지 않은 migration을 적용합니다. 서버가 시작할 때와 테스트가 부릅니다 |
| `unit_of_work.py` | 여러 저장을 함께 하거나 함께 되돌립니다 |

## 규칙
- 표와 칸은 `snake_case`입니다. Python도 `snake_case`라서 그대로 읽습니다. 화면에 줄 때만 `camelCase`로 바꿉니다(`api_model.py`).
- 표마다 `id`(uuid, 데이터베이스가 만듦)와 `created_at`이 있습니다.
- 시각은 `timestamptz`이고 이름은 `..._at`입니다. 값은 데이터베이스의 `now()`가 아니라 `clock.py`에서 받습니다. 그래야 테스트가 시각을 바꿀 수 있습니다.
- 다른 표를 가리키는 칸은 `<무엇>_id`이고 foreign key를 겁니다.
- 틀리면 안 되는 것은 코드의 규칙만이 아니라 데이터베이스의 제약(unique, not null, check)으로도 막습니다.

**누가 쓰나**: `repository.py`만 데이터베이스를 읽고 씁니다. 규칙(`rules.py`)과 주소(`routes.py`)는 SQL을 모릅니다.

접속 정보는 설정 `DB_HOST` `DB_PORT` `DB_NAME` `DB_USER` `DB_PASSWORD`입니다. 테스트는 실행할 때마다 자기 데이터베이스를 새로 만들고 끝나면 지웁니다(`conftest.py`의 `session`, `client`). 테스트 하나가 끝나면 그 테스트가 쓴 것은 되돌립니다.
