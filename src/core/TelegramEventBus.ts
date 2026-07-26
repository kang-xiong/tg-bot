import type { Context } from "./Context.js"

type EventType =
  | "message"
  | "command"
  | "callback"
  | "inline"
  | "reaction"
  | "sticker"

type Listener = (ctx: Context) => Promise<any> | any

export class TelegramEventBus {
  private _notOldUpdatesTime = 5000
  private listeners: Map<string, Listener[]> = new Map()

  on(event: EventType, handler: Listener) {
    if (!this.listeners.has(event)) this.listeners.set(event, [])
    this.listeners.get(event)!.push(handler)
  }

  async emit(event: EventType, ctx: Context) {
    if (
      ctx.message &&
      this._notOldUpdatesTime < Date.now() / 1000 - ctx.message.date
    )
      return

    const handlers = this.listeners.get(event) || []

    for (const handler of handlers) {
      await handler(ctx)
    }
  }
}
