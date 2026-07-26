import type { EventBus } from "../types/events.js"

import { type TgBotClient } from "@effect-ak/tg-bot-client"
import MessageService from "./message.service.js"
import { pluralizeSweets } from "../utils/pluralize.js"
import { CurrencyUtils } from "../utils/currency.js"
import type UserService from "./user.service.js"
export class NotificationService {
  constructor(
    private events: EventBus,
    private client: TgBotClient,
    private userService: UserService,
  ) {
    this.initWalletDepositNotification()
    this.initWalletWithdrawalNotifications()
    this.initReceivedNotification()
  }

  private initWalletDepositNotification() {
    const messageService = new MessageService(this.client)

    this.events.on("wallet.deposit", async (userId, amount, comment) => {
      const message = `{e:deposit} Вы получили депозит в размере <b>${Math.floor(+CurrencyUtils.bigintToDecimal(amount, "sweets"))} ${pluralizeSweets(+CurrencyUtils.bigintToDecimal(amount, "sweets"))}</b>`
      await this.sendNotification(userId, message)
    })
  }

  private initReceivedNotification() {
    this.events.on("notification.send", async (userId, message) => {
      await this.sendNotification(userId, message)
    })
  }

  private initWalletWithdrawalNotifications() {
    const messageService = new MessageService(this.client)

    this.events.on("wallet.withdraw", async (userId, amount, comment) => {
      const message = `{e:withdraw} Вывод ирисок успешно выполнен`
      await this.sendNotification(userId, message)
    })

    this.events.on("wallet.withdraw.failed", async (userId, error) => {
      const message = `{e:cross} Вывод ирисок не удался: 
      
      <b>${error}</b>`
      await this.sendNotification(userId, message)
    })
  }

  private async sendNotification(userId: bigint, message: string) {
    const messageService = new MessageService(this.client)
    await messageService.chatId(userId).sendRichText(message)
  }
}
