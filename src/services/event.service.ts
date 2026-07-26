export type NextFn = () => Promise<void> | void

type Handler<T extends any[]> = (...args: [...T, NextFn]) => any | Promise<any>

type Listener<T extends any[]> = Handler<T>[]

export class EventService<T extends { [k: string]: any[] }> {
  private _events: {
    [K in keyof T]?: Listener<T[K]>[]
  } = {}

  // =========================
  // REGISTER LISTENER PIPELINE
  // =========================
  on<K extends keyof T>(event: K, ...handlers: Handler<T[K]>[]) {
    if (!this._events[event]) {
      this._events[event] = []
    }

    this._events[event]!.push(handlers)
    return this
  }

  // =========================
  // EMIT EVENT
  // =========================
  async emit<K extends keyof T>(event: K, ...args: T[K]) {
    const listeners = this._events[event]

    if (!listeners || listeners.length === 0) {
      return this
    }

    // каждый listener = отдельный pipeline
    for (const pipeline of listeners) {
      let index = 0

      const next = async (): Promise<void> => {
        const fn = pipeline[index++]
        if (!fn) return
        await fn(...args, next)
      }

      try {
        await next()
      } catch (err) {
        // не ломаем остальные listeners
        continue
      }
    }

    return this
  }
}
