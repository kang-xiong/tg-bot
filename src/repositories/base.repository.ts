import { PrismaClient } from "@prisma/client"
import type { Cache } from "../cache/cache.js"

export abstract class BaseRepository {
  protected constructor(
    protected readonly prisma: PrismaClient,
    protected readonly cache: Cache,
  ) {}

  protected async getCache<T>(key: string): Promise<T | null> {
    return this.cache.get<T>(key)
  }

  protected async setCache<T>(key: string, value: T, ttl = 60): Promise<void> {
    await this.cache.set(key, value, ttl)
  }

  async deleteCache(key: string): Promise<void> {
    await this.cache.del(key)
  }
}
