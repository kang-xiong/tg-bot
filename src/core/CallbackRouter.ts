import { cooldown } from "../middlewares/cooldown.js"
import exceptOldContext from "../middlewares/except-old-context.js"
import registerUser from "../middlewares/register-user.js"
import { MessageCollectorService } from "../services/message-collector.service.js"
import type { EventBus } from "../types/events.js"
import type { Context } from "./Context.js"
import { MiddlewareManager } from "./MiddlewareManager.js"
import type { ChatType } from "./Router.js"

export class CallbackRouter {
  readonly handlers = new Map<string, CallbackQueryCommand>()

  register(handler: CallbackQueryCommand) {
    this.handlers.set(handler.options.id, handler)
  }

  startListening(events: EventBus) {
    events.on("callback", exceptOldContext, registerUser, (ctx) =>
      this.handle(ctx),
    )
  }

  async handle(ctx: Context) {
    const _args = ctx.callbackQuery!.data?.split(":")
    const key = _args?.shift()
    const command = this.handlers.get(key as string)
    if (!key || !command || !ctx.author) {
      MessageCollectorService.takeContext(ctx)
      return
    }
    const args: Record<string, string> = {}
    command.options.args?.forEach((arg, i) => {
      args[arg.name] = _args?.[i] ?? ""
    })
    ctx.args = args

    const manager = new MiddlewareManager()
    manager.use(
      cooldown(
        command.options.cooldown ?? 0,
        command.options.id,
        (timeLeftInMs) => {
          ctx.sender.sendMessage(
            `{e:cross} Ожидайте ещё ${Math.ceil(timeLeftInMs / 1000)} сек.`,
          )
        },
      ),
    )
    manager.run(ctx, async () => {
      await command.handler(ctx)
    })
  }
}

interface CallbackQueryCommandOptions<ARGS> {
  id: string
  cooldown?: number
  chat_types?: ChatType[]
  args?: Array<{
    name: ARGS
  }>
}
export class CallbackQueryCommand<ARGS extends string = string> {
  constructor(
    public options: CallbackQueryCommandOptions<ARGS>,
    public handler: (ctx: Context<ARGS>) => Promise<any>,
  ) {}
}
