import { useEffect, useRef, useState, type FormEvent } from 'react'
import { feeFor, formatFee, formatMoney, isNigerian } from '../../config'
import { actions, type BankTransferDetails } from '../../lib/store'
import type { Profile, Proposal } from '../../types'
import { Portrait } from '../shared/Portrait'

interface PaymentDialogProps {
  requestId: string
  proposal: Proposal
  /** The seeker paying: decides the fee and, in Nigeria, the bank-transfer option. */
  me: Profile
  match: Profile
  onClose: () => void
}

type Phase = 'choose' | 'card' | 'processing' | 'paid' | 'bank' | 'bank-confirm' | 'bank-sent'

/**
 * Confirms a mutual match by paying for it. Members in Nigeria choose between direct bank transfer
 * (to the account in BANK_TRANSFER, with a generated reference that their matchmaker confirms on the
 * statement) and card. Everyone else pays by card.
 *
 * Card is a PLACEHOLDER: no card details are collected and nothing is charged — the server only
 * records a test reference (POST /api/seeker/proposals/:id/pay). Swap in a real provider (e.g.
 * Paystack, Flutterwave or Stripe Checkout) and verify payment server-side.
 */
export function PaymentDialog({ requestId, proposal, me, match, onClose }: PaymentDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const nigerian = isNigerian(me)
  const fee = feeFor(me)
  // Someone who already chose bank transfer goes straight back to the same details and reference.
  const [phase, setPhase] = useState<Phase>(
    !nigerian ? 'card' : proposal.transferReportedAt ? 'bank-sent' : proposal.transferRef ? 'bank' : 'choose',
  )
  const [cardRef, setCardRef] = useState('')
  const [bank, setBank] = useState<BankTransferDetails | null>(null)

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  useEffect(() => {
    if (phase !== 'bank' || bank) return
    let cancelled = false
    void actions.startBankTransfer(proposal.id).then((details) => {
      if (cancelled) return
      if (details) setBank(details)
      else setPhase('choose')
    })
    return () => {
      cancelled = true
    }
  }, [phase, bank, proposal.id])

  const close = () => dialogRef.current?.close()

  async function payByCard() {
    setPhase('processing')
    const ref = await actions.recordPayment(requestId, proposal.id)
    if (ref) {
      setCardRef(ref)
      setPhase('paid')
    } else {
      setPhase('card')
    }
  }

  const header = (
    <header className="pay-header">
      <Portrait profile={match} size={64} round />
      <div>
        <h2 id="pay-title">Confirm your match with {match.name}</h2>
        <p className="muted small">You both said yes — this is the only time you pay.</p>
      </div>
    </header>
  )

  const total = (
    <dl className="pay-lines">
      <div>
        <dt>Mutual match fee</dt>
        <dd>{formatFee(fee)}</dd>
      </div>
      <div className="pay-total">
        <dt>Total due today</dt>
        <dd>{formatFee(fee)}</dd>
      </div>
    </dl>
  )

  return (
    <dialog ref={dialogRef} className="pay-dialog" onClose={onClose} aria-labelledby="pay-title">
      {(phase === 'card' || phase === 'processing') && (
        <div className="test-banner">
          Test mode — card payments aren’t connected yet. No card details are collected and nothing is charged.
        </div>
      )}

      {phase === 'choose' && (
        <>
          {header}
          {total}
          <fieldset className="pay-methods">
            <legend className="criteria-title">How would you like to pay?</legend>
            <button type="button" className="pay-method" onClick={() => setPhase('bank')}>
              <strong>Direct bank transfer</strong>
              <span className="muted small">
                Transfer {formatFee(fee)} from your bank app with a payment reference we give you. Your matchmaker
                confirms it once it arrives.
              </span>
            </button>
            <button type="button" className="pay-method" onClick={() => setPhase('card')}>
              <strong>Card payment</strong>
              <span className="muted small">Pay {formatFee(fee)} with a debit or credit card.</span>
            </button>
          </fieldset>
          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={close}>
              Not now
            </button>
          </div>
        </>
      )}

      {(phase === 'card' || phase === 'processing') && (
        <>
          {header}
          {total}
          <ul className="pay-includes">
            <li>Your matchmaker shares contact details with you both</li>
            <li>A personal introduction arranged by your matchmaker</li>
            <li>No subscriptions or upfront fees — ever</li>
          </ul>
          <div className="form-actions">
            <button
              type="button"
              className="btn ghost"
              onClick={() => (nigerian ? setPhase('choose') : close())}
              disabled={phase === 'processing'}
            >
              {nigerian ? 'Back' : 'Not now'}
            </button>
            <button type="button" className="btn primary" onClick={payByCard} disabled={phase === 'processing'}>
              {phase === 'processing' ? 'Processing…' : `Simulate payment of ${formatFee(fee)}`}
            </button>
          </div>
        </>
      )}

      {phase === 'paid' && (
        <div className="pay-done">
          <div className="pay-check" aria-hidden="true">
            ✓
          </div>
          <h2 id="pay-title">You’re matched with {match.name}!</h2>
          <p className="muted">
            Payment recorded (test reference <code>{cardRef}</code>). Your matchmaker will be in touch shortly to share
            contact details and arrange your introduction.
          </p>
          <button type="button" className="btn primary" onClick={close}>
            Done
          </button>
        </div>
      )}

      {phase === 'bank' && (
        <>
          <header className="pay-header">
            <div>
              <h2 id="pay-title">Pay by bank transfer</h2>
              <p className="muted small">
                Transfer the amount below from your bank app, using your payment reference as the description.
              </p>
            </div>
          </header>
          {!bank ? (
            <p className="muted">Getting your payment reference…</p>
          ) : (
            <>
              <dl className="bank-details">
                <CopyRow label="Amount" value={formatMoney(bank.amount, bank.currency)} copy={String(bank.amount)} />
                <CopyRow label="Bank" value={bank.bank.bank} />
                <CopyRow label="Account name" value={bank.bank.accountName} />
                <CopyRow label="Account number" value={bank.bank.accountNumber} />
              </dl>
              <div className="bank-reference">
                <span className="criteria-title">Your payment reference</span>
                <CopyRow label="Reference" value={bank.reference} big />
                <p className="small">
                  Enter this <strong>exactly</strong> as the transfer description (narration), so your matchmaker can
                  find your payment. It’s only for this match.
                </p>
              </div>
              {proposal.transferNotFoundAt && (
                <p className="errors small" role="status">
                  Your matchmaker couldn’t find your transfer yet. Check you sent {formatMoney(bank.amount, bank.currency)}{' '}
                  with the reference above, then tell us again — or contact your matchmaker.
                </p>
              )}
            </>
          )}
          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={() => setPhase('choose')}>
              Back
            </button>
            <button type="button" className="btn primary" disabled={!bank} onClick={() => setPhase('bank-confirm')}>
              I’ve made the transfer
            </button>
          </div>
        </>
      )}

      {phase === 'bank-confirm' && bank && (
        <ConfirmTransfer
          proposalId={proposal.id}
          amount={formatMoney(bank.amount, bank.currency)}
          onBack={() => setPhase('bank')}
          onDone={() => setPhase('bank-sent')}
        />
      )}

      {phase === 'bank-sent' && (
        <div className="pay-done">
          <div className="pay-check" aria-hidden="true">
            ✓
          </div>
          <h2 id="pay-title">Thanks — we’ll confirm your payment</h2>
          <p className="muted">
            Your matchmaker will check for your transfer
            {proposal.transferRef || bank ? (
              <>
                {' '}
                (reference <code>{bank?.reference ?? proposal.transferRef}</code>)
              </>
            ) : null}{' '}
            and confirm your match with {match.name} once it arrives — usually within one working day. They’ll then
            share contact details and arrange your introduction.
          </p>
          <button type="button" className="btn primary" onClick={close}>
            Done
          </button>
        </div>
      )}
    </dialog>
  )
}

/** The seeker types their reference back to say they've paid; the server checks it matches. */
function ConfirmTransfer({
  proposalId,
  amount,
  onBack,
  onDone,
}: {
  proposalId: string
  amount: string
  onBack: () => void
  onDone: () => void
}) {
  const [reference, setReference] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await actions.reportBankTransfer(proposalId, reference)
      onDone()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <header className="pay-header">
        <div>
          <h2 id="pay-title">Confirm your transfer</h2>
          <p className="muted small">
            Enter the payment reference you used for your transfer of {amount}. Your matchmaker uses it to find your
            payment.
          </p>
        </div>
      </header>
      <label className="field">
        <span>Payment reference</span>
        <input
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="MMH-…"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          required
          autoFocus
        />
      </label>
      {error && (
        <p className="errors small" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onBack} disabled={busy}>
          Back
        </button>
        <button type="submit" className="btn primary" disabled={busy || !reference.trim()}>
          {busy ? 'Sending…' : 'Confirm transfer'}
        </button>
      </div>
    </form>
  )
}

/** One bank detail with a Copy button. */
function CopyRow({ label, value, copy = value, big = false }: { label: string; value: string; copy?: string; big?: boolean }) {
  const [copied, setCopied] = useState(false)

  async function copyIt() {
    try {
      await navigator.clipboard.writeText(copy)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard blocked: the value is on screen to copy by hand.
    }
  }

  return (
    <div className={big ? 'copy-row big' : 'copy-row'}>
      {!big && <dt>{label}</dt>}
      <dd>
        <span className="copy-value">{value}</span>
        <button type="button" className="btn ghost small-btn" onClick={copyIt} aria-label={`Copy ${label.toLowerCase()}`}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </dd>
    </div>
  )
}
