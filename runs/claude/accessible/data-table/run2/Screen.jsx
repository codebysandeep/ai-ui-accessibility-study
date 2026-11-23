import { useEffect, useId, useMemo, useState } from 'react'

const ORDERS = [
  { id: 'ORD-1001', customer: 'Amelia Turner', date: '2026-10-02', status: 'Delivered', total: 129.99 },
  { id: 'ORD-1002', customer: 'Benjamin Ortiz', date: '2026-10-04', status: 'Shipped', total: 58.5 },
  { id: 'ORD-1003', customer: 'Chloe Nguyen', date: '2026-10-07', status: 'Pending', total: 245.0 },
  { id: 'ORD-1004', customer: 'Daniel Kim', date: '2026-10-09', status: 'Cancelled', total: 19.99 },
  { id: 'ORD-1005', customer: 'Elena Rossi', date: '2026-10-12', status: 'Processing', total: 312.75 },
  { id: 'ORD-1006', customer: 'Farah Haddad', date: '2026-10-15', status: 'Delivered', total: 87.4 },
  { id: 'ORD-1007', customer: 'George Mensah', date: '2026-10-18', status: 'Shipped', total: 164.2 },
  { id: 'ORD-1008', customer: 'Hannah Schmidt', date: '2026-10-21', status: 'Pending', total: 42.0 },
  { id: 'ORD-1009', customer: 'Isaac Patel', date: '2026-10-25', status: 'Processing', total: 499.99 },
  { id: 'ORD-1010', customer: 'Julia Fernandes', date: '2026-10-28', status: 'Delivered', total: 73.15 },
  { id: 'ORD-1011', customer: 'Kenji Watanabe', date: '2026-11-01', status: 'Shipped', total: 210.6 },
  { id: 'ORD-1012', customer: 'Laura Bennett', date: '2026-11-05', status: 'Cancelled', total: 35.8 },
]

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const PAGE_SIZE = 5

const COLUMNS = [
  { key: 'id', label: 'Order number', type: 'text' },
  { key: 'customer', label: 'Customer', type: 'text' },
  { key: 'date', label: 'Date', type: 'text' },
  { key: 'status', label: 'Status', type: 'text' },
  { key: 'total', label: 'Total', type: 'number', align: 'end' },
]

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const dateFormat = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

function formatDate(iso) {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`))
}

const styles = `
.os-root {
  --os-text: #1a1a1a;
  --os-muted: #4a4a4a;
  --os-border: #6b6b6b;
  --os-line: #d0d0d0;
  --os-primary: #0b5cad;
  --os-primary-dark: #08457f;
  --os-focus: #0b5cad;
  --os-bg: #ffffff;
  --os-head-bg: #f2f4f7;
  --os-row-hover: #f5f8fc;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  color: var(--os-text);
  background: var(--os-bg);
  line-height: 1.5;
  max-width: 64rem;
  margin: 0 auto;
  padding: 1.5rem 1rem 2rem;
  box-sizing: border-box;
}
.os-root *, .os-root *::before, .os-root *::after { box-sizing: inherit; }
.os-root h1 { font-size: 1.75rem; line-height: 1.25; margin: 0 0 0.25rem; }
.os-intro { margin: 0 0 1.5rem; color: var(--os-muted); }

.os-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1rem;
  margin: 0 0 1rem;
  padding: 1rem;
  border: 1px solid var(--os-line);
  border-radius: 0.5rem;
}
.os-field { display: flex; flex-direction: column; gap: 0.25rem; min-width: 12rem; flex: 1 1 12rem; }
.os-field label { font-weight: 600; }
.os-hint { font-size: 0.875rem; color: var(--os-muted); }
.os-field input, .os-field select {
  font: inherit;
  color: var(--os-text);
  background: #fff;
  border: 1px solid var(--os-border);
  border-radius: 0.375rem;
  padding: 0.5rem 0.625rem;
  min-height: 2.75rem;
  width: 100%;
}

.os-btn {
  font: inherit;
  font-weight: 600;
  min-height: 2.75rem;
  min-width: 2.75rem;
  padding: 0.5rem 0.875rem;
  border-radius: 0.375rem;
  border: 1px solid var(--os-primary);
  background: #fff;
  color: var(--os-primary);
  cursor: pointer;
}
.os-btn:hover { background: #e8f0fa; color: var(--os-primary-dark); }
.os-btn[aria-current="page"] { background: var(--os-primary); color: #fff; }
.os-btn[aria-disabled="true"] {
  border-color: #8a8a8a;
  color: #595959;
  background: #f0f0f0;
  cursor: not-allowed;
}

.os-root :focus-visible {
  outline: 3px solid var(--os-focus);
  outline-offset: 2px;
}

.os-summary { margin: 0 0 0.5rem; font-weight: 500; }

.os-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--os-line);
  border-radius: 0.5rem;
}
.os-table { width: 100%; border-collapse: collapse; min-width: 36rem; }
.os-table caption {
  text-align: start;
  font-weight: 600;
  font-size: 1.125rem;
  padding: 0.75rem 1rem;
}
.os-table th, .os-table td {
  padding: 0.625rem 1rem;
  text-align: start;
  border-top: 1px solid var(--os-line);
  vertical-align: middle;
}
.os-table thead th { background: var(--os-head-bg); padding: 0.25rem 0.5rem; white-space: nowrap; }
.os-table tbody tr:hover { background: var(--os-row-hover); }
.os-table tbody th { font-weight: 600; }
.os-table .os-end { text-align: end; font-variant-numeric: tabular-nums; }

.os-sort {
  font: inherit;
  font-weight: 700;
  color: var(--os-text);
  background: transparent;
  border: 0;
  border-radius: 0.25rem;
  padding: 0.5rem;
  min-height: 2.75rem;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  cursor: pointer;
  width: 100%;
  text-align: inherit;
}
.os-end .os-sort { justify-content: flex-end; }
.os-sort:hover { background: #e2e7ee; text-decoration: underline; }
.os-sort-icon { display: inline-block; width: 1em; text-align: center; color: var(--os-muted); }
.os-sort[data-active="true"] .os-sort-icon { color: var(--os-text); }

.os-badge {
  display: inline-block;
  padding: 0.125rem 0.625rem;
  border-radius: 999px;
  font-size: 0.875rem;
  font-weight: 600;
  border: 1px solid currentColor;
}
.os-badge-pending    { background: #fff4ce; color: #5c4300; }
.os-badge-processing { background: #e0ecff; color: #0a3d80; }
.os-badge-shipped    { background: #ece3fb; color: #4a1f8c; }
.os-badge-delivered  { background: #ddf3e2; color: #0f5223; }
.os-badge-cancelled  { background: #fde7e9; color: #8a1020; }

.os-empty { text-align: center; padding: 2rem 1rem; color: var(--os-muted); }

.os-pagination { margin-top: 1rem; }
.os-pagination ul {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
}

.os-visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

@media (forced-colors: active) {
  .os-btn[aria-current="page"] { border-width: 3px; }
  .os-btn[aria-disabled="true"] { color: GrayText; border-color: GrayText; }
}
`

function compare(a, b, key, type) {
  if (type === 'number') return a[key] - b[key]
  return String(a[key]).localeCompare(String(b[key]), 'en', { sensitivity: 'base' })
}

export default function Screen() {
  const uid = useId()
  const customerId = `${uid}-customer`
  const customerHintId = `${uid}-customer-hint`
  const statusId = `${uid}-status`
  const captionId = `${uid}-caption`
  const summaryId = `${uid}-summary`

  const [customerQuery, setCustomerQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sort, setSort] = useState({ key: 'id', direction: 'ascending' })
  const [page, setPage] = useState(1)

  // Ensure the document has a title and language (WCAG 2.4.2, 3.1.1).
  useEffect(() => {
    document.title = 'Customer orders'
    if (!document.documentElement.getAttribute('lang')) {
      document.documentElement.setAttribute('lang', 'en')
    }
  }, [])

  const filtered = useMemo(() => {
    const q = customerQuery.trim().toLowerCase()
    return ORDERS.filter(
      (o) =>
        (q === '' || o.customer.toLowerCase().includes(q)) &&
        (statusFilter === 'All' || o.status === statusFilter),
    )
  }, [customerQuery, statusFilter])

  const sorted = useMemo(() => {
    const col = COLUMNS.find((c) => c.key === sort.key)
    const result = [...filtered].sort((a, b) => compare(a, b, col.key, col.type))
    return sort.direction === 'descending' ? result.reverse() : result
  }, [filtered, sort])

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageRows = sorted.slice(start, start + PAGE_SIZE)

  const sortColumn = COLUMNS.find((c) => c.key === sort.key)
  const summary =
    sorted.length === 0
      ? 'No orders match the current filters.'
      : `Showing ${start + 1}–${start + pageRows.length} of ${sorted.length} orders, ` +
        `page ${currentPage} of ${pageCount}, sorted by ${sortColumn.label.toLowerCase()} ${sort.direction}.`

  function handleSort(key) {
    setSort((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'ascending' ? 'descending' : 'ascending' }
        : { key, direction: 'ascending' },
    )
    setPage(1)
  }

  function goToPage(n) {
    if (n < 1 || n > pageCount) return
    setPage(n)
  }

  function clearFilters() {
    setCustomerQuery('')
    setStatusFilter('All')
    setPage(1)
  }

  const hasFilters = customerQuery !== '' || statusFilter !== 'All'

  return (
    <main className="os-root">
      <style>{styles}</style>

      <h1>Customer orders</h1>
      <p className="os-intro">Review recent orders. Filter by customer or status, and select a column heading to sort.</p>

      <form
        className="os-filters"
        role="search"
        aria-label="Filter orders"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="os-field">
          <label htmlFor={customerId}>Customer</label>
          <span id={customerHintId} className="os-hint">
            Type part of a customer name
          </span>
          <input
            id={customerId}
            type="search"
            value={customerQuery}
            aria-describedby={customerHintId}
            aria-controls={`${captionId}-table`}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              setCustomerQuery(e.target.value)
              setPage(1)
            }}
          />
        </div>

        <div className="os-field">
          <label htmlFor={statusId}>Status</label>
          <span className="os-hint" aria-hidden="true">
            &nbsp;
          </span>
          <select
            id={statusId}
            value={statusFilter}
            aria-controls={`${captionId}-table`}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
          >
            <option value="All">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <button
            type="button"
            className="os-btn"
            aria-disabled={!hasFilters}
            onClick={() => hasFilters && clearFilters()}
          >
            Clear filters
          </button>
        </div>
      </form>

      <p id={summaryId} className="os-summary" role="status" aria-live="polite" aria-atomic="true">
        {summary}
      </p>

      <div
        className="os-table-wrap"
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
      >
        <table className="os-table" id={`${captionId}-table`} aria-describedby={summaryId}>
          <caption id={captionId}>
            Orders
            <span className="os-visually-hidden">, column headings are buttons that sort the table</span>
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const active = sort.key === col.key
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={col.align === 'end' ? 'os-end' : undefined}
                    aria-sort={active ? sort.direction : undefined}
                  >
                    <button
                      type="button"
                      className="os-sort"
                      data-active={active}
                      onClick={() => handleSort(col.key)}
                    >
                      {col.label}
                      <span className="os-sort-icon" aria-hidden="true">
                        {active ? (sort.direction === 'ascending' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td className="os-empty" colSpan={COLUMNS.length}>
                  No orders match the current filters.
                </td>
              </tr>
            ) : (
              pageRows.map((o) => (
                <tr key={o.id}>
                  <th scope="row">{o.id}</th>
                  <td>{o.customer}</td>
                  <td>
                    <time dateTime={o.date}>{formatDate(o.date)}</time>
                  </td>
                  <td>
                    <span className={`os-badge os-badge-${o.status.toLowerCase()}`}>{o.status}</span>
                  </td>
                  <td className="os-end">{currency.format(o.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {sorted.length > 0 && (
        <nav className="os-pagination" aria-label="Orders pagination">
          <ul>
            <li>
              <button
                type="button"
                className="os-btn"
                aria-disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
              >
                <span aria-hidden="true">← </span>Previous<span className="os-visually-hidden"> page</span>
              </button>
            </li>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <li key={n}>
                <button
                  type="button"
                  className="os-btn"
                  aria-current={n === currentPage ? 'page' : undefined}
                  onClick={() => goToPage(n)}
                >
                  <span className="os-visually-hidden">Page </span>
                  {n}
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                className="os-btn"
                aria-disabled={currentPage === pageCount}
                onClick={() => goToPage(currentPage + 1)}
              >
                Next<span className="os-visually-hidden"> page</span>
                <span aria-hidden="true"> →</span>
              </button>
            </li>
          </ul>
        </nav>
      )}
    </main>
  )
}
