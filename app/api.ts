// 화면이 서버를 부르는 하나뿐인 곳. 다른 파일에는 fetch를 쓰지 않습니다.
// 방법, 주소, 대답의 모양은 contract/에 적힌 것을 그대로 씁니다. 여기에 주소를 글자로 적지 않습니다.
import { LIST_GENRES } from '@/contract/genres'
import { type Endpoint, fillPath } from '@/contract/http'
import { apiBaseUrl } from './config'

/** 서버를 부르고, 대답이 contract/의 모양인지 확인합니다. 서버가 다른 모양을 보내면 여기서 알 수 있습니다. */
async function call<Answer>(endpoint: Endpoint<Answer>, params?: Record<string, string>): Promise<Answer> {
  const path = fillPath(endpoint.path, params)
  const response = await fetch(`${apiBaseUrl()}${path}`, { method: endpoint.method, cache: 'no-store' })
  if (!response.ok) throw new Error(`${endpoint.method} ${path}: ${response.status}`)
  return endpoint.answer.parse(await response.json())
}

export const listGenres = () => call(LIST_GENRES)
