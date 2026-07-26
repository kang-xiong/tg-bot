import { Bot } from "./core/Bot.js"

const bot = new Bot(
  process.env.TOKEN!,
  process.env.IRIS_API_KEY!,
  process.env.BOT_ID!,
)

process.on("unhandledRejection", (reason, promise) => {
  console.error(reason, promise)
})
