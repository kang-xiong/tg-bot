import { CurrencyType, IrisApiClient } from "irisapiclientts"
import type { IrisEventsRepository } from "../repositories/iris-events.repository.js"
import type { EventBus } from "../types/events.js"
import { Currency, type IrisTransaction } from "@prisma/client"
import type { JsonObject } from "@prisma/client/runtime/library"
import { CurrencyUtils } from "../utils/currency.js"

export class IrisApiService {
  private client!: IrisApiClient
  private lastUpdateId: number = -1
  constructor(
    private irisApiKey: string,
    private botId: string,
    private repo: IrisEventsRepository,
    private events: EventBus,
  ) {
    if (!this.irisApiKey || !this.botId) {
      console.log("IrisApiService: irisApiKey and botId are required")
      return
    }
    this.client = new IrisApiClient({
      bot: {
        botId: +this.botId,
        token: this.irisApiKey,
      },
    })

    this.repo.findLast().then((last) => {
      this.lastUpdateId = Number(last?.id || 0)
    })
    setInterval(() => {
      this.getUpdates()
    }, 2000)
  }

  private async getUpdates() {
    if (this.lastUpdateId === -1) return
    try {
      const updates = (await this.client.getUpdates(
        this.lastUpdateId + 1,
      )) as any as IrisTransaction[]
      if (!updates) return
      await this.handleUpdates(updates)
    } catch (e: any) {
      console.log(e?.message)
    }
  }

  private async handleUpdates(updates: IrisTransaction[]) {
    await this.repo.saveNewEvents(updates)
    for (const update of updates) {
      this.lastUpdateId = Math.max(this.lastUpdateId, Number(update.id))
      const object = update.object as any
      if (object.type === "receive")
        this.events.emit(
          "iris.received",
          object.id,
          BigInt(object.peer_id),
          update.type.replace("_log", "") as Currency,
          CurrencyUtils.decimalToBigint(`${object.amount}`, "sweets"),
          object.comment,
        )
    }
  }

  getBotBalance() {
    return this.client.getBalance()
  }

  sendIrisTransaction(
    peerId: bigint,
    type: Currency,
    amount: bigint,
    comment?: string,
    donateScore: number = 0,
  ) {
    return this.client.give(
      type as CurrencyType,
      Number(peerId),
      +CurrencyUtils.bigintToDecimal(amount, "sweets"),
      {
        comment: comment || "",
        donateScore,
      },
    )
  }
}
