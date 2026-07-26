import { AVATAR_MAX_SIZE } from "../constants/creators.js"
import type { Context } from "../core/Context.js"

export function photoFilter(ctx: Context): boolean {
  try {
    if (!ctx.photo) return false
    if (ctx.photo.file_size! > AVATAR_MAX_SIZE) {
      throw new Error("Картинка слишком большая")
    }
    return true
  } catch (e: any) {
    ctx.sender.sendMessage(`{e:cross} ${e?.message}`)
    return false
  }
}
