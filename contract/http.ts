// 주소 하나를 적는 모양. 방법, 주소, 대답의 모양을 한 번만 적고 서버와 화면이 함께 씁니다.
// 그래서 서버의 주소와 화면이 부르는 주소가 오타로 달라질 수 없습니다.
import type { z } from '@hono/zod-openapi'

export enum Method {
  Get = 'GET',
  Post = 'POST',
  Put = 'PUT',
  Patch = 'PATCH',
  Delete = 'DELETE',
}

/** 모든 API 주소의 앞부분. 버전이 바뀌면 여기만 바꿉니다. */
export const API_V1 = '/api/v1'

export type Endpoint<Answer> = {
  method: Method
  /** 바뀌는 부분은 {id}처럼 적습니다: `${API_V1}/series/{id}` */
  path: string
  /** openapi.json에 적히는 한 줄 설명. */
  summary: string
  /** 성공했을 때의 상태 번호. 적지 않으면 200입니다. */
  status?: number
  answer: z.ZodType<Answer>
}

/** 주소의 {id} 같은 자리에 값을 넣습니다: fillPath('/series/{id}', { id: '7' }) → '/series/7' */
export function fillPath(path: string, params: Record<string, string> = {}): string {
  return path.replaceAll(/\{(\w+)\}/g, (_whole, name: string) => {
    const value = params[name]
    if (value === undefined) throw new Error(`주소 ${path}의 ${name}에 넣을 값이 없습니다.`)
    return encodeURIComponent(value)
  })
}
