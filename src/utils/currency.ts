import type { Currency } from "@prisma/client"
import { CURRENCIES } from "../constants/transactions.js"

export class CurrencyUtils {
  static decimalToBigint(value: string, currency: Currency): bigint {
    const decimals = CURRENCIES[currency].decimals

    const negative = value.startsWith("-")
    const absolute = negative ? value.slice(1) : value

    const [integerPart, fractionPart = ""] = absolute.split(".")

    if (!integerPart?.match(/^\d+$/)) {
      throw new Error("Invalid amount")
    }

    if (!fractionPart.match(/^\d*$/)) {
      throw new Error("Invalid amount")
    }

    // Округление
    let fraction = fractionPart.padEnd(decimals, "0")

    if (fractionPart.length > decimals) {
      const nextDigit = Number(fractionPart[decimals])

      fraction = fraction.slice(0, decimals)

      if (nextDigit >= 5) {
        const rounded = BigInt(fraction || "0") + 1n

        fraction = rounded.toString().padStart(decimals, "0")
      }
    }

    const result =
      BigInt(integerPart) * 10n ** BigInt(decimals) + BigInt(fraction || "0")

    return negative ? -result : result
  }

  static bigintToIntFloored(value: bigint, currency: Currency): number {
    return Math.floor(+this.bigintToDecimal(value, currency))
  }

  static bigintToDecimal(value: bigint, currency: Currency): string {
    const decimals = CURRENCIES[currency].decimals

    const negative = value < 0n

    const absolute = negative ? -value : value

    if (decimals === 0) {
      return `${negative ? "-" : ""}${absolute}`
    }

    const divider = 10n ** BigInt(decimals)

    const integer = absolute / divider

    const fraction = (absolute % divider)
      .toString()
      .padStart(decimals, "0")
      .replace(/0+$/, "")

    return (
      `${negative ? "-" : ""}` +
      integer.toString() +
      (fraction ? `.${fraction}` : "")
    )
  }

  static format(
    value: bigint,
    currency: Currency,
    maxDecimals?: number,
  ): string {
    let result = this.bigintToDecimal(value, currency)

    if (maxDecimals !== undefined && result.includes(".")) {
      const [integer, fraction] = result.split(".")

      result = `${integer}.${fraction?.slice(0, maxDecimals)}`
    }

    return result
  }
}
