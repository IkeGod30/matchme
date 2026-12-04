import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { RECOMMENDED_PHOTOS } from '../../config'
import { rememberSeen, seenThisSession } from '../../lib/photoReminder'

interface PhotoReminderProps {
  profileId: string
  /** How many photos the seeker has now (fewer than RECOMMENDED_PHOTOS). */
  count: number
  onAddPhotos: () => void
}

/**
 * A short notice for seekers with fewer than RECOMMENDED_PHOTOS photos, shown at each sign-in
 * (and again if they go from some photos to none). "Not now" keeps it closed until they sign in again.
 */
export function PhotoReminder({ profileId, count, onAddPhotos }: PhotoReminderProps) {
  const [open, setOpen] = useState(() => !seenThisSession(profileId, count))
  if (!open) return null
  return (
    <ReminderDialog
      count={count}
      onClose={() => {
        rememberSeen(profileId, count)
        setOpen(false)
      }}
      onAddPhotos={onAddPhotos}
    />
  )
}

function ReminderDialog({ count, onClose, onAddPhotos }: { count: number; onClose: () => void; onAddPhotos: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const addPhotos = useRef(false)

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  // A tap on the dimmed backdrop (the dialog element itself, outside its content) closes it.
  function onClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) dialogRef.current.close()
  }

  function handleClose() {
    onClose()
    if (addPhotos.current) onAddPhotos()
  }

  const none = count === 0
  return (
    <dialog
      ref={dialogRef}
      className="photo-reminder"
      aria-labelledby="photo-reminder-title"
      onClose={handleClose}
      onClick={onClick}
    >
      <div className="photo-reminder-icon" aria-hidden="true">
        📷
      </div>
      <h2 id="photo-reminder-title">{none ? 'Add photos to your profile' : 'Add more photos'}</h2>
      {none ? (
        <p>
          People looking for a partner are unlikely to agree to a match without first seeing some pictures. Upload at
          least {RECOMMENDED_PHOTOS} good, original photos of yourself to attract interest.
        </p>
      ) : (
        <>
          <p>
            The more photos you have on your profile, the easier it is to attract interest from potential partners. Add
            at least {RECOMMENDED_PHOTOS} good, original photos of yourself.
          </p>
          <p className="muted small">
            You have {count} of {RECOMMENDED_PHOTOS} recommended photos.
          </p>
        </>
      )}
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={() => dialogRef.current?.close()}>
          Not now
        </button>
        <button
          type="button"
          className="btn primary"
          autoFocus
          onClick={() => {
            addPhotos.current = true
            dialogRef.current?.close()
          }}
        >
          Add photos
        </button>
      </div>
    </dialog>
  )
}
