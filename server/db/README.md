# db: 데이터베이스

| 파일 | 하는 일 |
|---|---|
| `schema.ts` | 표의 모양의 source of truth. Drizzle로 적습니다 |
| `migrations/` | `npm run db:generate`가 `schema.ts`에서 만든 SQL 파일. 손으로 쓰지 않고, merge된 것은 고치지 않습니다 |
| `pool.ts` | PostgreSQL 연결 묶음. 하나만 있습니다(Singleton). 데이터베이스의 타입 `Database`도 여기에 한 번만 있습니다 |
| `migrate.ts` | 아직 적용하지 않은 migration을 적용합니다. 서버가 시작할 때와 테스트가 부릅니다 |
| `dependencies.ts` | 주소가 저장소를 받는 법: `repository(GenreRepository)`. 테스트는 `database`만 테스트용으로 바꿉니다 |
| `unit-of-work.ts` | 여러 저장을 함께 하거나 함께 되돌립니다 |

**이름**
- 표와 칸은 `snake_case`입니다. 코드에서는 `schema.ts`를 거쳐 `camelCase`로 읽습니다.
- 모든 표에 `id`(uuid)와 `created_at`이 있습니다. 다른 표를 가리키는 칸은 `<대상>_id`이고 foreign key를 겁니다.
- 시각은 `timestamptz`이고 이름은 `..._at`입니다. 값은 데이터베이스의 `now()`가 아니라 `clock.ts`에서 받습니다. 그래야 테스트가 시각을 바꿀 수 있습니다.

**데이터베이스가 지키는 것**: 틀리면 안 되는 것은 코드의 규칙뿐 아니라 제약(unique, not null, check)으로도 막습니다. 활동 기록은 고치거나 지우지 못하게 데이터베이스가 막습니다.

**누가 쓰나**: `repository.ts`만 데이터베이스를 읽고 씁니다. 규칙(`rules.ts`)과 주소(`routes.ts`)는 Drizzle을 가져오지 않습니다.

접속 정보는 설정 `DB_HOST` `DB_PORT` `DB_NAME` `DB_USER` `DB_PASSWORD`입니다. 테스트는 실행할 때마다 자기 데이터베이스를 새로 만들고 끝나면 지웁니다. 테스트 파일의 맨 위에 `const database = prepareTestDatabase()` 한 줄만 적습니다.
