import type { Context } from "../core/Context.js"
import uuid from "../utils/uuid.js"

interface CallbackQueryAction {
  allowedUsers: number[]
  expiresAt: number
  executed?: boolean
  handler: (ctx: Context) => any | Promise<any>
}

export class CallbackQueryService {
  static actions: Map<string, CallbackQueryAction> = new Map()

  constructor() {}

  static tryAction(id: string, ctx: Context): any {
    const action = this.actions.get(id)
    if (!action)
      return ctx.sender!.answerInlineCallbackQuery(
        ctx.callbackQuery!.id,
        "Упс, что за кнопка..",
        true,
      )
    if (action.expiresAt && action.expiresAt < Date.now())
      return ctx.sender!.answerInlineCallbackQuery(
        ctx.callbackQuery!.id,
        "Не успел, эх.",
        true,
      )
    if (action.allowedUsers && !action.allowedUsers.includes(ctx.author!.id))
      return ctx.sender!.answerInlineCallbackQuery(
        ctx.callbackQuery!.id,
        "Вроде не твоя кнопка, не?",
        true,
      )
    this.actions.delete(id)
    if (action.executed)
      return ctx.sender!.answerInlineCallbackQuery(
        ctx.callbackQuery!.id,
        "Капец ты быстрый!!",
        true,
      )
    action.executed = true
    action.handler(ctx)
    return true
  }

  /**
   *
   * @param {CallbackQueryAction} param0
   * @returns {string} returns keyboard data name
   */
  static createAction(
    {
      allowedUsers,
      handler,
    }: Omit<CallbackQueryAction, "executed" | "expiresAt">,
    timeoutSeconds: number,
  ): string {
    const id = uuid(8)
    this.actions.set(id, {
      allowedUsers,
      expiresAt: Date.now() + timeoutSeconds * 1000,
      handler,
      executed: false,
    })
    return "cb:" + id
  }

  static update() {
    const now = Date.now()
    for (const [id, action] of this.actions.entries()) {
      if (action.expiresAt && action.expiresAt < now) this.actions.delete(id)
    }
  }
}
