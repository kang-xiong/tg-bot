import type {
  CallbackQuery,
  Chat,
  Message,
  PhotoSize,
  User,
} from "@effect-ak/tg-bot-api"
import { type TgBotClient } from "@effect-ak/tg-bot-client"
import MessageService from "../services/message.service.js"
import { restoreEmojiTags } from "../utils/premium-emoji-format.js"
import type { Bot } from "./Bot.js"
import { stripIndents } from "common-tags"
export type Client = TgBotClient

export class Context<ARGS extends string = string> {
  message: Message | null = null
  formatedText: string | null = null
  callbackQuery?: CallbackQuery
  author: User | null = null
  chat: Chat | null = null
  api: Client
  bot: Bot
  container: Bot["container"]["_services"]
  sender: MessageService
  photo?: PhotoSize
  args?: Record<ARGS, string>
  replied_message_author: User | null = null
  fullUpdate: Message | CallbackQuery

  constructor(update: Message | CallbackQuery, api: Client, bot: Bot) {
    this.fullUpdate = update
    if ("text" in update) {
      this.message = update!
      if (
        this.message.reply_to_message &&
        this.message.reply_to_message.from &&
        !this.message.reply_to_message.from.is_bot
      ) {
        this.replied_message_author = this.message.reply_to_message.from
      }
    } else if ("data" in update) {
      this.callbackQuery = update!
    }

    if (!update.from?.is_bot) {
      this.author = update.from!
    }

    if ("photo" in update) {
      this.photo = update.photo.at(-1)!
    }

    if (this.message?.text) {
      this.formatedText = stripIndents(
        restoreEmojiTags(this.message.text, this.message.entities!),
      )
    }

    this.sender = new MessageService(
      api,
      this.message! || this.callbackQuery?.message,
    )
    if ("chat" in update) {
      this.chat = update.chat
    } else if ("message" in update) {
      this.chat = update.message.chat
    }
    this.container = bot.container.getServices()
    this.api = api
    this.bot = bot
  }
}
