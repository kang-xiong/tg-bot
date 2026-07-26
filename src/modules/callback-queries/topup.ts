import ms from "ms"
import { CUSTOM_EMOJI } from "../../constants/premium-emoji.js"
import { CallbackQueryCommand } from "../../core/CallbackRouter.js"
import { MessageCollectorService } from "../../services/message-collector.service.js"
import { ArgValidator } from "../checkers/validation.js"

export default new CallbackQueryCommand(
  {
    id: "topup",
    args: [],
    chat_types: ["private"],
    cooldown: 1,
  },
  async (ctx) => {
    const message = await ctx.sender
      .keyboardText(
        [
          [
            { text: "1", icon_custom_emoji_id: CUSTOM_EMOJI.sweets },
            { text: "5", icon_custom_emoji_id: CUSTOM_EMOJI.sweets },
            { text: "10", icon_custom_emoji_id: CUSTOM_EMOJI.sweets },
          ],
          [
            { text: "25", icon_custom_emoji_id: CUSTOM_EMOJI.sweets },
            { text: "50", icon_custom_emoji_id: CUSTOM_EMOJI.sweets },
            { text: "100", icon_custom_emoji_id: CUSTOM_EMOJI.sweets },
          ],
          [
            { text: "200", icon_custom_emoji_id: CUSTOM_EMOJI.sweets },
            { text: "500", icon_custom_emoji_id: CUSTOM_EMOJI.sweets },
            { text: "1000", icon_custom_emoji_id: CUSTOM_EMOJI.sweets },
          ],
          [
            {
              text: "Отмена",
              icon_custom_emoji_id: CUSTOM_EMOJI.cross,
              style: "danger",
            },
          ],
        ],
        { one_time_keyboard: false },
      )
      .sendRichText(
        `<h1>На сколько ирисок хотим пополниться?</h1>
      <hr>
      <i>Напишите вашу сумму или выберите из нижних вариантов</i>`,
      )

    const amount = await MessageCollectorService.awaitable({
      ctx,
      timeout: ms("5m"),
      on: (ctx) => {
        ctx.sender.deleteContextMessageAfter()
        return Math.floor(+ctx.message!.text!)
      },
      filter: (ctx) => ArgValidator.number(1, Infinity)(ctx.message?.text!),
      onEnd: () => {
        if (message) ctx.sender.deleteMessage(message?.message_id)
      },
    })

    await ctx.sender.keyboard([
      [
        {
          text: "Перейти к Ириске",
          url: `telegram.me/iris_black_bot?start=give_bot${process.env.BOT_ID}_${amount}`,
          icon_custom_emoji_id: CUSTOM_EMOJI.sweets,
        },
      ],
    ]).sendRichText(`<h3>Перейдите в личные сообщения с Ириской по кнопке</h3>
        И подтвердите пополнение!
        <ul><li>Пополнить нужно только <b>ириски</b></li>
        <li>Очки доната бот не возвращает, пополняйтесь без них</li></ul>`)
  },
)
