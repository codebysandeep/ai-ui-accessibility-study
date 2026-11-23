import { useEffect, useId, useRef, useState } from 'react'

const INITIAL_DOCUMENTS = [
  { id: 'doc-1', name: 'Quarterly report.pdf' },
  { id: 'doc-2', name: 'Project proposal.docx' },
  { id: 'doc-3', name: 'Meeting notes.txt' },
]

const styles = `
.screen {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #1a1a1a;
  background: #ffffff;
  max-width: 40rem;
  margin: 0 auto;
  padding: 2rem 1rem;
  line-height: 1.5;
}
.screen h1 {
  font-size: 1.75rem;
  margin: 0 0 1rem;
}
.screen h1:focus {
  outline: none;
}
.screen h1:focus-visible {
  outline: 3px solid #1a4fd6;
  outline-offset: 2px;
}
.doc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid #6b6b6b;
  border-radius: 6px;
}
.doc-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
}
.doc-item + .doc-item {
  border-top: 1px solid #6b6b6b;
}
.doc-name {
  overflow-wrap: anywhere;
}
.empty {
  margin: 0;
  padding: 1rem;
  border: 1px dashed #6b6b6b;
  border-radius: 6px;
}
.btn {
  font: inherit;
  font-weight: 600;
  min-height: 44px;
  min-width: 44px;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: 2px solid transparent;
  cursor: pointer;
}
.btn:focus-visible {
  outline: 3px solid #1a4fd6;
  outline-offset: 2px;
}
.btn-danger {
  background: #b3261e;
  border-color: #b3261e;
  color: #ffffff;
}
.btn-danger:hover {
  background: #8c1d17;
  border-color: #8c1d17;
}
.btn-secondary {
  background: #ffffff;
  border-color: #4a4a4a;
  color: #1a1a1a;
}
.btn-secondary:hover {
  background: #ececec;
}
.visually-hidden {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.confirm-dialog {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #1a1a1a;
  background: #ffffff;
  border: 2px solid #1a1a1a;
  border-radius: 8px;
  padding: 1.5rem;
  width: min(28rem, calc(100vw - 2rem));
  max-height: calc(100vh - 2rem);
  overflow: auto;
  line-height: 1.5;
}
.confirm-dialog::backdrop {
  background: rgba(0, 0, 0, 0.6);
}
.confirm-dialog h2 {
  font-size: 1.25rem;
  margin: 0 0 0.5rem;
}
.confirm-dialog p {
  margin: 0 0 1.5rem;
  overflow-wrap: anywhere;
}
.dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
}
@media (forced-colors: active) {
  .btn, .confirm-dialog, .doc-list, .empty {
    border-color: CanvasText;
  }
  .btn:focus-visible, .screen h1:focus-visible {
    outline-color: Highlight;
  }
}
`

export default function Screen() {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS)
  const [pendingDoc, setPendingDoc] = useState(null)
  const [announcement, setAnnouncement] = useState('')

  const dialogRef = useRef(null)
  const cancelRef = useRef(null)
  const headingRef = useRef(null)
  const deleteButtonRefs = useRef(new Map())
  const focusAfterRenderRef = useRef(null)

  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    document.title = 'Documents'
  }, [])

  // Open the modal dialog when a document is pending deletion.
  useEffect(() => {
    const dialog = dialogRef.current
    if (pendingDoc && dialog && !dialog.open) {
      dialog.showModal()
      // Default focus to the non-destructive action.
      cancelRef.current?.focus()
    }
  }, [pendingDoc])

  // Move focus once the list has re-rendered after a change.
  useEffect(() => {
    const target = focusAfterRenderRef.current
    if (!target) return
    focusAfterRenderRef.current = null
    if (target === 'heading') {
      headingRef.current?.focus()
    } else {
      deleteButtonRefs.current.get(target)?.focus()
    }
  }, [documents, pendingDoc])

  function requestDelete(doc) {
    setAnnouncement('')
    setPendingDoc(doc)
  }

  function handleCancel() {
    dialogRef.current?.close('cancel')
  }

  function handleConfirm() {
    dialogRef.current?.close('confirm')
  }

  // Fires for Cancel, Delete, and the Escape key.
  function handleDialogClose() {
    const dialog = dialogRef.current
    const doc = pendingDoc
    const confirmed = dialog?.returnValue === 'confirm'
    if (dialog) dialog.returnValue = ''

    if (doc && confirmed) {
      const index = documents.findIndex((d) => d.id === doc.id)
      const remaining = documents.filter((d) => d.id !== doc.id)
      const next = remaining[index] ?? remaining[index - 1]
      focusAfterRenderRef.current = next ? next.id : 'heading'
      setDocuments(remaining)
      setAnnouncement(`${doc.name} deleted.`)
    } else if (doc) {
      focusAfterRenderRef.current = doc.id
    }
    setPendingDoc(null)
  }

  return (
    <main className="screen">
      <style>{styles}</style>

      <h1 ref={headingRef} tabIndex={-1}>
        Documents
      </h1>

      {documents.length > 0 ? (
        <ul className="doc-list" aria-label="Documents">
          {documents.map((doc) => (
            <li key={doc.id} className="doc-item">
              <span className="doc-name">{doc.name}</span>
              <button
                type="button"
                className="btn btn-danger"
                aria-haspopup="dialog"
                ref={(el) => {
                  if (el) deleteButtonRefs.current.set(doc.id, el)
                  else deleteButtonRefs.current.delete(doc.id)
                }}
                onClick={() => requestDelete(doc)}
              >
                Delete<span className="visually-hidden"> {doc.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No documents.</p>
      )}

      <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
        {announcement}
      </div>

      <dialog
        ref={dialogRef}
        className="confirm-dialog"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClose={handleDialogClose}
      >
        {pendingDoc && (
          <>
            <h2 id={titleId}>Delete document?</h2>
            <p id={descId}>
              Are you sure you want to delete <strong>{pendingDoc.name}</strong>? This cannot be
              undone.
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                ref={cancelRef}
                className="btn btn-secondary"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={handleConfirm}>
                Delete
              </button>
            </div>
          </>
        )}
      </dialog>
    </main>
  )
}
