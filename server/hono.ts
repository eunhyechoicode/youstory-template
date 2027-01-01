// Hono와 우리 코드를 잇는 곳. 주소(route)는 Hono를 모르고 표준 Request와 Response만 압니다.
import type { OpenAPIHono, RouteConfig } from '@hono/zod-openapi'
import { type Endpoint, Method } from '../contract/http.ts'

/** middleware가 요청마다 넣어 두는 값. */
export type AppEnv = { Variables: { requestId: string } }
export type App = OpenAPIHono<AppEnv>

type RouteHandler = (request: Request, params?: Record<string, string>) => Promise<Response>

// OpenAPI 문서는 방법을 소문자로 적습니다.
const OPENAPI_METHOD: Record<Method, RouteConfig['method']> = {
  [Method.Get]: 'get',
  [Method.Post]: 'post',
  [Method.Put]: 'put',
  [Method.Patch]: 'patch',
  [Method.Delete]: 'delete',
}

/**
 * 주소 하나를 더합니다. endpoint는 contract/에 적은 것이고, handler는 depends.ts의 route로 만든 것입니다.
 * 같은 endpoint가 openapi.json에도 적힙니다. OpenAPI는 /series/{id}로, Hono는 /series/:id로 적으므로 여기서 바꿉니다.
 */
export function addRoute<Answer>(app: App, endpoint: Endpoint<Answer>, handler: RouteHandler): void {
  const { method, path, summary, status = 200, answer } = endpoint
  app.openAPIRegistry.registerPath({
    method: OPENAPI_METHOD[method],
    path,
    summary,
    responses: { [status]: { description: summary, content: { 'application/json': { schema: answer } } } },
  })
  app.on(method, path.replaceAll(/\{(\w+)\}/g, ':$1'), (context) => handler(context.req.raw, context.req.param()))
}
