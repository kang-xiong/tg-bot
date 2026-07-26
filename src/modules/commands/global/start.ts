import { Command } from "../../../core/Router.js"
import type { Message } from "@effect-ak/tg-bot-api"
import { restoreEmojiTags } from "../../../utils/premium-emoji-format.js"

export default new Command(
  {
    id: "start",
    names: ["/start", "/help"],
    cooldown: 3,
    chatTypes: ["private"],
    usage: ["$name", "$name *"],
    args: [],
  },
  async (ctx) => {
    const argsFromUpdate = (ctx.fullUpdate as Message)
      .text!.split(/ +/g)[1]
      ?.split("-")
    if (!argsFromUpdate) {
      await ctx.sender.replyTo()
        .sendRichText(`<h1>{e:hello} Добро пожаловать!</h1>

Здесь вы можете поддерживать авторов {e:sweets} и получать донаты на свою страницу
<hr>
<b>Основные команды:</b>
<br><br>
{e:balance} <code>баланс</code> — посмотреть баланс, пополнить или вывести средства
<br><br>
{e:search} <code>поиск @username</code> — найти страницу автора по его Telegram-имени
<br><br>
{e:new} <code>/newpage</code> — создать собственную страницу для получения донатов
<br><br>
{e:new} <code>/page</code> — открыть свою страницу
<hr>
<b>Как это работает?</b>
<ol>
<li>Создайте страницу командой /newpage</li>
<li>Получите свою ссылку и делитесь ей</li>
<li>Пользователи смогут быстро находить вас и отправлять донаты</li>
</ol>
<br><br>
<i>Все остальные действия доступны через удобные кнопки в интерфейсе бота</i>

{e:sparkles} Приятного использования!`)

      return
    }
    if (argsFromUpdate?.[0]?.startsWith("_")) {
      argsFromUpdate[0] = argsFromUpdate[0].slice(1)
    } else {
      // argsFromUpdate.unshift("cp")
    }
    ctx.message!.text = argsFromUpdate.join(" ")
    ctx.formatedText = restoreEmojiTags(ctx.message!.text, [])
    ctx.bot.events.emit("message", ctx)
  },
)
