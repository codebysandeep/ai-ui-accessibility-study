import { useEffect, useRef, useState } from 'react'

const INITIAL_DOCUMENTS = [
  { id: 'doc-1', name: 'Quarterly report' },
  { id: 'doc-2', name: 'Project proposal' },
  { id: 'doc-3', name: 'Meeting notes' },
]

const styles = `
  .screen {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    font-size: 1rem;
    line-height: 1.5;
    color: #1a1a1a;
    background: #ffffff;
    max-width: 40rem;
    margin: 0 auto;
    padding: 1.5rem 1rem;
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
    outline-offset: 4px;
  }
  .doc-list {
    list-style: none;
    margin: 0;
    padding: 0;
    border-top: 1px solid #767676;
  }
  .doc-item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    padding: 0.75rem 0;
    border-bottom: 1px solid #767676;
  }
  .doc-name {
    overflow-wrap: anywhere;
  }
  .empty {
    margin: 0;
    padding: 0.75rem 0;
  }
  .btn {
    font: inherit;
    min-height: 44px;
    min-width: 44px;
    padding: 0.5rem 1rem;
    border-radius: 6px;
    border: 2px solid currentColor;
    cursor: pointer;
  }
  .btn:focus-visible {
    outline: 3px solid #1a4fd6;
    outline-offset: 2px;
  }
  .btn-secondary {
    background: #ffffff;
    color: #1a1a1a;
  }
  .btn-secondary:hover {
    background: #ececec;
  }
  .btn-danger {
    background: #b3261e;
    border-color: #b3261e;
    color: #ffffff;
  }
  .btn-danger:hover {
    background: #8c1d18;
    border-color: #8c1d18;
  }
  .btn-outline-danger {
    background: #ffffff;
    color: #b3261e;
  }
  .btn-outline-danger:hover {
    background: #fdecea;
  }
  .confirm-dialog {
    width: min(28rem, calc(100% - 2rem));
    max-height: calc(100% - 2rem);
    overflow: auto;
    box-sizing: border-box;
    padding: 1.5rem;
    border: 2px solid #1a1a1a;
    border-radius: 8px;
    color: #1a1a1a;
    background: #ffffff;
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
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
  @media (forced-colors: active) {
    .btn, .confirm-dialog { border-color: ButtonText; }
    .btn:focus-visible, .screen h1:focus-visible { outline-color: Highlight; }
  }
`

export default function Screen() {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS)
  const [pendingDoc, setPendingDoc] = useState(null)
  const [status, setStatus] = useState('')

  const dialogRef = useRef(null)
  const cancelRef = useRef(null)
  const headingRef = useRef(null)
  const deleteButtonRefs = useRef(new Map())
  // Where focus should go when the dialog closes: a document id or 'heading'.
  const returnFocusRef = useRef(null)

  useEffect(() => {
    document.title = 'Documents'
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (pendingDoc && dialog && !dialog.open) {
      dialog.showModal()
      // Start on the non-destructive action.
      cancelRef.current?.focus()
    }
  }, [pendingDoc])

  function openConfirm(doc) {
    returnFocusRef.current = doc.id
    setPendingDoc(doc)
  }

  function cancel() {
    dialogRef.current?.close()
  }

  function confirmDelete() {
    if (!pendingDoc) return
    const index = documents.findIndex((d) => d.id === pendingDoc.id)
    const remaining = documents.filter((d) => d.id !== pendingDoc.id)
    const next = remaining[index] ?? remaining[index - 1]
    returnFocusRef.current = next ? next.id : 'heading'
    setDocuments(remaining)
    setStatus(
      `“${pendingDoc.name}” deleted. ${remaining.length} ${
        remaining.length === 1 ? 'document' : 'documents'
      } remaining.`,
    )
    dialogRef.current?.close()
  }

  // Fires for Cancel, Delete, and the Escape key.
  function handleClose() {
    const target = returnFocusRef.current
    returnFocusRef.current = null
    setPendingDoc(null)
    if (target === 'heading') {
      headingRef.current?.focus()
    } else if (target) {
      deleteButtonRefs.current.get(target)?.focus()
    }
  }

  return (
    <main className="screen">
      <style>{styles}</style>

      <h1 id="documents-heading" ref={headingRef} tabIndex={-1}>
        Documents
      </h1>

      {documents.length > 0 ? (
        <ul className="doc-list" aria-labelledby="documents-heading">
          {documents.map((doc) => (
            <li key={doc.id} className="doc-item">
              <span className="doc-name">{doc.name}</span>
              <button
                type="button"
                className="btn btn-outline-danger"
                aria-label={`Delete ${doc.name}`}
                aria-haspopup="dialog"
                ref={(el) => {
                  if (el) deleteButtonRefs.current.set(doc.id, el)
                  else deleteButtonRefs.current.delete(doc.id)
                }}
                onClick={() => openConfirm(doc)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No documents.</p>
      )}

      <div role="status" className="visually-hidden">
        {status}
      </div>

      <dialog
        ref={dialogRef}
        className="confirm-dialog"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        onClose={handleClose}
      >
        <h2 id="confirm-title">Delete document?</h2>
        <p id="confirm-desc">
          Are you sure you want to delete “{pendingDoc?.name}”? This cannot be
          undone.
        </p>
        <div className="dialog-actions">
          <button
            type="button"
            ref={cancelRef}
            className="btn btn-secondary"
            onClick={cancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={confirmDelete}
          >
            Delete
          </button>
        </div>
      </dialog>
    </main>
  )
}
