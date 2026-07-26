import type { Currency, User } from "@prisma/client"
import type { Context } from "../core/Context.js"
import type { EventService } from "../services/event.service.js"

export interface LocalEvents {
  "user.created": [user: User]
  "iris.received": [
    transaction_id: number,
    from_id: bigint,
    currency: Currency,
    amount: bigint,
    message?: string,
  ]
  "wallet.deposit": [userId: bigint, amount: bigint, comment?: string]
  "wallet.withdraw": [userId: bigint, amount: bigint, comment?: string]
  "wallet.withdraw.failed": [userId: bigint, error: string]

  "notification.send": [userId: bigint | bigint, message: string]

  message: [ctx: Context]
  command: [ctx: Context]
  callback: [ctx: Context]
  inline: [ctx: Context]
  reaction: [ctx: Context]
  sticker: [ctx: Context]
  photo: [ctx: Context]
}

// @ts-ignore
export type EventBus = EventService<LocalEvents>
