import { EXCEPT_OLD_CONTEXTS } from "../constants/telegram-events.js"
import type { Context } from "../core/Context.js"
import type { NextFn } from "../services/event.service.js"

export default (ctx: Context, next: NextFn): any | Promise<any> => {
  if (!ctx.message) return next()

  const age = Math.floor(Date.now() / 1000) - ctx.message.date
  if (age > EXCEPT_OLD_CONTEXTS) {
    return
  }

  return next()
}
