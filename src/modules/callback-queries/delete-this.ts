import { CallbackQueryCommand } from "../../core/CallbackRouter.js"

export default new CallbackQueryCommand(
  {
    id: "delete-this",
    args: [{ name: "userId" }],
    chat_types: ["group", "private", "supergroup", "channel"],
    cooldown: 1,
  },
  async (ctx) => {
    const { userId } = ctx.args!
    if (ctx.author!.id !== +userId) return
    ctx.sender.deleteMessage(ctx.callbackQuery!.message!.message_id)
  },
)
