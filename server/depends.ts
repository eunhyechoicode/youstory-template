// FastAPI의 Depends와 같은 일을 합니다. 주소가 필요한 것을 적으면 준비해서 넣어 줍니다.
// 같은 dependency는 요청마다 한 번만 실행하고, 테스트는 overrides로 가짜를 넣습니다.
// dependency 안에서 다른 dependency가 필요하면 get(dep)으로 받습니다. 이름이 use가 아닌 것은 React의 hook 검사와 겹치지 않게 하려는 것입니다.

export type Context = { request: Request; params: Record<string, string>; get: <T>(dep: Dep<T>) => Promise<T> }
export type Dep<T> = (context: Context) => T | Promise<T>
export type Values<D> = { [K in keyof D]: D[K] extends Dep<infer T> ? T : never }

export const overrides = new Map<Dep<unknown>, Dep<unknown>>()

/** 요청 하나가 필요한 것을 모두 준비합니다. 주소는 이것을 직접 부르지 않고 hono.ts의 addRoute를 씁니다. */
export async function resolve<D extends Record<string, Dep<unknown>>>(
  dependencies: D,
  request: Request,
  params: Record<string, string> = {},
): Promise<{ values: Values<D>; context: Context }> {
  const started = new Map<Dep<unknown>, Promise<unknown>>()
  const context: Context = {
    request,
    params,
    get<T>(dep: Dep<T>): Promise<T> {
      const running = started.get(dep) ?? Promise.resolve().then(() => (overrides.get(dep) ?? dep)(context))
      started.set(dep, running)
      return running as Promise<T>
    },
  }
  const values: Record<string, unknown> = {}
  for (const [name, dep] of Object.entries(dependencies)) values[name] = await context.get(dep)
  return { values: values as Values<D>, context }
}
