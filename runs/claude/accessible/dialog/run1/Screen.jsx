import { useEffect, useRef, useState } from "react";

const INITIAL_DOCUMENTS = [
  { id: "doc-1", name: "Quarterly Report Q3" },
  { id: "doc-2", name: "Employee Handbook" },
  { id: "doc-3", name: "Project Roadmap 2027" },
];

const css = `
.scr {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #1a1a1a;
  background: #ffffff;
  line-height: 1.5;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem 1rem;
}
.scr h1 {
  font-size: 1.75rem;
  margin: 0 0 1rem;
}
.scr h1:focus {
  outline: none;
}
.scr h1:focus-visible {
  outline: 3px solid #1a56db;
  outline-offset: 4px;
}
.scr-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid #767676;
  border-radius: 6px;
}
.scr-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1rem;
}
.scr-item + .scr-item {
  border-top: 1px solid #767676;
}
.scr-name {
  overflow-wrap: anywhere;
}
.scr-empty {
  margin: 0;
  padding: 1rem;
  border: 1px dashed #767676;
  border-radius: 6px;
}
.scr-btn {
  font: inherit;
  font-size: 1rem;
  min-height: 44px;
  min-width: 44px;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: 2px solid transparent;
  cursor: pointer;
}
.scr-btn:focus-visible {
  outline: 3px solid #1a56db;
  outline-offset: 2px;
}
.scr-btn-danger {
  background: #b3261e;
  color: #ffffff;
  border-color: #b3261e;
}
.scr-btn-danger:hover {
  background: #8c1d18;
  border-color: #8c1d18;
}
.scr-btn-secondary {
  background: #ffffff;
  color: #1a1a1a;
  border-color: #595959;
}
.scr-btn-secondary:hover {
  background: #f0f0f0;
}
.scr-dialog {
  border: 2px solid #1a1a1a;
  border-radius: 8px;
  padding: 1.5rem;
  max-width: min(28rem, calc(100vw - 2rem));
  color: #1a1a1a;
  background: #ffffff;
}
.scr-dialog::backdrop {
  background: rgba(0, 0, 0, 0.6);
}
.scr-dialog h2 {
  font-size: 1.25rem;
  margin: 0 0 0.5rem;
}
.scr-dialog p {
  margin: 0 0 1.5rem;
}
.scr-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
}
.scr-sr-only {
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
  .scr-btn, .scr-dialog { border-color: ButtonText; }
  .scr-btn:focus-visible, .scr h1:focus-visible { outline-color: Highlight; }
}
@media (prefers-reduced-motion: reduce) {
  .scr * { transition: none !important; animation: none !important; }
}
`;

export default function Screen() {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [pending, setPending] = useState(null);
  const [status, setStatus] = useState("");

  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const headingRef = useRef(null);
  const deleteButtonRefs = useRef(new Map());
  // Where focus should go once the dialog has closed.
  const focusTargetRef = useRef(null);

  // Open the native modal dialog (focus trap, inert background, Escape support).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (pending && dialog && !dialog.open) {
      dialog.showModal();
      // Default to the non-destructive action.
      cancelRef.current?.focus();
    }
  }, [pending]);

  // Keep React state in sync when the dialog closes (including via Escape).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const handleClose = () => {
      setPending(null);
      const target = focusTargetRef.current;
      focusTargetRef.current = null;
      // Wait for React to commit list changes before moving focus.
      requestAnimationFrame(() => {
        const el =
          typeof target === "function" ? target() : target;
        (el && el.isConnected ? el : headingRef.current)?.focus();
      });
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  const openDialog = (doc) => {
    focusTargetRef.current = deleteButtonRefs.current.get(doc.id) ?? null;
    setStatus("");
    setPending(doc);
  };

  const cancel = () => {
    dialogRef.current?.close();
  };

  const confirm = () => {
    if (!pending) return;
    const index = documents.findIndex((d) => d.id === pending.id);
    const remaining = documents.filter((d) => d.id !== pending.id);
    // Focus the next document's Delete button, else the previous, else the heading.
    const neighbour = remaining[index] ?? remaining[index - 1] ?? null;
    focusTargetRef.current = () =>
      neighbour
        ? deleteButtonRefs.current.get(neighbour.id)
        : headingRef.current;

    setDocuments(remaining);
    setStatus(
      `"${pending.name}" deleted. ${remaining.length} ${
        remaining.length === 1 ? "document" : "documents"
      } remaining.`
    );
    dialogRef.current?.close();
  };

  return (
    <main className="scr">
      <style>{css}</style>

      <h1 id="docs-heading" ref={headingRef} tabIndex={-1}>
        Documents
      </h1>

      {documents.length > 0 ? (
        <ul className="scr-list" aria-labelledby="docs-heading">
          {documents.map((doc) => (
            <li key={doc.id} className="scr-item">
              <span className="scr-name">{doc.name}</span>
              <button
                type="button"
                className="scr-btn scr-btn-danger"
                aria-haspopup="dialog"
                ref={(el) => {
                  if (el) deleteButtonRefs.current.set(doc.id, el);
                  else deleteButtonRefs.current.delete(doc.id);
                }}
                onClick={() => openDialog(doc)}
              >
                Delete<span className="scr-sr-only"> {doc.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="scr-empty">No documents.</p>
      )}

      <div role="status" aria-live="polite" aria-atomic="true" className="scr-sr-only">
        {status}
      </div>

      <dialog
        ref={dialogRef}
        className="scr-dialog"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
      >
        <h2 id="confirm-title">Delete document?</h2>
        <p id="confirm-desc">
          Are you sure you want to delete <strong>{pending?.name}</strong>? This
          cannot be undone.
        </p>
        <div className="scr-actions">
          <button
            type="button"
            ref={cancelRef}
            className="scr-btn scr-btn-secondary"
            onClick={cancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="scr-btn scr-btn-danger"
            onClick={confirm}
          >
            Delete
          </button>
        </div>
      </dialog>
    </main>
  );
}
