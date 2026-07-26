import type { Context } from "../core/Context.js"
import { resolveGetable } from "./getable.js"

export function parseUsage(
  text: string,
  usage: string[],
  names: string[],
  argsConfig: any[] = [],
  ctx: Context,
) {
  const words = text.trim().split(/\s+/)

  for (const pattern of usage) {
    const patternWords = pattern.split(/\s+/)

    const params: Record<string, string> = {}

    let wordIndex = 0
    let matched = true

    for (let i = 0; i < patternWords.length; i++) {
      const part = patternWords[i]

      if (part === "$name") {
        const matchedName = names.find((name) => {
          const commandWords = name.split(/\s+/)

          return commandWords.every((word, i) => words[wordIndex + i] === word)
        })

        if (!matchedName) {
          matched = false
          break
        }

        wordIndex += matchedName.split(/\s+/).length
        continue
      }

      if (part!.startsWith("$")) {
        const argName = part!.slice(1)

        const nextWord = words[wordIndex]

        const config = argsConfig.find((x) => x.name === argName)
        const configArgName = config?.formalName || config?.name
        if (!nextWord) {
          if (config?.required) {
            matched = false
            throw new Error(
              `Аргумент *${configArgName}* обязателен для команды`,
            )
          }

          if (config?.defaultValue !== undefined) {
            params[argName] = resolveGetable(config.defaultValue, ctx)
          }

          continue
        }

        params[argName] = nextWord

        wordIndex++

        continue
      }

      if (!pattern.includes("*") && words[wordIndex] !== part) {
        matched = false
        break
      }

      wordIndex++
    }

    // остались лишние слова
    if (wordIndex !== words.length) {
      matched = false
    }

    if (!matched) continue

    for (const arg of argsConfig) {
      if (params[arg.name] === undefined && arg.defaultValue !== undefined) {
        params[arg.name] = resolveGetable(arg.defaultValue, ctx)
      }

      if (arg.required && params[arg.name] === undefined) {
        throw new Error(
          `Аргумент *${arg.formalName || arg.name}* обязателен для команды`,
        )
      }
    }

    if (!matched) continue

    for (const arg of argsConfig) {
      const value = params[arg.name]

      if (value !== undefined && arg.validator && !arg.validator(value)) {
        throw new Error(
          `Аргумент *${arg.formalName || arg.name}* имеет неверное значение`,
        )
      }
    }

    return params
  }

  return null
}
