// One-time notice: Featured cards now show all of a member's photos, not only the main one.
// Emails every featured member (not suspended, not a sample member) who has more than one photo,
// and marks them so running it again emails no one twice.
//
//   npm run notify-featured-photos
//   npm run notify-featured-photos -- --target production   (on the hosted database, from .env.production)
//
// Without SMTP settings the emails are printed and saved to server/data/outbox/, as usual.

import './target-env.ts'

const { migrate } = await import('./migrate.ts')
await migrate()
const { all, client, run } = await import('./db.ts')
const { featuredPhotosNoticeEmail } = await import('./emails.ts')
const { APP_URL } = await import('./http.ts')
const { sendEmail } = await import('./mailer.ts')

const members = await all<{ user_id: string; email: string; data: string }>(
  `SELECT p.user_id, u.email, p.data FROM profiles p JOIN users u ON u.id = p.user_id
   WHERE p.public_listing = 1 AND p.is_demo = 0 AND u.role = 'seeker'
     AND u.suspended_at IS NULL AND u.featured_photos_notified_at IS NULL
     AND (SELECT COUNT(*) FROM profile_photos g WHERE g.profile_id = p.id) > 1`,
)

let sent = 0
let failed = 0
for (const m of members) {
  const name = (JSON.parse(m.data) as { name?: string }).name ?? ''
  try {
    await sendEmail(featuredPhotosNoticeEmail(m.email, name, `${APP_URL}/`))
    await run('UPDATE users SET featured_photos_notified_at = ? WHERE id = ?', Date.now(), m.user_id)
    sent++
  } catch (error) {
    failed++
    console.error(`Could not email ${m.email}:`, error instanceof Error ? error.message : error)
  }
}

console.log(`Featured photos notice: emailed ${sent} member(s)${failed ? `, ${failed} failed (run again to retry)` : ''}.`)
client.close()
