import type { User, WalletTransaction } from "@prisma/client"
import { Command } from "../../../core/Router.js"
import { PaginationService } from "../../../services/pagination.service.js"
import { CurrencyUtils } from "../../../utils/currency.js"
import { escapeHtml } from "../../../utils/escape-html.js"
import { ArgValidator } from "../../checkers/validation.js"
import moment from "../../../utils/moment.js"
import { userView } from "../../views/user.js"
export default new Command(
  {
    id: "adminhistory",
    names: ["!история"],
    chatTypes: ["private"],
    usage: ["$name $search"],
    args: [
      {
        name: "search",
        validator: ArgValidator.tgUser(),
        required: false,
      },
    ],
    developerOnly: true,
  },
  async (ctx) => {
    const { search } = ctx.args!

    const validator = new ArgValidator()
    const parsedSearch = validator.parseUsername(search)
    const user = await ctx.container.userService.getUserFromMention(
      parsedSearch,
      ctx.replied_message_author,
    )
    if (!user) return ctx.sender.sendMessage("{e:cross} Юзер не найден")

    const count = await ctx.container.walletTransactionRepository.count(
      BigInt(user.id),
    )

    const limit = 10

    const pages = Math.ceil(Number(count) / limit)

    function transactionString(tx: WalletTransaction & { user: User }): string {
      return `{e:${tx.currency}} ${tx.amount > 0 ? `+${CurrencyUtils.bigintToIntFloored(tx.amount, tx.currency)}` : `${CurrencyUtils.bigintToIntFloored(tx.amount, tx.currency)}`} ⟶ ${CurrencyUtils.bigintToIntFloored(tx.balanceAfter, tx.currency)}<br>
              {e:time} ${moment(tx.createdAt).calendar()}
              ${tx.description ? `<blockquote expandable>${escapeHtml(tx.description)}</blockquote>` : ""}`
    }

    new PaginationService({
      config: {
        limit,
        pages,
      },

      forUserId: ctx.author!.id,

      initialContext: ctx,

      async getPageData(page) {
        const data = await ctx.container.walletService.getTransactionHistory(
          BigInt(user.id),
          page,
          limit,
        )

        return {
          currentPage: page,
          data,
        }
      },

      formatPage(data) {
        return {
          html: `<h1>{e:transactions} История транзакций ${userView(user)}</h1>
                  ${data.map(transactionString).join("<hr>") || "Пока нет данных"}`,

          keyboard: [],
        }
      },
    }).init()
  },
)
