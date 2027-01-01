// 표의 모양은 server/db/schema.ts가 source of truth입니다.
// `npm run db:generate`가 그것을 읽어 server/db/migrations/에 SQL 파일을 만듭니다.
import { defineConfig } from 'drizzle-kit'

export default defineConfig({ dialect: 'postgresql', schema: './server/db/schema.ts', out: './server/db/migrations' })
