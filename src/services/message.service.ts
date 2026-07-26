import type {
  InlineKeyboardButton,
  InlineKeyboardMarkup,
  InputFile,
  KeyboardButton,
  ReplyKeyboardMarkup,
  Message,
} from "@effect-ak/tg-bot-api"
import type { Client } from "../core/Context.js"
import { buildHtmlWithCustomEmojis } from "../utils/premium-emoji-format.js"
import { stripIndents } from "common-tags"

export default class MessageService {
  private _parseMode: "HTML" | "MarkdownV2" = "HTML"
  private _reply_to_message_id: number = 0
  private _chat_id: number = 0
  private _markup: InlineKeyboardMarkup = {
    inline_keyboard: [],
  }
  private _markupText: ReplyKeyboardMarkup = {
    keyboard: [],
    resize_keyboard: true,
  }

  constructor(
    private api: Client,
    private contextUpdate?: Message,
  ) {
    this.toDefaultEverything()
  }

  static formatPremiumEmojis(
    text: string,
    parseMode: "HTML" | "MarkdownV2",
  ): string {
    return stripIndents(buildHtmlWithCustomEmojis(text, parseMode))
  }

  replyTo(): this
  replyTo(message_id: number): this
  replyTo(message_id?: number) {
    this._reply_to_message_id =
      message_id ?? this.contextUpdate?.message_id ?? -1
    return this
  }

  parseMode(mode: "HTML" | "MarkdownV2") {
    this._parseMode = mode
    return this
  }

  chatId(): this
  chatId(chat_id: number | bigint): this
  chatId(chat_id?: number | bigint) {
    this._chat_id = Number(chat_id ?? this.contextUpdate?.chat.id ?? 0)
    return this
  }

  keyboard(buttons: InlineKeyboardButton[][] | KeyboardButton[][] = []): this {
    this._markup = {
      inline_keyboard: buttons,
    }
    return this
  }

  keyboardText(
    buttons: KeyboardButton[][] = [],
    other: Omit<ReplyKeyboardMarkup, "keyboard"> = {},
  ): this {
    this._markupText = {
      keyboard: buttons,
      one_time_keyboard: true,
      is_persistent: false,
      resize_keyboard: true,
      ...(other || {}),
    }
    return this
  }

  private toDefaultEverything(): this {
    this.chatId()
    this._reply_to_message_id = -1
    this.keyboard()
    this.keyboardText()
    return this
  }

  private getOptions() {
    return {
      chat_id: this._chat_id,
      link_preview_options: { is_disabled: true },
      reply_parameters: {
        message_id: this._reply_to_message_id,
        allow_sending_without_reply: true,
      },
      parse_mode: this._parseMode,
      reply_markup:
        this._markup.inline_keyboard.length > 0
          ? this._markup
          : this._markupText.keyboard.length > 0
            ? this._markupText
            : ({ inline_keyboard: [], keyboard: [] } as any),
    }
  }

  async sendMessage(text: string) {
    try {
      // console.log("options", this.getOptions())
      const res = await this.api.execute("send_message", {
        text: MessageService.formatPremiumEmojis(text, this._parseMode),
        ...this.getOptions(),
      }) //
      // this.toDefaultEverything()
      if (res && "ok" in res && !res.ok) throw res.error
      return ("data" in res ? res.data : res) as Message
    } catch (error) {
      console.error("sendMessage error", error)
      this.toDefaultEverything()
    }
  }

  async editMessage(message_id: number, text: string) {
    try {
      const res = await this.api.execute("edit_message_text", {
        message_id,
        text: MessageService.formatPremiumEmojis(text, this._parseMode),
        ...this.getOptions(),
      })
      this.toDefaultEverything()
      if (res && "ok" in res && !res.ok) throw res.error
      return ("data" in res ? res.data : res) as Message
    } catch (error) {
      console.log("editMessage error", error)
      this.toDefaultEverything()
    }
  }

  async editRichMessage(message_id: number, text: string) {
    try {
      const res = await this.api.execute("edit_message_text", {
        message_id,
        rich_message:
          this._parseMode === "HTML"
            ? {
                html: MessageService.formatPremiumEmojis(text, this._parseMode),
              }
            : {
                markdown: MessageService.formatPremiumEmojis(
                  text,
                  this._parseMode,
                ),
              },
        ...this.getOptions(),
      })
      this.toDefaultEverything()
      if (res && "ok" in res && !res.ok) throw res.error
      return ("data" in res ? res.data : res) as Message
    } catch (error) {
      console.log("editMessage error", error)
      this.toDefaultEverything()
    }
  }

  async deleteMessage(message_id: number) {
    try {
      const res = await this.api.execute("delete_message", {
        message_id,
        ...this.getOptions(),
      })
      this.toDefaultEverything()
      if (res && "ok" in res && !res.ok) throw res.error
      return ("data" in res ? res.data : res) as boolean
    } catch (error) {
      this.toDefaultEverything()
    }
  }

  async sendPhoto(photo: string | InputFile, caption?: string) {
    try {
      const res = await this.api.execute("send_photo", {
        photo,
        caption: caption
          ? MessageService.formatPremiumEmojis(caption, this._parseMode)
          : "",
        ...this.getOptions(),
      })
      this.toDefaultEverything()
      if (res && "ok" in res && !res.ok) throw res.error
      return ("data" in res ? res.data : res) as Message
    } catch (error) {
      this.toDefaultEverything()
    }
  }

  async sendRichText(text: string) {
    try {
      const res = await this.api.execute("send_rich_message", {
        rich_message:
          this._parseMode === "HTML"
            ? {
                html: MessageService.formatPremiumEmojis(text, this._parseMode),
              }
            : {
                markdown: MessageService.formatPremiumEmojis(
                  text,
                  this._parseMode,
                ),
              },
        ...this.getOptions(),
      })
      this.toDefaultEverything()
      if (res && "ok" in res && !res.ok) throw res.error
      return ("data" in res ? res.data : res) as Message
    } catch (error) {
      console.log(error)
      this.toDefaultEverything()
    } //
  }

  async answerInlineCallbackQuery(
    query_id: string,
    text: string,
    show_alert: boolean = false,
  ) {
    try {
      const res = await this.api.execute("answer_callback_query", {
        callback_query_id: query_id,
        text: text,
        ...this.getOptions(),
        show_alert,
      })
      this.toDefaultEverything()
      if (res && "ok" in res && !res.ok) throw res.error
      return ("data" in res ? res.data : res) as boolean
    } catch (error) {
      this.toDefaultEverything()
    }
  }

  deleteContextMessageAfter(sec: number = 0): this {
    const deleteCtx = (() => {
      this.api.execute("delete_message", {
        chat_id: this._chat_id,
        message_id: this.contextUpdate!.message_id,
      })
    }).bind(this)

    if (sec === 0) {
      deleteCtx()
      return this
    }

    setTimeout(function () {
      deleteCtx()
      // @ts-ignore
      clearTimeout(this)
    }, sec * 1000)

    return this
  }
}
