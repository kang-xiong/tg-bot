// src/cache/memory.cache.ts

import type { Cache } from "./cache.js"

type CacheItem<T> = {
  value: T
  expiresAt: number | null
}

export class MemoryCache implements Cache {
  private store = new Map<string, CacheItem<any>>()

  async get<T>(key: string): Promise<T | null> {
    const item = this.store.get(key)

    if (!item) return null

    if (item.expiresAt && Date.now() > item.expiresAt) {
      this.store.delete(key)
      return null
    }

    return item.value as T
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : null

    this.store.set(key, {
      value,
      expiresAt,
    })
  }

  async del(key: string): Promise<void> {
    this.store.delete(key)
  }

  async clear(): Promise<void> {
    this.store.clear()
  }
}
