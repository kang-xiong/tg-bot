import type { Prisma, PrismaClient, Settings } from "@prisma/client"
import { BaseRepository } from "./base.repository.js"
import type { Cache } from "../cache/cache.js"
import ms from "ms"

export class SettingsRepository extends BaseRepository {
  constructor(prisma: PrismaClient, cache: Cache) {
    super(prisma, cache)
  }

  async get(): Promise<Settings> {
    const key = `settings:1`

    const cached = await this.getCache<Settings>(key)
    if (cached) return cached

    const settings = await this.prisma.settings.upsert({
      create: {},
      update: {},
      where: { id: 1 },
    })

    await this.setCache(key, settings, ms("1h"))
    return settings
  }

  async update(data: Prisma.SettingsUpdateInput) {
    const key = `settings:1`
    const settings = await this.prisma.settings.upsert({
      create: {},
      update: data,
      where: { id: 1 },
    })
    await this.setCache(key, settings, ms("1h"))

    return settings
  }
}
