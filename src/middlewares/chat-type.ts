import type { Middleware } from "../core/MiddlewareManager.js"
import type { ChatType } from "../core/Router.js"

export const chatType = (
  commandChatTypes: ChatType[],
  whenError: () => void,
): Middleware => {
  return async (ctx, next) => {
    if (!ctx.chat?.type || !commandChatTypes.includes(ctx.chat.type)) {
      return whenError()
    }

    await next()
  }
}
