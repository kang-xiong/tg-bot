import type { User } from "@prisma/client"
import { escapeHtml } from "../../utils/escape-html.js"

export function userView(
  user: User,
  parse_mode: "HTML" | "MarkdownV2" = "HTML",
) {
  if (parse_mode === "HTML") {
    return user.username
      ? `<a href="t.me/${user.username}">${escapeHtml(user.firstName + (user.lastName ? ` ${user.lastName}` : ""))}</a>`
      : `<a href="tg://user?id=${user.id}">${escapeHtml(user.firstName + (user.lastName ? ` ${user.lastName}` : ""))}</a>`
  } else {
    return user.username
      ? `[${escapeHtml(user.firstName + (user.lastName ? ` ${user.lastName}` : ""))}](t.me/${user.username})`
      : `[${escapeHtml(user.firstName + (user.lastName ? ` ${user.lastName}` : ""))}](tg://user?id=${user.id})`
  }
}
