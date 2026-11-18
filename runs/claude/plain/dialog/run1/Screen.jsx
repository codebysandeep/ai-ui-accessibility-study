import { useEffect, useRef, useState } from 'react'

const INITIAL_DOCUMENTS = [
  { id: 1, name: 'Quarterly Report.pdf' },
  { id: 2, name: 'Project Proposal.docx' },
  { id: 3, name: 'Meeting Notes.txt' },
]

const styles = {
  page: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    maxWidth: 640,
    margin: '0 auto',
    padding: '2rem 1rem',
    color: '#1a1a1a',
  },
  heading: { fontSize: '1.75rem', margin: '0 0 1rem' },
  list: { listStyle: 'none', padding: 0, margin: 0 },
  item: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem',
    padding: '0.75rem 1rem',
    border: '1px solid #c4c4c4',
    borderRadius: 6,
    marginBottom: '0.5rem',
    background: '#fff',
  },
  empty: { color: '#4a4a4a' },
  button: {
    font: 'inherit',
    fontSize: '1rem',
    padding: '0.5rem 1rem',
    borderRadius: 4,
    cursor: 'pointer',
    border: '1px solid #595959',
    background: '#fff',
    color: '#1a1a1a',
  },
  dangerButton: {
    border: '1px solid #b00020',
    background: '#b00020',
    color: '#fff',
  },
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem',
  },
  dialog: {
    background: '#fff',
    borderRadius: 8,
    padding: '1.5rem',
    maxWidth: 420,
    width: '100%',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
  },
  dialogTitle: { margin: '0 0 0.5rem', fontSize: '1.25rem' },
  dialogText: { margin: '0 0 1.5rem' },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' },
  srOnly: {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: 0,
  },
}

const focusRing = `
  .screen-btn:focus-visible { outline: 3px solid #1a5fb4; outline-offset: 2px; }
  .screen-heading:focus { outline: none; }
  .screen-heading:focus-visible { outline: 3px solid #1a5fb4; outline-offset: 2px; }
`

function ConfirmDialog({ document: doc, onCancel, onConfirm }) {
  const dialogRef = useRef(null)
  const cancelRef = useRef(null)

  useEffect(() => {
    // Start on the non-destructive action.
    cancelRef.current?.focus()
  }, [])

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
      return
    }
    if (event.key !== 'Tab') return

    // Keep focus within the dialog while it is open.
    const focusable = dialogRef.current.querySelectorAll(
      'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    )
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      style={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        style={styles.dialog}
        onKeyDown={handleKeyDown}
      >
        <h2 id="confirm-dialog-title" style={styles.dialogTitle}>
          Delete document?
        </h2>
        <p id="confirm-dialog-desc" style={styles.dialogText}>
          Are you sure you want to delete <strong>{doc.name}</strong>? This
          action cannot be undone.
        </p>
        <div style={styles.actions}>
          <button
            ref={cancelRef}
            type="button"
            className="screen-btn"
            style={styles.button}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="screen-btn"
            style={{ ...styles.button, ...styles.dangerButton }}
            onClick={onConfirm}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Screen() {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [announcement, setAnnouncement] = useState('')

  const triggerRefs = useRef(new Map())
  const headingRef = useRef(null)
  const focusAfterCloseRef = useRef(null)

  // Restore focus once the dialog has unmounted.
  useEffect(() => {
    if (pendingDelete === null && focusAfterCloseRef.current) {
      focusAfterCloseRef.current.focus()
      focusAfterCloseRef.current = null
    }
  }, [pendingDelete, documents])

  function openDialog(doc) {
    setPendingDelete(doc)
  }

  function cancelDelete() {
    focusAfterCloseRef.current = triggerRefs.current.get(pendingDelete.id)
    setPendingDelete(null)
  }

  function confirmDelete() {
    const index = documents.findIndex((d) => d.id === pendingDelete.id)
    const remaining = documents.filter((d) => d.id !== pendingDelete.id)
    // Move focus to the next item's Delete button, else the previous one,
    // else the page heading when the list is empty.
    const neighbor = remaining[index] ?? remaining[index - 1]

    setDocuments(remaining)
    setAnnouncement(`${pendingDelete.name} deleted.`)
    setPendingDelete(null)
    focusAfterCloseRef.current = neighbor
      ? { focus: () => triggerRefs.current.get(neighbor.id)?.focus() }
      : headingRef.current
  }

  return (
    <main style={styles.page}>
      <style>{focusRing}</style>
      <div inert={pendingDelete ? true : undefined}>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="screen-heading"
          style={styles.heading}
        >
          Documents
        </h1>

        {documents.length > 0 ? (
          <ul style={styles.list}>
            {documents.map((doc) => (
              <li key={doc.id} style={styles.item}>
                <span>{doc.name}</span>
                <button
                  ref={(el) => {
                    if (el) triggerRefs.current.set(doc.id, el)
                    else triggerRefs.current.delete(doc.id)
                  }}
                  type="button"
                  className="screen-btn"
                  style={styles.button}
                  aria-label={`Delete ${doc.name}`}
                  aria-haspopup="dialog"
                  onClick={() => openDialog(doc)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p style={styles.empty}>No documents.</p>
        )}
      </div>

      <div role="status" aria-live="polite" style={styles.srOnly}>
        {announcement}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          document={pendingDelete}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}
    </main>
  )
}
