type Validator = (value: string) => boolean

export class ArgValidator {
  static number(min: number, max: number): Validator {
    return (value: string) => {
      if (!value) return false
      const num = parseInt(value)
      return !isNaN(num) && Math.floor(num) >= min && Math.floor(num) <= max
    }
  }

  /**
   * username with @ or t.me/username
   */
  static tgUser(): Validator {
    return (value: string) => {
      let text = value.startsWith("@") ? value.replace("@", "") : value
      text = text.includes("t.me/") ? text.split("t.me/")[1]! : text
      text = text?.replaceAll("/", "")
      return !!text && /^[a-zA-Z0-9_]{1,32}$/.test(text || "")
    }
  }

  parseUsername(value: string) {
    let text = value.startsWith("@") ? value.replace("@", "") : value
    text = text.includes("t.me/") ? text.split("t.me/")[1]! : text
    text = text?.replaceAll("/", "")
    return text
  }

  static onlyAllowedChars(value: string) {
    return /^[\p{L}\p{N}\s.,!?'"()><&+\/{}:–—-]+$/u.test(value)
  }
}
