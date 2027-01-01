// FastAPI의 Depends와 같은 일을 합니다. 주소가 필요한 것을 적으면 준비해서 넣어 줍니다.
// 같은 dependency는 요청마다 한 번만 실행하고, 테스트는 overrides로 가짜를 넣습니다.

export type Context = { request: Request; params: Record<string, string>; use: <T>(dep: Dep<T>) => Promise<T> }
export type Dep<T> = (ctx: Context) => T | Promise<T>
type Values<D> = { [K in keyof D]: D[K] extends Dep<infer T> ? T : never }

export const overrides = new Map<Dep<unknown>, Dep<unknown>>()

export function route<D extends Record<string, Dep<unknown>>>(deps: D, handler: (values: Values<D>, ctx: Context) => Promise<Response>) {
  return async (request: Request, params: Record<string, string> = {}): Promise<Response> => {
    const cache = new Map<Dep<unknown>, Promise<unknown>>()
    const ctx: Context = {
      request, params,
      use<T>(dep: Dep<T>): Promise<T> {
        if (!cache.has(dep)) cache.set(dep, Promise.resolve().then(() => (overrides.get(dep) ?? dep)(ctx)))
        return cache.get(dep) as Promise<T>
      },
    }
    const values: Record<string, unknown> = {}
    for (const name in deps) values[name] = await ctx.use(deps[name]!)
    return handler(values as Values<D>, ctx)
  }
}
