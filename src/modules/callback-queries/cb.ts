import { CallbackQueryCommand } from "../../core/CallbackRouter.js"
import { CallbackQueryService } from "../../services/callback-query.service.js"

export default new CallbackQueryCommand<"id">(
  {
    id: "cb",
    args: [{ name: "id" }],
    chat_types: ["group", "private", "supergroup", "channel"],
    cooldown: 1,
  },
  async (ctx) => {
    const { id } = ctx.args!
    CallbackQueryService.tryAction(id, ctx)
  },
)
