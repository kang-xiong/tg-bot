import type { Currency, Prisma } from "@prisma/client"
import { prisma } from "../db/prisma.js"
import type { WalletTransactionRepository } from "../repositories/wallet-transaction.repository.js"
import type { WalletRepository } from "../repositories/wallet.repository.js"
import type { EventBus } from "../types/events.js"
import { CallOnceService } from "./once.service.js"
import { SWEETS_WITHDRAWAL_FEE } from "../constants/transactions.js"
import { IrisApiService } from "./iris-api.service.js"
import type { SettingsService } from "./settings.service.js"

export class WalletService {
  constructor(
    private repo: WalletRepository,
    private transactionRepo: WalletTransactionRepository,
    private irisService: IrisApiService,
    private events: EventBus,
    private settingsService: SettingsService,
  ) {
    CallOnceService.callOnce(async () => {
      this.events.on(
        "iris.received",
        async (id, peerId, currency, amount, comment) => {
          if (currency !== "sweets") return
          this.depositSweets(id, BigInt(peerId), amount, comment)
        },
      )
    })
  }

  async removeCache(userId: bigint) {
    return this.repo.deleteCache(`wallet:${userId}`)
  }

  async getBalance(userId: bigint, currency: "sweets"): Promise<bigint> {
    const wallet = await this.repo.findByUserId(userId)
    if (!wallet) throw new Error("Wallet not found")
    return wallet[currency] || 0n
  }

  async depositSweets(
    irisTransactionId: number,
    userId: bigint,
    amount: bigint,
    comment?: string,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await this.repo.ensureWallet(tx, BigInt(userId))
      const wallet = await this.repo.findForUpdate(tx, BigInt(userId))
      if (!wallet) throw new Error("Wallet not found")
      await this.repo.updateWithTransaction(tx, userId, {
        sweets: { increment: amount },
      })
      await this.transactionRepo.createWithTransaction(tx, {
        externalId: BigInt(irisTransactionId),
        amount,
        balanceBefore: wallet.sweets,
        balanceAfter: wallet.sweets + BigInt(amount),
        currency: "sweets", //
        type: "DEPOSIT",
        userId: userId,
        description: "Депозит",
      })
    })
    await this.repo.deleteCache(`wallet:${userId}`)
    this.events.emit("wallet.deposit", userId, amount, comment)
  }

  async getTransactionHistory(userId: bigint, page: number, limit: number) {
    return this.transactionRepo.history(userId, page, limit)
  }

  async withdraw(userId: bigint, withdrawAmount: bigint, currency: Currency) {
    const settings = await this.settingsService.get()

    if (!settings.globalTransactionsEnabled) {
      this.events.emit(
        "notification.send",
        userId,
        `{e:cross} Трансферы сейчас недоступны`,
      )
      return
    }

    if (!settings.withdrawalsEnabled) {
      this.events.emit(
        "notification.send",
        userId,
        `{e:cross} Вывод временно отключен у всех пользователей`,
      )
      return
    }
    const fee = withdrawAmount / BigInt(SWEETS_WITHDRAWAL_FEE * 100)

    const neededWithFee = withdrawAmount + fee
    try {
      const transaction = await prisma.$transaction(async (tx) => {
        const wallet = await this.repo.findForUpdate(tx, BigInt(userId))

        if (!wallet) {
          throw new Error("Wallet not found")
        }

        if (wallet.sweets < neededWithFee) {
          throw new Error("Недостаточно средств")
        }

        await this.repo.updateWithTransaction(tx, userId, {
          [currency]: {
            decrement: neededWithFee,
          },
        })

        return await this.transactionRepo.createWithTransaction(tx, {
          amount: -neededWithFee,
          balanceBefore: wallet.sweets,
          balanceAfter: wallet.sweets - neededWithFee,

          currency,
          type: "WITHDRAW",

          status: "PENDING",

          userId,
          description: "Вывод",
        })
      })

      await this.repo.deleteCache(`wallet:${userId}`)

      try {
        const externalId = await this.irisService.sendIrisTransaction(
          userId,
          "sweets",
          withdrawAmount,
          "Вывод Ирисок",
        )

        await this.transactionRepo.update(transaction.id, {
          externalId,
          status: "SUCCESS",
        })

        this.events.emit("wallet.withdraw", userId, withdrawAmount)
      } catch (e) {
        await prisma.$transaction(async (tx) => {
          const wallet = await this.repo.findForUpdate(tx, BigInt(userId))

          await this.repo.updateWithTransaction(tx, userId, {
            [currency]: {
              increment: neededWithFee,
            },
          })

          await this.transactionRepo.updateWithTransaction(tx, transaction.id, {
            status: "FAILED",
          })
        })

        throw e
      }
    } catch (e: any) {
      this.events.emit("wallet.withdraw.failed", userId, (e as any).message)
    }
  }

  update(
    tx: Prisma.TransactionClient,
    userId: bigint,
    data: Prisma.WalletUpdateInput,
  ) {
    return tx.wallet.update({
      where: {
        userId,
      },
      data,
    })
  }

  createTransaction(
    tx: Prisma.TransactionClient,
    data: Prisma.WalletTransactionUncheckedCreateInput,
  ) {
    return this.transactionRepo.createWithTransaction(tx, data)
  }

  findForUpdate(tx: Prisma.TransactionClient, userId: bigint) {
    return this.repo.findForUpdate(tx, userId)
  }
}
