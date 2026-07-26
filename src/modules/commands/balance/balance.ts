import type { InlineKeyboardButton } from "@effect-ak/tg-bot-api"
import { Command } from "../../../core/Router.js"
import { CurrencyUtils } from "../../../utils/currency.js"
import { pluralizeSweets } from "../../../utils/pluralize.js"

export default new Command(
  {
    id: "balance",
    names: ["баланс", "balance"],
    usage: ["$name"],
    chatTypes: ["private", "supergroup"],
    args: [],
  },
  async (ctx) => {
    const balance = await ctx.container.walletService.getBalance(
      BigInt(ctx.author!.id),
      "sweets",
    )

    // console.log(await ctx.container.irisApiService.getBotBalance())

    const keyboard: InlineKeyboardButton[][] = []

    if (ctx.chat?.type === "private") {
      keyboard.push([
        { text: "Пополнить", callback_data: "topup", style: "primary" },
        { text: "Вывести", callback_data: "withdraw", style: "danger" },
      ])
    }

    try {
      await ctx.sender
        .keyboard(keyboard)
        .sendMessage(
          `{e:balance} Ваш баланс: ${Math.floor(+CurrencyUtils.bigintToDecimal(balance, "sweets"))} ${pluralizeSweets(+CurrencyUtils.bigintToDecimal(balance, "sweets"))}`,
        )
    } catch (e) {
      console.log(e)
    }
  },
)
