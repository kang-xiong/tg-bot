import type { Context } from "./Context.js"

export type Middleware = (
  ctx: Context,
  next: () => Promise<void>,
) => Promise<any>

export class MiddlewareManager {
  middlewares: Middleware[] = []

  use(mw: Middleware) {
    this.middlewares.push(mw)
  }

  async run(ctx: Context, final: Function) {
    let index = -1

    const next = async () => {
      index++
      if (index < this.middlewares.length) {
        await this.middlewares[index]?.(ctx, next)
      } else {
        await final()
      }
    }

    await next()
  }
}
