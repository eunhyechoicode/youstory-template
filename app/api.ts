// 화면이 서버를 부르는 하나뿐인 곳. 다른 파일에는 fetch를 쓰지 않습니다.
// 대답의 모양은 contract/에 있는 것으로 확인합니다. 서버가 다른 모양을 보내면 여기서 알 수 있습니다.
import type { z } from '@hono/zod-openapi'
import { type GenreList, GenreListSchema } from '@/contract/genres'
import { apiBaseUrl } from './config'

async function get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const response = await fetch(`${apiBaseUrl()}${path}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`${path}: ${response.status}`)
  return schema.parse(await response.json())
}

export const listGenres = (): Promise<GenreList> => get('/api/v1/genres', GenreListSchema)
