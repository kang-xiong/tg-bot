const ESCAPE_REGEX = /([\\_*[\]()~`>#+\-=|{}.!])/g

export function escapeMarkdown(text: string): string {
  return text.replace(ESCAPE_REGEX, "\\$&")
}
