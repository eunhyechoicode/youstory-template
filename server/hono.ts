// 주소 하나를 더하는 곳. FastAPI의 @app.get(...)과 Depends가 하는 일을 합니다.
import type { OpenAPIHono, RouteConfig } from '@hono/zod-openapi'
import { type Endpoint, Method } from '../contract/http.ts'
import { type Context, type Dep, route, type Values } from './depends.ts'

/** middleware가 요청마다 넣어 두는 값. */
export type AppEnv = { Variables: { requestId: string } }
export type App = OpenAPIHono<AppEnv>

const NO_CONTENT = 204

// OpenAPI 문서는 방법을 소문자로 적습니다.
const OPENAPI_METHOD: Record<Method, RouteConfig['method']> = {
  [Method.Get]: 'get',
  [Method.Post]: 'post',
  [Method.Put]: 'put',
  [Method.Patch]: 'patch',
  [Method.Delete]: 'delete',
}

/**
 * 주소 하나를 더합니다.
 * - endpoint: contract/에 적은 방법, 주소, 대답의 모양. openapi.json에도 그대로 적힙니다.
 * - dependencies: 이 주소가 필요한 것. 준비해서 answer에 넣어 줍니다.
 * - answer: 대답할 값을 돌려줍니다. 모양이 endpoint와 다르면 오류가 납니다.
 */
export function addRoute<Answer, D extends Record<string, Dep<unknown>>>(
  app: App,
  endpoint: Endpoint<Answer>,
  dependencies: D,
  answer: (values: Values<D>, context: Context) => Promise<Answer>,
): void {
  const { method, path, summary, status = 200 } = endpoint
  app.openAPIRegistry.registerPath({
    method: OPENAPI_METHOD[method],
    path,
    summary,
    responses: { [status]: { description: summary, content: { 'application/json': { schema: endpoint.answer } } } },
  })
  const handle = route(dependencies, async (values, context) => {
    const value = endpoint.answer.parse(await answer(values, context))
    return status === NO_CONTENT ? new Response(null, { status }) : Response.json(value, { status })
  })
  // OpenAPI는 /series/{id}로, Hono는 /series/:id로 적습니다.
  app.on(method, path.replaceAll(/\{(\w+)\}/g, ':$1'), (context) => handle(context.req.raw, context.req.param()))
}
