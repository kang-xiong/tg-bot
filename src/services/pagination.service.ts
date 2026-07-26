import type { InlineKeyboardButton } from "@effect-ak/tg-bot-api"
import type { Context } from "../core/Context.js"
import uuid from "../utils/uuid.js"
import ms from "ms"

type BasicConfig = {
  limit: number
  pages: number
}

type PageData<T> = {
  data: T[]
  currentPage: number
}

interface PaginationOptions<T, CONFIG extends BasicConfig = BasicConfig> {
  initialContext: Context
  config: CONFIG
  forUserId: number

  getPageData: (page: number) => Promise<PageData<T>>

  formatPage: (
    data: T[],
    config: CONFIG,
    currentPage: number,
  ) => {
    html: string
    keyboard: InlineKeyboardButton[][]
  }
}

export class PaginationService<T, CONFIG extends BasicConfig> {
  private static map = new Map<string, PaginationService<any, any>>()

  readonly id = uuid(8)

  private messageId = 0
  private currentPage = 0

  private expire = Date.now() + ms("5m")

  constructor(public options: PaginationOptions<T, CONFIG>) {
    PaginationService.map.set(this.id, this)
  }

  async init() {
    await this.render(0)

    return this
  }

  private async render(page: number) {
    const { data, currentPage } = await this.options.getPageData(page)

    const { html, keyboard } = this.options.formatPage(
      data,
      this.options.config,
      page,
    )
    if (!this.messageId) {
      this.messageId = (await this.options.initialContext.sender
        .keyboard(this.buildKeyboard(keyboard, currentPage))
        .sendRichText(html))!.message_id
    } else {
      await this.options.initialContext.sender
        .keyboard(this.buildKeyboard(keyboard, currentPage))
        .editRichMessage(this.messageId, html)
    }
    this.expire = Date.now() + ms("5m")
    this.currentPage = currentPage
  }

  private buildKeyboard(userKeyboard: InlineKeyboardButton[][], page: number) {
    const buttons: InlineKeyboardButton[] = []

    const lastPage = this.options.config.pages - 1

    if (page > 0) {
      buttons.push({
        text: "«",
        callback_data: `pag:${this.id}:first`,
      })
    }

    if (page >= 5) {
      buttons.push({
        text: "-5",
        callback_data: `pag:${this.id}:prev5`,
      })
    }

    if (page > 0) {
      buttons.push({
        text: "⬅️",
        style: "primary",
        callback_data: `pag:${this.id}:prev`,
      })
    }

    buttons.push({
      text: `${page + 1}/${this.options.config.pages}`,
      callback_data: "none",
    })

    if (page < lastPage) {
      buttons.push({
        text: "➡️",
        style: "primary",
        callback_data: `pag:${this.id}:next`,
      })
    }

    if (page + 5 <= lastPage) {
      buttons.push({
        text: "+5",
        callback_data: `pag:${this.id}:next5`,
      })
    }

    if (page < lastPage) {
      buttons.push({
        text: "»",
        callback_data: `pag:${this.id}:last`,
      })
    }

    return [...userKeyboard, buttons]
  }

  closeAndDelete() {
    PaginationService.map.delete(this.id)

    this.options.initialContext.sender.deleteMessage(this.messageId)
  }

  static async newPage(id: string, userId: number, action: string) {
    const pag = this.map.get(id)
    if (!pag) return

    if (pag.options.forUserId !== userId) return

    let page = pag.currentPage

    switch (action) {
      case "next":
        page++
        break

      case "prev":
        page--
        break

      case "next5":
        page += 5
        break

      case "prev5":
        page -= 5
        break

      case "first":
        page = 0
        break

      case "last":
        page = pag.options.config.pages - 1
        break
    }

    page = Math.max(0, Math.min(page, pag.options.config.pages - 1))

    await pag.render(page)
  }

  static update() {
    for (const pag of this.map.values()) {
      if (pag.expire < Date.now()) {
        pag.closeAndDelete()
      }
    }
  }
}
