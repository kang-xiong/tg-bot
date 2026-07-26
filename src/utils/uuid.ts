import ShortUniqueId from "short-unique-id"

export default function (length: number): string {
  const generator = new ShortUniqueId({ length })
  return generator.rnd()
}
