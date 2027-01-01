// 화면이 서버를 부르는 하나뿐인 곳. 다른 파일에는 fetch를 쓰지 않습니다.
// 방법, 주소, 대답의 모양은 contract/에 적힌 것을 그대로 씁니다: const genres = await call(LIST_GENRES)
import { ErrorSchema } from '@/contract/errors'
import { type Endpoint, fillPath } from '@/contract/http'
import { apiBaseUrl } from './config'

/** 서버를 부르고, 대답이 contract/의 모양인지 확인합니다. 서버가 거절하면 서버가 말한 이유를 던집니다. */
export async function call<Answer>(endpoint: Endpoint<Answer>, params?: Record<string, string>): Promise<Answer> {
  const path = fillPath(endpoint.path, params)
  const response = await fetch(`${apiBaseUrl()}${path}`, { method: endpoint.method, cache: 'no-store' })
  if (!response.ok) throw new Error(ErrorSchema.parse(await response.json()).error.message)
  return endpoint.answer.parse(await response.json())
}
