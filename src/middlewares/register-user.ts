import type { Context } from "../core/Context.js"
import type { NextFn } from "../services/event.service.js"

export default async (ctx: Context, next: NextFn) => {
  if (ctx.author) {
    const user = await ctx.container.userService.createOrGetUser(ctx.author)
    if (user.banned) return
  }
  return next()
}
