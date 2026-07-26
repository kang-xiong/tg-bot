import type { CallbackRouter } from "../core/CallbackRouter.js"
import cb from "../modules/callback-queries/cb.js"
import deleteThis from "../modules/callback-queries/delete-this.js"
import pagination from "../modules/callback-queries/pagination.js"
import topup from "../modules/callback-queries/topup.js"
import withdraw from "../modules/callback-queries/withdraw.js"

export default function (callbackRouter: CallbackRouter) {
  callbackRouter.register(cb)
  callbackRouter.register(deleteThis)
  callbackRouter.register(topup)
  callbackRouter.register(withdraw)
  callbackRouter.register(pagination)

  console.log("Callback Queries loaded:", callbackRouter.handlers.size)
}
