// 표의 모양의 source of truth. 고친 뒤에는 npm run db:generate로 다음 migration을 만듭니다.
// 이름: 표와 칸은 snake_case, 코드에서는 camelCase. 시각의 값은 데이터베이스가 아니라 clock.ts에서 옵니다.
import { type AnyPgColumn, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'

export const genres = pgTable(
  'genres',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    // 비어 있으면 큰 장르, 있으면 그 큰 장르의 세부 장르입니다.
    parentId: uuid('parent_id').references((): AnyPgColumn => genres.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  // 같은 부모 아래에 같은 이름을 둘 수 없습니다. 부모가 없는 큰 장르끼리도 같습니다.
  (table) => [unique('genres_parent_id_name_unique').on(table.parentId, table.name).nullsNotDistinct()],
)
