import { Command } from "../../../core/Router.js"
import { CurrencyUtils } from "../../../utils/currency.js"
import { ArgValidator } from "../../checkers/validation.js"

export default new Command(
  {
    id: "withdraw",
    names: ["вывести", "вывод"],
    usage: ["$name $amount"],
    args: [
      {
        name: "amount",
        validator: ArgValidator.number(1, Infinity),
        formalName: "Кол-во ирисок",
        required: true,
      },
    ],
    cooldown: 3,
    chatTypes: ["private"],
  },
  async (ctx) => {
    await ctx.container.lock.acquire("wallet:" + ctx.author!.id, async () => {
      await ctx.container.walletService.withdraw(
        BigInt(ctx.author!.id),
        CurrencyUtils.decimalToBigint(
          `${Math.floor(+ctx.args!.amount)}`,
          "sweets",
        ),
        "sweets",
      )
    })
  },
)
