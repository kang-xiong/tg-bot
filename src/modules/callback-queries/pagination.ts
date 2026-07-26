import { CallbackQueryCommand } from "../../core/CallbackRouter.js"
import { PaginationService } from "../../services/pagination.service.js"

export default new CallbackQueryCommand(
  {
    id: "pag",
    args: [{ name: "id" }, { name: "action" }],
    chat_types: ["group", "private", "supergroup", "channel"],
    cooldown: 1,
  },
  async (ctx) => {
    const { id, action } = ctx.args!
    PaginationService.newPage(id, ctx.author!.id, action)
  },
)
