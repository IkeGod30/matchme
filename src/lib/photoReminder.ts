// Remembers, for the current sign-in, that a seeker closed the photo reminder. Signing in again
// (log-in, sign-up, password reset) or out forgets it, so the reminder shows at every sign-in.

const PREFIX = 'mmh.photoReminder.'

/** Which reminder applies: no photos at all, or some but fewer than recommended. */
const reminderCase = (count: number) => (count === 0 ? 'none' : 'few')

/** True if the seeker already closed this reminder since signing in. */
export function seenThisSession(profileId: string, count: number): boolean {
  try {
    return sessionStorage.getItem(PREFIX + profileId) === reminderCase(count)
  } catch {
    return false
  }
}

export function rememberSeen(profileId: string, count: number): void {
  try {
    sessionStorage.setItem(PREFIX + profileId, reminderCase(count))
  } catch {
    // Without storage it simply shows again next time.
  }
}

/** Called on every sign-in and sign-out, so the next sign-in shows the reminder again. */
export function forgetPhotoReminders(): void {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith(PREFIX)) sessionStorage.removeItem(key)
    }
  } catch {
    // Nothing stored, nothing to forget.
  }
}
