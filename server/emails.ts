import type { Email } from './mailer.ts'

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

function layout(body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#fbf7f5;font-family:Segoe UI,Arial,sans-serif;color:#241c1f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:480px;background:#fff;border-radius:14px;padding:28px">
<tr><td style="font-size:18px;font-weight:700;padding-bottom:16px"><span style="color:#d6336c">&#9829;</span> MatchMeHub</td></tr>
<tr><td style="font-size:15px;line-height:1.55">${body}</td></tr>
</table></td></tr></table></body></html>`
}

export function passwordResetEmail(to: string, link: string): Email {
  return {
    to,
    subject: 'Reset your MatchMeHub password',
    text: [
      'Hello,',
      '',
      'We received a request to reset the password for your MatchMeHub account.',
      'Open this link to choose a new password (it expires in 1 hour and works once):',
      '',
      link,
      '',
      'If you didn’t ask for this, you can ignore this email — your password won’t change.',
      '',
      '— MatchMeHub',
    ].join('\n'),
    html: layout(`<p>Hello,</p>
<p>We received a request to reset the password for your MatchMeHub account.</p>
<p style="padding:8px 0"><a href="${escape(link)}" style="background:#d6336c;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;display:inline-block">Choose a new password</a></p>
<p style="color:#6f6266;font-size:13px">This link expires in 1 hour and can be used once. If the button doesn’t work, copy this address into your browser:<br><a href="${escape(link)}" style="color:#b02457;word-break:break-all">${escape(link)}</a></p>
<p style="color:#6f6266;font-size:13px">If you didn’t ask for this, you can ignore this email — your password won’t change.</p>`),
  }
}

export function matchmakerInviteEmail(to: string, link: string, inviter: string): Email {
  return {
    to,
    subject: `${inviter} invited you to join MatchMeHub as a matchmaker`,
    text: [
      'Hello,',
      '',
      `${inviter} has invited you to join the MatchMeHub matchmaking team.`,
      'Open this link to create your matchmaker account (it expires in 7 days and works once):',
      '',
      link,
      '',
      '— MatchMeHub',
    ].join('\n'),
    html: layout(`<p>Hello,</p>
<p><strong>${escape(inviter)}</strong> has invited you to join the MatchMeHub matchmaking team.</p>
<p style="padding:8px 0"><a href="${escape(link)}" style="background:#d6336c;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;display:inline-block">Create my matchmaker account</a></p>
<p style="color:#6f6266;font-size:13px">This link expires in 7 days and can be used once. If the button doesn’t work, copy this address into your browser:<br><a href="${escape(link)}" style="color:#b02457;word-break:break-all">${escape(link)}</a></p>`),
  }
}

export function matchmakerApplicationEmail(to: string, applicant: string, dashboardLink: string): Email {
  return {
    to,
    subject: `New matchmaker application from ${applicant}`,
    text: [
      'Hello,',
      '',
      `${applicant} has applied to join the MatchMeHub matchmaking team.`,
      'Review the application in Dashboard → Team and approve or decline it:',
      '',
      dashboardLink,
      '',
      '— MatchMeHub',
    ].join('\n'),
    html: layout(`<p>Hello,</p>
<p><strong>${escape(applicant)}</strong> has applied to join the MatchMeHub matchmaking team.</p>
<p>Review the application in <strong>Dashboard → Team</strong> and approve or decline it.</p>
<p style="padding:8px 0"><a href="${escape(dashboardLink)}" style="background:#d6336c;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;display:inline-block">Open MatchMeHub</a></p>`),
  }
}

export function applicationDecisionEmail(to: string, name: string, approved: boolean, link: string): Email {
  const subject = approved ? 'You’re now a MatchMeHub matchmaker' : 'Your MatchMeHub matchmaker application'
  const message = approved
    ? 'Good news — your application to join the MatchMeHub matchmaking team has been approved. Log in to start taking on requests.'
    : 'Thank you for applying to join the MatchMeHub matchmaking team. We’re not able to approve your application at this time, and your account has been removed.'
  return {
    to,
    subject,
    text: [`Hello ${name},`, '', message, ...(approved ? ['', link] : []), '', '— MatchMeHub'].join('\n'),
    html: layout(`<p>Hello ${escape(name)},</p><p>${escape(message)}</p>${
      approved
        ? `<p style="padding:8px 0"><a href="${escape(link)}" style="background:#d6336c;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;display:inline-block">Log in to MatchMeHub</a></p>`
        : ''
    }`),
  }
}

export function passwordChangedEmail(to: string): Email {
  return {
    to,
    subject: 'Your MatchMeHub password was changed',
    text: [
      'Hello,',
      '',
      'The password for your MatchMeHub account was just changed, and you were signed out on other devices.',
      '',
      'If this wasn’t you, reset your password straight away using “Forgot your password?” on the login page, and contact us.',
      '',
      '— MatchMeHub',
    ].join('\n'),
    html: layout(`<p>Hello,</p>
<p>The password for your MatchMeHub account was just changed, and you were signed out on other devices.</p>
<p style="color:#6f6266;font-size:13px">If this wasn’t you, reset your password straight away using “Forgot your password?” on the login page, and contact us.</p>`),
  }
}

export function superUserWelcomeEmail(to: string, link: string): Email {
  return {
    to,
    subject: 'You’re now a MatchMeHub super user',
    text: [
      'Hello,',
      '',
      'You’ve been given super-user access to MatchMeHub, where you manage seeker and matchmaker accounts.',
      'This is a separate account from any other MatchMeHub account you have. Open this link to choose its password',
      '(it expires in 1 hour and works once — after that, use “Forgot your password?” on the admin log-in):',
      '',
      link,
      '',
      '— MatchMeHub',
    ].join('\n'),
    html: layout(`<p>Hello,</p>
<p>You’ve been given <strong>super-user access</strong> to MatchMeHub, where you manage seeker and matchmaker accounts. This is a separate account from any other MatchMeHub account you have.</p>
<p style="padding:8px 0"><a href="${escape(link)}" style="background:#d6336c;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;display:inline-block">Choose my password</a></p>
<p style="color:#6f6266;font-size:13px">This link expires in 1 hour and can be used once — after that, use “Forgot your password?” on the admin log-in. If the button doesn’t work, copy this address into your browser:<br><a href="${escape(link)}" style="color:#b02457;word-break:break-all">${escape(link)}</a></p>`),
  }
}

/** To the assigned matchmaker when a Nigerian seeker says they've paid by bank transfer. */
export function bankTransferReportedEmail(
  to: string,
  details: { seeker: string; match: string; amount: string; reference: string; bank: string; link: string },
): Email {
  const { seeker, match, amount, reference, bank, link } = details
  const intro = `${seeker} says they've paid ${amount} by bank transfer to confirm their match with ${match}.`
  const check = `Check the ${bank} account statement for a payment of ${amount} with the reference ${reference}, then open the request and choose "Confirm payment received" (or "Not received").`
  return {
    to,
    subject: `Bank transfer to confirm: ${reference}`,
    text: ['Hello,', '', intro, '', check, '', link, '', '— MatchMeHub'].join('\n'),
    html: layout(`<p>Hello,</p>
<p>${escape(intro)}</p>
<p style="font-size:20px;font-weight:700;letter-spacing:0.08em">${escape(reference)}</p>
<p>${escape(check)}</p>
<p style="padding:8px 0"><a href="${escape(link)}" style="background:#d6336c;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;display:inline-block">Open the backoffice</a></p>`),
  }
}

/** One-time notice to members already featured when Featured cards started showing all their photos. */
export function featuredPhotosNoticeEmail(to: string, name: string, link: string): Email {
  const hello = name ? `Hello ${name},` : 'Hello,'
  const change =
    'Your profile is featured publicly on MatchMeHub. Featured cards now show all the photos in your profile, not only your main photo, so anyone visiting the Featured members page can see them.'
  const choice =
    'If you’d rather not, you can remove photos from your profile or switch your profile to “Private and confidential” at any time. Your age, contact details, body details, preferences, religion and race stay private as before.'
  return {
    to,
    subject: 'Your featured profile now shows all your photos',
    text: [hello, '', change, '', choice, '', link, '', '— MatchMeHub'].join('\n'),
    html: layout(`<p>${escape(hello)}</p>
<p>${escape(change)}</p>
<p>${escape(choice)}</p>
<p style="padding:8px 0"><a href="${escape(link)}" style="background:#d6336c;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;display:inline-block">Review my profile</a></p>`),
  }
}
