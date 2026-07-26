import { chatType } from "../middlewares/chat-type.js"
import { cooldown } from "../middlewares/cooldown.js"
import { developer } from "../middlewares/developer.js"
import exceptOldContext from "../middlewares/except-old-context.js"
import registerUser from "../middlewares/register-user.js"
import { MessageCollectorService } from "../services/message-collector.service.js"
import type { EventBus } from "../types/events.js"
import type { Getable } from "../utils/getable.js"
import { parseUsage } from "../utils/parse-usage.js"
import type { Context } from "./Context.js"
import { MiddlewareManager } from "./MiddlewareManager.js"

export type ChatType = "private" | "group" | "supergroup" | "channel"
export interface CommandOptions<ARGS extends string> {
  id: string
  names?: string[]
  cooldown?: number
  chatTypes: ChatType[]
  developerOnly?: boolean
  onArgsError?: (ctx: Context, command: Command<ARGS>) => Promise<void>
  tgCommand?: { name: string; description: string }
  args?: Array<{
    name: ARGS
    formalName?: string
    required?: boolean
    defaultValue?: Getable<string, [Context]>
    validator: (value: string) => boolean
  }>
  /**
    ["$name something $argName"]
  */
  usage: string[]
}
export class Command<ARGS extends string = any> {
  constructor(
    public options: CommandOptions<ARGS>,
    public handler: (ctx: Context<ARGS>) => Promise<any>,
  ) {}
}

export class Router {
  readonly commands: Map<string, Command> = new Map()

  startListening(events: EventBus) {
    events.on("message", exceptOldContext, registerUser, (ctx) => {
      this.handle(ctx)
    })
  }

  register(command: Command) {
    this.commands.set(command.options.id, command)
  }

  async handle(ctx: Context) {
    if (!ctx.author) return
    const text = ctx.formatedText?.split(/ +/g).join(" ").trim()
    if (!text) return
    let matchedCommand: Command | undefined
    for (const command of this.commands.values()) {
      try {
        const result = parseUsage(
          text,
          command.options.usage,
          command.options.names ?? [],
          command.options.args,
          ctx,
        )
        if (!result) continue

        ctx.args = result
        matchedCommand = command
      } catch (error) {
        if (command.options.onArgsError) {
          await command.options.onArgsError(ctx, command)
        } else {
          console.log(error)
          ctx.sender.sendMessage(
            `{e:cross} Ошибка при обработке аргументов команды:
            
            ${(error as Error).message}`,
          )
        }
        break
      }
    }
    if (!matchedCommand) {
      // sending to collectors
      MessageCollectorService.takeContext(ctx)
      return
    }

    const manager = new MiddlewareManager()
    manager.use(
      developer(
        matchedCommand.options.developerOnly ? +process.env.DEVELOPER_ID! : 0,
        () => {},
      ),
    )
    manager.use(
      cooldown(
        matchedCommand.options.cooldown ?? 0,
        matchedCommand.options.id,
        (timeLeftInMs) => {
          ctx.sender
            .replyTo()
            .sendMessage(
              `{e:cross} Подождите ${Math.ceil(timeLeftInMs / 1000)} сек.`,
            )
        },
      ),
    )
    manager.use(chatType(matchedCommand.options.chatTypes ?? [], () => {}))
    manager.run(ctx, async () => {
      await matchedCommand.handler(ctx)
    })
  }
}
