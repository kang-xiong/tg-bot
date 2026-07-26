import { CUSTOM_EMOJI } from "../constants/premium-emoji.js"

export function getLengthWithoutEmojis(input: string): number {
  return input.replaceAll(/\{e:([\w-]+)\}/g, "1").length
}

export function buildHtmlWithCustomEmojis(
  input: string,
  parseMode: "HTML" | "MarkdownV2",
) {
  return input.replace(/\{e:([\w-]+)\}/g, (_, key) => {
    const id = (CUSTOM_EMOJI as Record<string, string>)[key]
    return parseMode === "MarkdownV2"
      ? `![👍](tg://emoji?id=${id || key})`
      : `<tg-emoji emoji-id="${id || key}">🔥</tg-emoji>`
  })
}

type TgEntity = {
  type: string
  offset: number
  length: number
  custom_emoji_id?: string
}

export function restoreEmojiTags(text: string, entities: TgEntity[]) {
  if (!entities?.length) return text

  // берём только custom_emoji и сортируем с конца
  const emojis = entities
    .filter((e) => e.type === "custom_emoji" && e.custom_emoji_id)
    .sort((a, b) => b.offset - a.offset)

  let result = text

  for (const e of emojis) {
    const start = e.offset
    const end = e.offset + e.length

    result =
      result.slice(0, start) + `{e:${e.custom_emoji_id}}` + result.slice(end)
  }

  return result
}
