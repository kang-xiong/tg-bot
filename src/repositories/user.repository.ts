import type { PrismaClient, User } from "@prisma/client"
import { BaseRepository } from "./base.repository.js"
import type { Cache } from "../cache/cache.js"
import type { NullableString } from "../types/nullable.js"

export class UserRepository extends BaseRepository {
  constructor(prisma: PrismaClient, cache: Cache) {
    super(prisma, cache)
  }

  async findById(id: bigint): Promise<(User & { wallet: any }) | null> {
    const key = `user:${id}`

    const cached = await this.getCache<User & { wallet: any }>(key)
    if (cached) return cached

    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        wallet: true,
      },
    })

    if (user) {
      await this.setCache(key, user, 60)
    }

    return user
  }

  async findByUsername(
    username: string,
  ): Promise<(User & { wallet: any }) | null> {
    const user = await this.prisma.user.findFirst({
      where: { username },
      include: {
        wallet: true,
      },
    })

    return user
  }

  async create(data: {
    id: bigint
    username?: NullableString
    first_name: string
    last_name?: NullableString
  }): Promise<User & { wallet: any }> {
    const user = await this.prisma.user.create({
      data: {
        id: BigInt(data.id),
        firstName: data.first_name,
        username: data.username ?? null,
        lastName: data.last_name ?? null,

        wallet: {
          create: {
            sweets: 0n,
          },
        },
      },
      include: {
        wallet: true,
      },
    })
    await this.setCache(`user:${user.id}`, user, 60)

    return user
  }

  async update(
    id: bigint,
    data: {
      firstName: string
      username?: NullableString
      lastName?: NullableString
    },
  ) {
    const user = await this.prisma.user.update({
      where: { id },
      data,
      include: { wallet: true },
    })

    await this.deleteCache(`user:${id}`)
    await this.setCache(`user:${id}`, user, 60)

    return user
  }

  async findOrCreate(data: {
    id: bigint
    first_name: string
    username?: NullableString
    last_name?: NullableString
  }) {
    const existing = await this.findById(data.id)

    if (existing) {
      return {
        user: await this.update(data.id, {
          firstName: data.first_name,
          username: data.username ?? null,
          lastName: data.last_name ?? null,
        }),
        new: false,
      }
    }

    return {
      user: await this.create(data),
      new: true,
    }
  }

  // =========================
  // DELETE USER
  // =========================
  async delete(id: number): Promise<void> {
    await this.prisma.user.delete({
      where: { id },
    })

    await this.deleteCache(`user:${id}`)
  }
}
