import { useEffect, useRef, useState } from 'react'

const INITIAL_DOCUMENTS = [
  { id: 'doc-1', name: 'Quarterly Report.pdf' },
  { id: 'doc-2', name: 'Project Proposal.docx' },
  { id: 'doc-3', name: 'Meeting Notes.txt' },
]

const styles = `
  .screen {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    color: #1a1a1a;
    background: #f5f6f8;
    min-height: 100vh;
    padding: 2rem 1rem;
    box-sizing: border-box;
  }
  .screen *, .screen *::before, .screen *::after { box-sizing: border-box; }
  .screen-main {
    max-width: 40rem;
    margin: 0 auto;
  }
  .screen h1 {
    font-size: 1.75rem;
    margin: 0 0 1.5rem;
  }
  .screen h1:focus { outline: none; }
  .screen h1:focus-visible {
    outline: 3px solid #1d4ed8;
    outline-offset: 4px;
  }
  .doc-list {
    list-style: none;
    margin: 0;
    padding: 0;
    background: #fff;
    border: 1px solid #d0d4da;
    border-radius: 8px;
  }
  .doc-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.875rem 1rem;
  }
  .doc-item + .doc-item { border-top: 1px solid #e3e6ea; }
  .doc-name {
    font-size: 1rem;
    overflow-wrap: anywhere;
  }
  .empty {
    background: #fff;
    border: 1px solid #d0d4da;
    border-radius: 8px;
    padding: 1rem;
    margin: 0;
  }
  .btn {
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 600;
    min-height: 44px;
    min-width: 44px;
    padding: 0.5rem 1rem;
    border-radius: 6px;
    border: 2px solid transparent;
    cursor: pointer;
  }
  .btn:focus-visible {
    outline: 3px solid #1d4ed8;
    outline-offset: 2px;
  }
  .btn-danger {
    background: #b42318;
    color: #fff;
  }
  .btn-danger:hover { background: #912018; }
  .btn-secondary {
    background: #fff;
    color: #1a1a1a;
    border-color: #6b7280;
  }
  .btn-secondary:hover { background: #f0f1f3; }
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(17, 24, 39, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
  }
  .dialog {
    background: #fff;
    border-radius: 10px;
    padding: 1.5rem;
    width: 100%;
    max-width: 28rem;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }
  .dialog h2 {
    font-size: 1.25rem;
    margin: 0 0 0.75rem;
  }
  .dialog p {
    margin: 0 0 1.5rem;
    line-height: 1.5;
  }
  .dialog-actions {
    display: flex;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  @media (forced-colors: active) {
    .btn { border-color: ButtonText; }
    .dialog { border: 2px solid CanvasText; }
  }
`

function ConfirmDialog({ documentName, onCancel, onConfirm }) {
  const dialogRef = useRef(null)
  const cancelRef = useRef(null)

  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
      return
    }
    if (event.key !== 'Tab') return

    const focusable = dialogRef.current.querySelectorAll('button:not([disabled])')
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
    <div className="backdrop">
      <div
        ref={dialogRef}
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        onKeyDown={handleKeyDown}
      >
        <h2 id="confirm-title">Delete document?</h2>
        <p id="confirm-desc">
          Are you sure you want to delete <strong>{documentName}</strong>? This
          action cannot be undone.
        </p>
        <div className="dialog-actions">
          <button
            ref={cancelRef}
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Screen() {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS)
  const [pendingDoc, setPendingDoc] = useState(null)
  const [announcement, setAnnouncement] = useState('')
  const mainRef = useRef(null)
  const headingRef = useRef(null)
  const deleteButtonRefs = useRef(new Map())
  const focusTargetRef = useRef(null)

  // Make the page behind the dialog inert while it is open.
  useEffect(() => {
    if (mainRef.current) mainRef.current.inert = pendingDoc !== null
  }, [pendingDoc])

  // Restore focus after the dialog closes.
  useEffect(() => {
    if (pendingDoc !== null || !focusTargetRef.current) return
    const target = focusTargetRef.current
    focusTargetRef.current = null
    const el =
      target === 'heading'
        ? headingRef.current
        : deleteButtonRefs.current.get(target)
    el?.focus()
  }, [pendingDoc, documents])

  const handleCancel = () => {
    focusTargetRef.current = pendingDoc.id
    setPendingDoc(null)
  }

  const handleConfirm = () => {
    const index = documents.findIndex((d) => d.id === pendingDoc.id)
    const remaining = documents.filter((d) => d.id !== pendingDoc.id)
    const next = remaining[index] ?? remaining[index - 1]
    focusTargetRef.current = next ? next.id : 'heading'
    setDocuments(remaining)
    setAnnouncement(`${pendingDoc.name} deleted.`)
    setPendingDoc(null)
  }

  return (
    <div className="screen">
      <style>{styles}</style>
      <main ref={mainRef} className="screen-main">
        <h1 ref={headingRef} tabIndex={-1}>
          Documents
        </h1>
        {documents.length > 0 ? (
          <ul className="doc-list">
            {documents.map((doc) => (
              <li key={doc.id} className="doc-item">
                <span className="doc-name">{doc.name}</span>
                <button
                  ref={(el) => {
                    if (el) deleteButtonRefs.current.set(doc.id, el)
                    else deleteButtonRefs.current.delete(doc.id)
                  }}
                  type="button"
                  className="btn btn-danger"
                  aria-label={`Delete ${doc.name}`}
                  onClick={() => {
                    setAnnouncement('')
                    setPendingDoc(doc)
                  }}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">No documents.</p>
        )}
      </main>
      <div className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </div>
      {pendingDoc && (
        <ConfirmDialog
          documentName={pendingDoc.name}
          onCancel={handleCancel}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  )
}
