const HTML_ESCAPE_REGEX = /[&<>"']/g

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
  "/": "&#47;",
}

export function escapeHtml(text: string): string {
  return text.replace(
    HTML_ESCAPE_REGEX,
    // @ts-ignore
    (char) => HTML_ENTITIES[char],
  )
}
