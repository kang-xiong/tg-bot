import type { Context } from "../../../core/Context.js"
import { Command } from "../../../core/Router.js"
import { CallbackQueryService } from "../../../services/callback-query.service.js"

export default new Command(
  {
    id: "dev",
    names: ["/dev"],
    chatTypes: ["private", "supergroup"],
    usage: ["$name"],
    args: [],
    developerOnly: true,
  },
  async (ctx) => {
    const deleteThis = (ctx: Context) =>
      ctx.sender.deleteMessage(ctx.callbackQuery!.message!.message_id)
    const settings = await ctx.container.settingsService.get()
    const globalTransactionsButtonId = CallbackQueryService.createAction(
      {
        allowedUsers: [ctx.author!.id],
        handler: async (ctx) => {
          const { globalTransactionsEnabled } =
            await ctx.container.settingsService.get()
          await ctx.container.settingsService.update({
            globalTransactionsEnabled: !globalTransactionsEnabled,
          })
          ctx.sender.sendMessage(
            `Глобальные транзакции теперь ${globalTransactionsEnabled ? "{e:cross}" : "{e:check}"}`,
          )
          deleteThis(ctx)
        },
      },
      300,
    )

    const donationsButtonId = CallbackQueryService.createAction(
      {
        allowedUsers: [ctx.author!.id],
        handler: async (ctx) => {
          const { donationsEnabled } = await ctx.container.settingsService.get()
          await ctx.container.settingsService.update({
            globalTransactionsEnabled: !donationsEnabled,
          })
          ctx.sender.sendMessage(
            `Донаты теперь ${donationsEnabled ? "{e:cross}" : "{e:check}"}`,
          )
          deleteThis(ctx)
        },
      },
      300,
    )

    const withdrawalsButtonId = CallbackQueryService.createAction(
      {
        allowedUsers: [ctx.author!.id],
        handler: async (ctx) => {
          const { withdrawalsEnabled } =
            await ctx.container.settingsService.get()
          await ctx.container.settingsService.update({
            globalTransactionsEnabled: !withdrawalsEnabled,
          })
          ctx.sender.sendMessage(
            `Выводы теперь ${withdrawalsEnabled ? "{e:cross}" : "{e:check}"}`,
          )
          deleteThis(ctx)
        },
      },
      300,
    )

    ctx.sender
      .keyboard([
        [
          {
            text: "Все транзакции",
            callback_data: globalTransactionsButtonId,
            style: settings.globalTransactionsEnabled ? "success" : "danger",
          },
        ],
        [
          {
            text: "Донаты",
            callback_data: donationsButtonId,
            style: settings.donationsEnabled ? "success" : "danger",
          },
        ],
        [
          {
            text: "Выводы",
            callback_data: withdrawalsButtonId,
            style: settings.withdrawalsEnabled ? "success" : "danger",
          },
        ],
      ])
      .replyTo()
      .sendMessage("Админ панель")
  },
)
