import type { Bot } from "../core/Bot.js"
import { CallbackQueryService } from "./callback-query.service.js"
import { MessageCollectorService } from "./message-collector.service.js"
import { PaginationService } from "./pagination.service.js"

export default class LoaderService {
  static loadBasic(bot: Bot) {
    // bot.events.on("message", (ctx) => {
    //   MessageCollectorService.takeContext(ctx)
    // })

    // bot.events.on("callback", (ctx) => {
    //   MessageCollectorService.takeContext(ctx)
    // })

    bot.events.on("photo", (ctx) => {
      MessageCollectorService.takeContext(ctx)
    })

    setInterval(() => {
      MessageCollectorService.update()
      CallbackQueryService.update()
      PaginationService.update()
    }, 1000)
  }
}
