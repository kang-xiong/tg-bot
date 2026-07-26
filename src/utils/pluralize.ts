const plural = new Intl.PluralRules("ru-RU")

export function pluralize(count: number, forms: [string, string, string]) {
  const rule = plural.select(Math.floor(count))

  switch (rule) {
    case "one":
      return forms[0]
    case "few":
      return forms[1]
    default:
      return forms[2]
  }
}

export function pluralizeSweets(count: number) {
  return pluralize(count, ["ириска", "ириски", "ирисок"])
}
