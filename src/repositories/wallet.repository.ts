import { Prisma, PrismaClient, type Wallet } from "@prisma/client"
import type { Cache } from "../cache/cache.js"
import { BaseRepository } from "./base.repository.js"

export class WalletRepository extends BaseRepository {
  constructor(prisma: PrismaClient, cache: Cache) {
    super(prisma, cache)
  }

  async findByUserId(userId: bigint): Promise<Wallet | null> {
    const key = `wallet:${userId}`

    const cached = await this.getCache<Wallet>(key)
    if (cached) {
      return cached
    }

    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    })

    if (wallet) {
      await this.setCache(key, wallet)
    }

    return wallet
  }

  async create(userId: bigint): Promise<Wallet> {
    const wallet = await this.prisma.wallet.create({
      data: {
        userId,
      },
    })

    await this.setCache(`wallet:${userId}`, wallet)

    return wallet
  }

  async updateWithTransaction(
    tx: Prisma.TransactionClient,
    userId: bigint,
    data: Prisma.WalletUpdateInput,
  ): Promise<Wallet> {
    const wallet = await tx.wallet.update({
      where: { userId },
      data,
    })

    return wallet
  }

  async update(
    userId: bigint,
    data: Prisma.WalletUpdateInput,
  ): Promise<Wallet> {
    const wallet = await this.prisma.wallet.update({
      where: { userId },
      data,
    })

    await this.setCache(`wallet:${userId}`, wallet)

    return wallet
  }

  async delete(userId: number): Promise<void> {
    await this.prisma.wallet.delete({
      where: { userId },
    })

    await this.deleteCache(`wallet:${userId}`)
  }

  async ensureWallet(tx: Prisma.TransactionClient, userId: bigint) {
    await tx.user.upsert({
      where: {
        id: userId,
      },
      create: {
        id: userId,
      },
      update: {},
    })

    await tx.wallet.upsert({
      where: { userId },
      create: { userId },
      update: {},
    })
  }

  async findForUpdate(tx: Prisma.TransactionClient, userId: bigint) {
    const [wallet] = await tx.$queryRaw<Wallet[]>`
    SELECT *
    FROM "Wallet"
    WHERE "userId" = ${userId}
    FOR UPDATE
  `
    return wallet
  }
}
