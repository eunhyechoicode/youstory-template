// Hono와 우리 코드를 잇는 곳. 주소(route)는 Hono를 모르고 표준 Request와 Response만 압니다.
import type { OpenAPIHono, RouteConfig } from '@hono/zod-openapi'

/** middleware가 요청마다 넣어 두는 값. */
export type AppEnv = { Variables: { requestId: string } }
export type App = OpenAPIHono<AppEnv>

type RouteHandler = (request: Request, params?: Record<string, string>) => Promise<Response>

/**
 * 주소 하나를 더합니다. config는 openapi.json에 적히고, handler는 depends.ts의 route로 만든 것입니다.
 * OpenAPI는 /series/{id}로, Hono는 /series/:id로 적으므로 여기서 바꿉니다.
 */
export function addRoute(app: App, config: RouteConfig, handler: RouteHandler): void {
  app.openAPIRegistry.registerPath(config)
  const path = config.path.replaceAll(/\{(\w+)\}/g, ':$1')
  app.on(config.method.toUpperCase(), path, (context) => handler(context.req.raw, context.req.param()))
}
