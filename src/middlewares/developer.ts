import type { Middleware } from "../core/MiddlewareManager.js"

export const developer = (devId: number, whenError: () => void): Middleware => {
  return async (ctx, next) => {
    if (devId && ctx.author?.id !== devId) {
      return whenError()
    }

    await next()
  }
}
