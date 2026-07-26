import {
  Prisma,
  PrismaClient,
  type User,
  type WalletTransaction,
} from "@prisma/client"
import type { Cache } from "../cache/cache.js"
import { BaseRepository } from "./base.repository.js"

export class WalletTransactionRepository extends BaseRepository {
  constructor(prisma: PrismaClient, cache: Cache) {
    super(prisma, cache)
  }

  async findById(id: number): Promise<WalletTransaction | null> {
    const key = `wallet-transaction:${id}`

    const cached = await this.getCache<WalletTransaction>(key)
    if (cached) {
      return cached
    }

    const walletTransaction = await this.prisma.walletTransaction.findUnique({
      where: { id },
    })

    if (walletTransaction) {
      await this.setCache(key, walletTransaction)
    }

    return walletTransaction
  }

  count(userId: bigint) {
    return this.prisma.walletTransaction.count({ where: { userId } })
  }

  async history(
    userId: bigint,
    page: number,
    limit: number,
  ): Promise<Array<WalletTransaction & { user: User }>> {
    return this.prisma.walletTransaction.findMany({
      where: {
        userId,
        status: "SUCCESS",
      },
      orderBy: {
        id: "desc",
      },
      skip: page * limit,
      take: limit,
      include: {
        user: true,
      },
    })
  }

  async create(
    transactionData: Prisma.WalletTransactionCreateInput,
  ): Promise<WalletTransaction> {
    const walletTransaction = await this.prisma.walletTransaction.create({
      data: {
        ...transactionData,
      },
    })

    await this.setCache(
      `wallet-transaction:${walletTransaction.id}`,
      walletTransaction,
    )

    return walletTransaction
  }

  async createWithTransaction(
    tx: Prisma.TransactionClient,
    transactionData: Prisma.WalletTransactionUncheckedCreateInput,
  ): Promise<WalletTransaction> {
    const walletTransaction = await tx.walletTransaction.create({
      data: {
        ...transactionData,
      },
    })

    return walletTransaction
  }

  updateWithTransaction(
    tx: Prisma.TransactionClient,
    id: bigint,
    data: Prisma.WalletTransactionUpdateInput,
  ) {
    return tx.walletTransaction.update({
      where: { id },
      data,
    })
  }

  update(id: bigint, data: Prisma.WalletTransactionUpdateInput) {
    return this.prisma.walletTransaction.update({
      where: { id },
      data,
    })
  }
}
