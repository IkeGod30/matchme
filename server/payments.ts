import { randomInt } from 'node:crypto'
import { BANK_TRANSFER } from '../src/config.ts'
import { get } from './db.ts'
import { bankTransferReportedEmail } from './emails.ts'
import { APP_URL } from './http.ts'
import { sendEmailInBackground } from './mailer.ts'

// Bank transfers (members in Nigeria): a reference the seeker puts in the transfer description,
// which their matchmaker looks for on the account statement before confirming the payment.

/** No 0/O, 1/I/L or 5/S, so the reference can't be misread or mistyped. */
const ALPHABET = 'ABCDEFGHJKMNPQRTUVWXYZ2346789'

/** A new payment reference, e.g. MMH-7K3P9Q. */
export function newTransferRef(): string {
  let code = ''
  for (let i = 0; i < 6; i++) code += ALPHABET[randomInt(ALPHABET.length)]
  return `MMH-${code}`
}

/** True if what the seeker typed is their reference, ignoring case, spaces and dashes. */
export function sameTransferRef(typed: string, reference: string): boolean {
  const normal = (s: string) => s.replace(/[\s-]/g, '').toUpperCase()
  return normal(typed) === normal(reference)
}

/** Tells the request's matchmaker there's a transfer to look for. Unassigned requests show it in the queue. */
export async function emailTransferReported(
  matchmakerId: string | undefined,
  details: { seeker: string; matchId: string; amount: string; reference: string },
): Promise<void> {
  if (!matchmakerId) return
  const matchmaker = await get<{ email: string }>(
    `SELECT email FROM users WHERE id = ? AND role = 'matchmaker' AND suspended_at IS NULL`,
    matchmakerId,
  )
  if (!matchmaker) return
  const match = await get<{ data: string }>('SELECT data FROM profiles WHERE id = ?', details.matchId)
  const matchName = match ? ((JSON.parse(match.data) as { name?: string }).name ?? 'their match') : 'their match'
  sendEmailInBackground(
    bankTransferReportedEmail(matchmaker.email, {
      seeker: details.seeker,
      match: matchName,
      amount: details.amount,
      reference: details.reference,
      bank: BANK_TRANSFER.bank,
      link: `${APP_URL}/matchmaker`,
    }),
    'bank transfer',
  )
}
