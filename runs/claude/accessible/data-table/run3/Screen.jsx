import { useEffect, useId, useMemo, useState } from 'react'

const ORDERS = [
  { id: 'ORD-1001', customer: 'Amelia Johnson', date: '2026-10-02', status: 'Delivered', total: 129.99 },
  { id: 'ORD-1002', customer: 'Noah Williams', date: '2026-10-05', status: 'Shipped', total: 58.5 },
  { id: 'ORD-1003', customer: 'Olivia Brown', date: '2026-10-07', status: 'Processing', total: 240.0 },
  { id: 'ORD-1004', customer: 'Liam Garcia', date: '2026-10-11', status: 'Pending', total: 15.75 },
  { id: 'ORD-1005', customer: 'Sophia Martinez', date: '2026-10-14', status: 'Cancelled', total: 89.0 },
  { id: 'ORD-1006', customer: 'Mateo Rodriguez', date: '2026-10-18', status: 'Delivered', total: 312.4 },
  { id: 'ORD-1007', customer: 'Isabella Lee', date: '2026-10-21', status: 'Shipped', total: 47.25 },
  { id: 'ORD-1008', customer: 'Ethan Nguyen', date: '2026-10-25', status: 'Processing', total: 175.6 },
  { id: 'ORD-1009', customer: 'Mia Patel', date: '2026-10-29', status: 'Pending', total: 64.99 },
  { id: 'ORD-1010', customer: 'Lucas Kim', date: '2026-11-02', status: 'Delivered', total: 520.0 },
  { id: 'ORD-1011', customer: 'Charlotte Okafor', date: '2026-11-06', status: 'Shipped', total: 33.1 },
  { id: 'ORD-1012', customer: 'Amir Haddad', date: '2026-11-10', status: 'Cancelled', total: 98.45 },
]

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

const COLUMNS = [
  { key: 'id', label: 'Order number' },
  { key: 'customer', label: 'Customer' },
  { key: 'date', label: 'Date' },
  { key: 'status', label: 'Status' },
  { key: 'total', label: 'Total', numeric: true },
]

const PAGE_SIZE = 5

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatDate(iso) {
  return dateFormatter.format(new Date(`${iso}T00:00:00Z`))
}

function compare(a, b, key) {
  const x = a[key]
  const y = b[key]
  if (typeof x === 'number' && typeof y === 'number') return x - y
  return String(x).localeCompare(String(y), 'en', { sensitivity: 'base' })
}

const styles = `
.os-root {
  --os-text: #1a1a1a;
  --os-muted: #4a4a4a;
  --os-border: #6b6b6b;
  --os-line: #d0d0d0;
  --os-accent: #0b57d0;
  --os-accent-dark: #083f99;
  --os-bg: #ffffff;
  --os-stripe: #f5f7fa;
  --os-focus: #0b57d0;
  color: var(--os-text);
  background: var(--os-bg);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  max-width: 60rem;
  margin: 0 auto;
  padding: 1.5rem 1rem;
}
.os-root *, .os-root *::before, .os-root *::after { box-sizing: border-box; }
.os-root h1 { font-size: 1.75rem; margin: 0 0 0.25rem; line-height: 1.25; }
.os-intro { margin: 0 0 1.25rem; color: var(--os-muted); }
.os-visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.os-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 1.5rem;
  align-items: flex-end;
  margin: 0 0 1rem;
  padding: 0;
  border: 0;
}
.os-field { display: flex; flex-direction: column; gap: 0.25rem; min-width: 12rem; flex: 1 1 14rem; }
.os-field label { font-weight: 600; }
.os-field input, .os-field select {
  font: inherit;
  color: var(--os-text);
  background: var(--os-bg);
  border: 1px solid var(--os-border);
  border-radius: 4px;
  padding: 0.5rem 0.75rem;
  min-height: 2.75rem;
}
.os-clear {
  font: inherit;
  min-height: 2.75rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--os-accent);
  border-radius: 4px;
  background: var(--os-bg);
  color: var(--os-accent-dark);
  cursor: pointer;
}
.os-clear:hover { background: #e8f0fe; }
.os-root :focus-visible {
  outline: 3px solid var(--os-focus);
  outline-offset: 2px;
}
.os-summary { margin: 0 0 0.5rem; color: var(--os-muted); }
.os-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--os-line);
  border-radius: 6px;
}
.os-table { width: 100%; border-collapse: collapse; }
.os-table caption {
  text-align: left;
  font-weight: 600;
  font-size: 1.125rem;
  padding: 0.75rem 1rem;
}
.os-table th, .os-table td {
  padding: 0.625rem 1rem;
  text-align: left;
  border-top: 1px solid var(--os-line);
  white-space: nowrap;
}
.os-table thead th {
  background: #eef1f5;
  border-top: 0;
  border-bottom: 2px solid var(--os-border);
  padding: 0;
}
.os-table tbody tr:nth-child(even) { background: var(--os-stripe); }
.os-table .os-num { text-align: right; font-variant-numeric: tabular-nums; }
.os-sort {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.625rem 1rem;
  font: inherit;
  font-weight: 600;
  color: var(--os-text);
  background: transparent;
  border: 0;
  text-align: left;
  cursor: pointer;
}
.os-num .os-sort { justify-content: flex-end; }
.os-sort:hover { background: #dde3ea; text-decoration: underline; }
.os-sort:focus-visible { outline-offset: -3px; }
.os-sort-icon { font-size: 0.875em; width: 1em; display: inline-block; text-align: center; }
.os-badge {
  display: inline-block;
  padding: 0.125rem 0.5rem;
  border-radius: 999px;
  border: 1px solid currentColor;
  font-size: 0.875rem;
  font-weight: 600;
}
.os-badge-pending { color: #5c4500; background: #fff3cd; }
.os-badge-processing { color: #3a3f44; background: #e9ecef; }
.os-badge-shipped { color: #083b8a; background: #dbe8ff; }
.os-badge-delivered { color: #0f5132; background: #d1e7dd; }
.os-badge-cancelled { color: #7a1c24; background: #f8d7da; }
.os-empty { text-align: center !important; padding: 2rem 1rem !important; white-space: normal !important; }
.os-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
}
.os-pagination ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.os-page-btn {
  font: inherit;
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding: 0.375rem 0.75rem;
  border: 1px solid var(--os-border);
  border-radius: 4px;
  background: var(--os-bg);
  color: var(--os-text);
  cursor: pointer;
}
.os-page-btn:hover:not([aria-disabled="true"]) { background: #e8f0fe; border-color: var(--os-accent); }
.os-page-btn[aria-current="page"] {
  background: var(--os-accent);
  border-color: var(--os-accent);
  color: #ffffff;
  font-weight: 700;
}
.os-page-btn[aria-disabled="true"] {
  color: #595959;
  border-color: #949494;
  background: #f2f2f2;
  cursor: not-allowed;
}
@media (forced-colors: active) {
  .os-page-btn[aria-current="page"] { border: 3px solid CanvasText; }
  .os-badge { border: 1px solid CanvasText; }
}
`

export default function Screen() {
  const [customerQuery, setCustomerQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState({ key: 'date', direction: 'descending' })
  const [page, setPage] = useState(1)
  const [announcement, setAnnouncement] = useState('')

  const customerId = useId()
  const statusId = useId()
  const captionId = useId()

  useEffect(() => {
    document.title = 'Customer orders'
  }, [])

  const filtered = useMemo(() => {
    const q = customerQuery.trim().toLowerCase()
    return ORDERS.filter(
      (o) =>
        (q === '' || o.customer.toLowerCase().includes(q)) &&
        (statusFilter === 'all' || o.status === statusFilter),
    )
  }, [customerQuery, statusFilter])

  const sorted = useMemo(() => {
    const rows = [...filtered].sort((a, b) => compare(a, b, sort.key))
    return sort.direction === 'descending' ? rows.reverse() : rows
  }, [filtered, sort])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageRows = sorted.slice(start, start + PAGE_SIZE)

  function rangeText(count, pageNum) {
    if (count === 0) return 'No orders match the current filters.'
    const pages = Math.max(1, Math.ceil(count / PAGE_SIZE))
    const first = (pageNum - 1) * PAGE_SIZE + 1
    const last = Math.min(pageNum * PAGE_SIZE, count)
    return `Showing orders ${first} to ${last} of ${count}. Page ${pageNum} of ${pages}.`
  }

  function countMatches(query, status) {
    const q = query.trim().toLowerCase()
    return ORDERS.filter(
      (o) =>
        (q === '' || o.customer.toLowerCase().includes(q)) &&
        (status === 'all' || o.status === status),
    ).length
  }

  function handleCustomerChange(e) {
    const value = e.target.value
    setCustomerQuery(value)
    setPage(1)
    setAnnouncement(rangeText(countMatches(value, statusFilter), 1))
  }

  function handleStatusChange(e) {
    const value = e.target.value
    setStatusFilter(value)
    setPage(1)
    setAnnouncement(rangeText(countMatches(customerQuery, value), 1))
  }

  function handleClear() {
    setCustomerQuery('')
    setStatusFilter('all')
    setPage(1)
    setAnnouncement(`Filters cleared. ${rangeText(ORDERS.length, 1)}`)
  }

  function handleSort(column) {
    const direction =
      sort.key === column.key && sort.direction === 'ascending' ? 'descending' : 'ascending'
    setSort({ key: column.key, direction })
    setPage(1)
    setAnnouncement(`Sorted by ${column.label}, ${direction}. ${rangeText(sorted.length, 1)}`)
  }

  function goToPage(n) {
    if (n < 1 || n > totalPages || n === currentPage) return
    setPage(n)
    setAnnouncement(rangeText(sorted.length, n))
  }

  const isFirst = currentPage === 1
  const isLast = currentPage === totalPages
  const hasFilters = customerQuery !== '' || statusFilter !== 'all'

  return (
    <main className="os-root">
      <style>{styles}</style>

      <h1>Customer orders</h1>
      <p className="os-intro">
        Filter orders by customer or status. Select a column heading to sort.
      </p>

      <form
        className="os-filters"
        role="search"
        aria-label="Filter orders"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="os-field">
          <label htmlFor={customerId}>Customer name</label>
          <input
            id={customerId}
            type="text"
            value={customerQuery}
            onChange={handleCustomerChange}
            autoComplete="off"
            spellCheck="false"
          />
        </div>
        <div className="os-field">
          <label htmlFor={statusId}>Status</label>
          <select id={statusId} value={statusFilter} onChange={handleStatusChange}>
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        {hasFilters && (
          <button type="button" className="os-clear" onClick={handleClear}>
            Clear filters
          </button>
        )}
      </form>

      <p className="os-summary">
        {rangeText(sorted.length, currentPage)}
      </p>
      <div className="os-visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <div
        className="os-table-wrap"
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
      >
        <table className="os-table">
          <caption id={captionId}>
            Orders
            <span className="os-visually-hidden">
              {`, page ${currentPage} of ${totalPages}, sorted by ${
                COLUMNS.find((c) => c.key === sort.key).label
              }, ${sort.direction}`}
            </span>
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const active = sort.key === col.key
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={col.numeric ? 'os-num' : undefined}
                    aria-sort={active ? sort.direction : undefined}
                  >
                    <button type="button" className="os-sort" onClick={() => handleSort(col)}>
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
                    <span className={`os-badge os-badge-${o.status.toLowerCase()}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="os-num">{currencyFormatter.format(o.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {sorted.length > 0 && (
        <nav className="os-pagination" aria-label="Pagination">
          <ul>
            <li>
              <button
                type="button"
                className="os-page-btn"
                aria-disabled={isFirst}
                onClick={() => goToPage(currentPage - 1)}
              >
                Previous
                <span className="os-visually-hidden"> page</span>
              </button>
            </li>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <li key={n}>
                <button
                  type="button"
                  className="os-page-btn"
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
                className="os-page-btn"
                aria-disabled={isLast}
                onClick={() => goToPage(currentPage + 1)}
              >
                Next
                <span className="os-visually-hidden"> page</span>
              </button>
            </li>
          </ul>
        </nav>
      )}
    </main>
  )
}
