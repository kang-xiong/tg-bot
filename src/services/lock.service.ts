export type LockFn<T> = () => Promise<T> | T

export class LockService {
  private locks = new Map<string, Promise<void>>()

  async acquire<T>(key: string, fn: LockFn<T>): Promise<T> {
    // Предыдущая задача для этого ключа
    const previous = this.locks.get(key) ?? Promise.resolve()

    let release!: () => void

    // Promise, который будет ожидать следующая задача
    const current = new Promise<void>((resolve) => {
      release = resolve
    })

    // Ставим себя в очередь
    this.locks.set(
      key,
      previous.then(() => current),
    )

    // Ждём завершения предыдущей задачи
    await previous

    try {
      return await fn()
    } finally {
      // Разрешаем выполнение следующей задачи
      release()

      // Если после нас никто не встал в очередь — очищаем lock
      if (this.locks.get(key) === current) {
        this.locks.delete(key)
      }
    }
  }

  isLocked(key: string): boolean {
    return this.locks.has(key)
  }

  clear(key: string): void {
    this.locks.delete(key)
  }

  clearAll(): void {
    this.locks.clear()
  }
}
