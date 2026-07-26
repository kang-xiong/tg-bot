import type { Router } from "../core/Router.js"
import balance from "../modules/commands/balance/balance.js"
import whereAreMySweets from "../modules/commands/balance/where-are-my-sweets.js"
import withdraw from "../modules/commands/balance/withdraw.js"
import devHistory from "../modules/commands/dev/dev-history.js"
import dev from "../modules/commands/dev/dev.js"
import start from "../modules/commands/global/start.js"

export default function (router: Router) {
  router.register(balance)
  router.register(withdraw)
  router.register(dev)
  router.register(whereAreMySweets)
  router.register(start)
  router.register(devHistory)

  console.log("Commands loaded:", router.commands.size)
}
