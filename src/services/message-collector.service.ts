import type { Context } from "../core/Context.js"

export class MessageCollectorService {
  static collectors: Map<`${number}-${number}`, MessageCollectorService> =
    new Map()

  ctx: Context
  private allowedUserIds: number[] = []
  private _timeout: number = 0
  private _aliveUntil: number = 0
  private _filters: Array<(ctx: Context) => boolean> = []
  private _listeners: Array<(ctx: Context) => any | Promise<any>> = []
  private _onEnd: ((timedOut: boolean) => any) | undefined

  constructor(fromContext: Context) {
    this.ctx = fromContext
    this.allowedUserIds.push(fromContext.author!.id)
    this.filter((ctx) => ctx.chat?.id === this.ctx.chat?.id)
  }

  get id(): `${number}-${number}` {
    return `${this.ctx.author!.id}-${this.ctx.chat?.id ?? 0}`
  }

  allowOtherUsers(...userIds: number[]) {
    this.allowedUserIds = userIds
    return this
  }

  onEnd(callback: (timedOut: boolean) => any) {
    this._onEnd = callback
    return this
  }

  timeout(time: number) {
    this._timeout = time
    return this
  }

  filter(...filters: Array<(ctx: Context) => boolean>) {
    this._filters.push(...filters)
    return this
  }

  on(...listeners: Array<(ctx: Context) => any | Promise<any>>) {
    this._listeners.push(...listeners)
    return this
  }

  emit(ctx: Context) {
    if (!ctx.author) return
    if (Date.now() > this._aliveUntil) return
    if (!this.allowedUserIds.includes(ctx.author!.id)) return
    if (
      ["/cancel", "отмена"].includes(ctx.message?.text?.toLowerCase() || "") ||
      ctx.callbackQuery?.data === "cancel"
    )
      return this.destroy()
    if (this._filters.some((filter) => !filter(ctx))) return
    for (const listener of this._listeners) {
      listener(ctx)
    }
  }

  collect() {
    this._aliveUntil = Date.now() + this._timeout
    MessageCollectorService.collectors.set(this.id, this)
    return this
  }

  resetTimer() {
    this._aliveUntil = Date.now() + this._timeout
    return this
  }

  stop() {
    this._aliveUntil = 0
    if (this._onEnd) this._onEnd(false)
    MessageCollectorService.collectors.delete(this.id)
    return this
  }

  destroy() {
    this._aliveUntil = 0
    MessageCollectorService.collectors.delete(this.id)
    if (this._onEnd) this._onEnd(true)
    return this
  }

  static takeContext(ctx: Context): void {
    this.collectors.forEach((collector) => collector.emit(ctx))
  }

  static update() {
    this.collectors.forEach((collector) => {
      if (Date.now() > collector._aliveUntil) {
        collector.destroy()
      }
    })
  }

  static async awaitable<ARGS extends string, Returned extends any>(data: {
    ctx: Context<ARGS>
    timeout: number
    filter?: (ctx: Context) => boolean
    on: (ctx: Context) => Returned | Promise<Returned>
    onEnd?: (timedOut: boolean) => any
  }): Promise<Returned> {
    return new Promise((res, rej) => {
      const collector = new MessageCollectorService(data.ctx)
      collector.timeout(data.timeout)
      data.filter && collector.filter(data.filter)
      collector.on(async (ctx) => {
        res(await data.on(ctx))
        collector.stop()
      })
      collector.onEnd((timedOut) => {
        data.onEnd?.(timedOut)
        timedOut && rej()
      })
      collector.collect()
    })
  }
}
