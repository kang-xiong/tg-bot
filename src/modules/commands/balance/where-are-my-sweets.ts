import type { User, WalletTransaction } from "@prisma/client"
import { Command } from "../../../core/Router.js"
import { PaginationService } from "../../../services/pagination.service.js"
import { CurrencyUtils } from "../../../utils/currency.js"
import moment from "../../../utils/moment.js"
import { escapeHtml } from "../../../utils/escape-html.js"

export default new Command(
  {
    id: "wherearemysweets",
    names: ["где мои ириски"],
    usage: ["$name"],
    chatTypes: ["private"],
    args: [],
    cooldown: 10,
  },
  async (ctx) => {
    const count = await ctx.container.walletTransactionRepository.count(
      BigInt(ctx.author!.id),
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
          BigInt(ctx.author!.id),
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
          html: `<h1>{e:transactions} История транзакций</h1>
          ${data.map(transactionString).join("<hr>") || "Пока нет данных"}`,

          keyboard: [],
        }
      },
    }).init()
  },
)
