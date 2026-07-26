export class CallOnceService {
  private static calls = new Set<string>()

  static async callOnce<T>(fn: () => Promise<T> | T): Promise<T | null> {
    if (this.calls.has(fn.toString())) return null
    this.calls.add(fn.toString())
    return fn()
  }
}
