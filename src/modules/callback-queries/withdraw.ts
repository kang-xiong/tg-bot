import { SWEETS_WITHDRAWAL_FEE } from "../../constants/transactions.js"
import { CallbackQueryCommand } from "../../core/CallbackRouter.js"
import { CurrencyUtils } from "../../utils/currency.js"
import { pluralizeSweets } from "../../utils/pluralize.js"

export default new CallbackQueryCommand(
  {
    id: "withdraw",
    args: [],
    chat_types: ["private"],
    cooldown: 1,
  },
  async (ctx) => {
    const balance = await ctx.container.walletService.getBalance(
      BigInt(ctx.author!.id),
      "sweets",
    )
    const withdrawable = balance - balance / BigInt(SWEETS_WITHDRAWAL_FEE * 100)
    const withdrawableFormated = Math.floor(
      +CurrencyUtils.bigintToDecimal(withdrawable, "sweets"),
    )
    await ctx.sender.sendRichText(`<h3>{e:withdraw} Вывод ирисок</h3>
       <ul><li>Сейчас комиссия вывода составляет <b>${SWEETS_WITHDRAWAL_FEE * 100}%</b></li>
       <li>Вам сейчас доступно для вывода: <b>${withdrawableFormated} ${pluralizeSweets(withdrawableFormated)}</b></li></ul>
       {e:important} Вывести можно командой "<code>вывести {кол-во}</code>"`)
  },
)
