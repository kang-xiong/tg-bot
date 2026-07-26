import type { InlineKeyboardButton } from "@effect-ak/tg-bot-api"

export const CANCEL_KEYBOARD: InlineKeyboardButton[][] = [
  [{ text: "Отмена", style: "danger", callback_data: "cancel" }],
]
