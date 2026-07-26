import { createBot } from "@effect-ak/tg-bot"
import { makeTgBotClient, type TgBotClient } from "@effect-ak/tg-bot-client"
import registerCbRoutes from "../loaders/register-cb-routes.js"
import registerRoutes from "../loaders/register-routes.js"
import { ServiceContainer } from "../services/container.service.js"
import { EventService } from "../services/event.service.js"
import LoaderService from "../services/loader.service.js"
import { LockService } from "../services/lock.service.js"
import type { LocalEvents } from "../types/events.js"
import { CallbackRouter } from "./CallbackRouter.js"
import { Context } from "./Context.js"
import { Router } from "./Router.js"
import type { Cache } from "../cache/cache.js"
import { MemoryCache } from "../cache/memory.cache.js"
import UserService from "../services/user.service.js"
import { UserRepository } from "../repositories/user.repository.js"
import { prisma } from "../db/prisma.js"
import { WalletRepository } from "../repositories/wallet.repository.js"
import { WalletTransactionRepository } from "../repositories/wallet-transaction.repository.js"
import { IrisApiService } from "../services/iris-api.service.js"
import { WalletService } from "../services/wallet.service.js"
import { IrisEventsRepository } from "../repositories/iris-events.repository.js"
import { NotificationService } from "../services/notification.service.js"

import { SettingsService } from "../services/settings.service.js"
import { SettingsRepository } from "../repositories/settings.repository.js"

export class Bot {
  readonly client: TgBotClient
  readonly callbackQueryRouter: CallbackRouter = new CallbackRouter()
  readonly router: Router = new Router()
  readonly container: ServiceContainer<{
    lock: LockService
    // @ts-ignore
    events: EventService<LocalEvents>
    userService: UserService
    userRepository: UserRepository
    cache: Cache
    walletRepository: WalletRepository
    walletTransactionRepository: WalletTransactionRepository
    walletService: WalletService
    irisApiService: IrisApiService
    irisEventsRepository: IrisEventsRepository
    notificationService: NotificationService

    settingsService: SettingsService
    settingsRepository: SettingsRepository
  }> = new ServiceContainer()

  constructor(
    private bot_token: string,
    private irisApiKey: string,
    private botId: string,
  ) {
    this.client = makeTgBotClient({ bot_token })
    // LOADERS
    registerRoutes(this.router)
    registerCbRoutes(this.callbackQueryRouter)
    // LOADERS

    // INIT services
    this.initPrimaryServices()
    this.initRepositories()
    this.initServices()
    // INIT services

    this.router.startListening(this.container.getServices().events)
    this.callbackQueryRouter.startListening(this.container.getServices().events)

    const bot = createBot()

    // register tg commands
    const cmds = [...this.router.commands.values()].filter(
      (cmd) => cmd.options.tgCommand,
    )
    this.client
      .execute("set_my_commands", {
        commands: cmds.map((cmd) => cmd.options.tgCommand) as any,
        scope: { type: "all_private_chats" },
      })
      .catch(console.log)
    bot.onMessage(({ text, fallback, photo, command }) => [
      command("/start", ({ ctx, update }) => {
        this.events.emit("message", new Context(update, this.client, this))
        return ctx.ignore
      }),
      photo(({ update, ctx }) => {
        this.events.emit("photo", new Context(update, this.client, this))
        return ctx.ignore
      }),
      text(({ update, ctx }) => {
        this.events.emit("message", new Context(update, this.client, this))
        return ctx.ignore
      }),
      fallback(({ ctx }) => ctx.ignore),
    ])

    bot.onCallbackQuery(({ fallback }) => {
      return [
        fallback(({ update, ctx }) => {
          this.events.emit("callback", new Context(update, this.client, this))
          return ctx.ignore
        }),
      ]
    })

    bot
      .run({
        bot_token,
        poll: {
          on_error: "continue",
        },
      })
      .then((x) => {})
    LoaderService.loadBasic(this)
  }

  get events() {
    return this.container.getServices().events
  }

  private initRepositories() {
    const container = this.container.getServices()
    this.container.register(
      "settingsRepository",
      new SettingsRepository(prisma, container.cache),
    )
    this.container.register(
      "userRepository",
      new UserRepository(prisma, container.cache),
    )
    this.container.register(
      "walletRepository",
      new WalletRepository(prisma, container.cache),
    )
    this.container.register(
      "walletTransactionRepository",
      new WalletTransactionRepository(prisma, container.cache),
    )
    this.container.register(
      "irisEventsRepository",
      new IrisEventsRepository(prisma, container.cache),
    )
  }

  private initServices() {
    const container = this.container.getServices()
    this.container.register(
      "settingsService",
      new SettingsService(container.settingsRepository),
    )
    this.container.register(
      "userService",
      new UserService(container.userRepository, container.events),
    )
    this.container.register(
      "irisApiService",
      new IrisApiService(
        this.irisApiKey,
        this.botId,
        container.irisEventsRepository,
        container.events,
      ),
    )
    this.container.register(
      "walletService",
      new WalletService(
        container.walletRepository,
        container.walletTransactionRepository,
        this.container.getServices().irisApiService,
        container.events,
        this.container.getServices().settingsService,
      ),
    )

    // last
    this.container.register(
      "notificationService",
      new NotificationService(
        container.events,
        this.client,
        this.container.getServices().userService,
      ),
    )
  }

  initPrimaryServices() {
    this.container.register("lock", new LockService())
    // @ts-ignore
    this.container.register("events", new EventService<LocalEvents>())
    this.container.register("cache", new MemoryCache())
  }
}
