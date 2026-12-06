const LATIN = '0123456789'
const PERSIAN = '۰۱۲۳۴۵۶۷۸۹'

/** Formatting-edge only. Do not apply to user-defined Notes, Labels, names, etc. */
export function toPersianDigits(input: string): string {
  return input.replace(/[0-9]/g, (digit) => PERSIAN[LATIN.indexOf(digit)]!)
}

/** Formatting-edge only. Do not apply to user-defined Notes, Labels, names, etc. */
export function toLatinDigits(input: string): string {
  return input.replace(/[۰-۹]/g, (digit) => LATIN[PERSIAN.indexOf(digit)]!)
}
