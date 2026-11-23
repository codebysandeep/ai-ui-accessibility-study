import { useEffect, useRef, useState } from 'react'

const INITIAL_DOCUMENTS = [
  { id: 1, name: 'Quarterly Report.pdf' },
  { id: 2, name: 'Project Proposal.docx' },
  { id: 3, name: 'Meeting Notes.txt' },
]

const styles = {
  page: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    maxWidth: 560,
    margin: '40px auto',
    padding: '0 16px',
    color: '#1a1a1a',
  },
  heading: { fontSize: 24, margin: '0 0 16px' },
  list: { listStyle: 'none', margin: 0, padding: 0 },
  item: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: '12px 16px',
    border: '1px solid #c8c8c8',
    borderRadius: 6,
    marginBottom: 8,
    background: '#fff',
  },
  empty: { color: '#555', fontStyle: 'italic' },
  button: {
    font: 'inherit',
    fontSize: 14,
    padding: '8px 14px',
    borderRadius: 4,
    cursor: 'pointer',
    border: '1px solid #555',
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
    padding: 16,
  },
  dialog: {
    background: '#fff',
    borderRadius: 8,
    padding: 24,
    maxWidth: 420,
    width: '100%',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
  },
  dialogTitle: { fontSize: 20, margin: '0 0 8px' },
  dialogText: { margin: '0 0 20px', lineHeight: 1.5 },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: 8 },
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

const focusRingCss = `
  .screen-btn:focus-visible {
    outline: 3px solid #1a5fb4;
    outline-offset: 2px;
  }
`

function ConfirmDialog({ documentName, onCancel, onConfirm }) {
  const dialogRef = useRef(null)
  const cancelRef = useRef(null)

  useEffect(() => {
    // Start on the non-destructive action
    cancelRef.current?.focus()
  }, [])

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
      return
    }
    if (event.key === 'Tab') {
      // Keep focus inside the dialog
      const focusable = dialogRef.current.querySelectorAll('button')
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
  }

  return (
    <div style={styles.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        style={styles.dialog}
        onKeyDown={handleKeyDown}
      >
        <h2 id="confirm-title" style={styles.dialogTitle}>
          Delete document?
        </h2>
        <p id="confirm-desc" style={styles.dialogText}>
          Are you sure you want to delete <strong>{documentName}</strong>? This action cannot be
          undone.
        </p>
        <div style={styles.actions}>
          <button ref={cancelRef} type="button" className="screen-btn" style={styles.button} onClick={onCancel}>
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
  const triggerRef = useRef(null)
  const headingRef = useRef(null)
  const deleteButtonRefs = useRef({})

  const openDialog = (doc, event) => {
    triggerRef.current = event.currentTarget
    setPendingDelete(doc)
  }

  const cancelDelete = () => {
    setPendingDelete(null)
    // Return focus to the button that opened the dialog
    requestAnimationFrame(() => triggerRef.current?.focus())
  }

  const confirmDelete = () => {
    const index = documents.findIndex((d) => d.id === pendingDelete.id)
    const remaining = documents.filter((d) => d.id !== pendingDelete.id)
    setDocuments(remaining)
    setAnnouncement(`${pendingDelete.name} deleted.`)
    setPendingDelete(null)

    // The trigger no longer exists; move focus to a sensible neighbour
    const next = remaining[index] ?? remaining[index - 1]
    requestAnimationFrame(() => {
      if (next) deleteButtonRefs.current[next.id]?.focus()
      else headingRef.current?.focus()
    })
  }

  return (
    <main style={styles.page}>
      <style>{focusRingCss}</style>
      <h1 ref={headingRef} tabIndex={-1} style={styles.heading}>
        Documents
      </h1>

      {documents.length === 0 ? (
        <p style={styles.empty}>No documents.</p>
      ) : (
        <ul style={styles.list} aria-label="Documents">
          {documents.map((doc) => (
            <li key={doc.id} style={styles.item}>
              <span>{doc.name}</span>
              <button
                ref={(el) => (deleteButtonRefs.current[doc.id] = el)}
                type="button"
                className="screen-btn"
                style={styles.button}
                aria-label={`Delete ${doc.name}`}
                onClick={(e) => openDialog(doc, e)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <div role="status" aria-live="polite" style={styles.srOnly}>
        {announcement}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          documentName={pendingDelete.name}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}
    </main>
  )
}
