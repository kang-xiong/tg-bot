import type { Middleware } from "../core/MiddlewareManager.js"

const cooldownMap = new Map<string, number>()

export const cooldown = (
  sec: number,
  commandId: string,
  whenError: (timeLeftInMs: number) => void,
): Middleware => {
  return async (ctx, next) => {
    const key = `${ctx.message?.from?.id}-${commandId}`

    const last = cooldownMap.get(key) || 0
    const now = Date.now()

    if (now - last < sec * 1000) {
      return whenError(sec * 1000 - (now - last))
    }

    cooldownMap.set(key, now)
    await next()
  }
}
