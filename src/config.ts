import type { Profile } from './types'

export interface Money {
  amount: number
  /** ISO 4217 code, e.g. 'USD' or 'NGN'. */
  currency: string
}

/** Fee a seeker pays once a match is mutual. Change the amount or currency here. */
export const MATCH_FEE: Money = { amount: 49, currency: 'USD' }

/** The fee for members in Nigeria (see isNigerian), in naira. */
export const NIGERIA_FEE: Money = { amount: 15000, currency: 'NGN' }

/** Seekers with fewer photos than this are reminded to add more (they can add up to 6). */
export const RECOMMENDED_PHOTOS = 3

/** The account Nigerian members pay into by direct bank transfer. */
export const BANK_TRANSFER = {
  bank: 'Guaranty Trust Bank',
  accountName: 'Zillion Services',
  accountNumber: '0043553214',
}

/** Members who live in Nigeria or are Nigerian pay in naira and may pay by bank transfer. */
export function isNigerian(profile: Pick<Profile, 'country' | 'nationality'>): boolean {
  return profile.country === 'Nigeria' || profile.nationality === 'Nigeria'
}

/** The match fee this member pays. */
export function feeFor(profile: Pick<Profile, 'country' | 'nationality'>): Money {
  return isNigerian(profile) ? NIGERIA_FEE : MATCH_FEE
}

export function formatMoney(amount: number, currency = MATCH_FEE.currency): string {
  // narrowSymbol: "₦15,000" and "$49" everywhere, rather than "NGN 15,000" in some browsers.
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatFee(fee: Money = MATCH_FEE): string {
  return formatMoney(fee.amount, fee.currency)
}
