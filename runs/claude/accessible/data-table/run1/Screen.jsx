import { useId, useMemo, useState } from 'react'

const ORDERS = [
  { id: 'ORD-1001', customer: 'Amelia Hart', date: '2026-10-02', status: 'Delivered', total: 129.99 },
  { id: 'ORD-1002', customer: 'Benjamin Cole', date: '2026-10-04', status: 'Shipped', total: 58.5 },
  { id: 'ORD-1003', customer: 'Chloe Nguyen', date: '2026-10-05', status: 'Processing', total: 240.0 },
  { id: 'ORD-1004', customer: 'Daniel Okafor', date: '2026-10-07', status: 'Cancelled', total: 19.95 },
  { id: 'ORD-1005', customer: 'Elena Rossi', date: '2026-10-09', status: 'Delivered', total: 312.4 },
  { id: 'ORD-1006', customer: 'Farah Siddiqui', date: '2026-10-11', status: 'Pending', total: 75.0 },
  { id: 'ORD-1007', customer: 'George Miller', date: '2026-10-14', status: 'Shipped', total: 98.25 },
  { id: 'ORD-1008', customer: 'Hana Suzuki', date: '2026-10-16', status: 'Processing', total: 154.8 },
  { id: 'ORD-1009', customer: 'Isaac Brown', date: '2026-10-19', status: 'Delivered', total: 42.1 },
  { id: 'ORD-1010', customer: 'Julia Fernandes', date: '2026-10-22', status: 'Pending', total: 205.6 },
  { id: 'ORD-1011', customer: 'Kofi Mensah', date: '2026-10-25', status: 'Shipped', total: 67.3 },
  { id: 'ORD-1012', customer: 'Amelia Chen', date: '2026-10-28', status: 'Cancelled', total: 189.0 },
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
.orders {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #1a1a1a;
  background: #ffffff;
  max-width: 60rem;
  margin: 0 auto;
  padding: 1rem;
  line-height: 1.5;
}
.orders h1 {
  font-size: 1.75rem;
  margin: 0 0 1rem;
}
.orders .visually-hidden {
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
.orders .filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: flex-end;
  margin-bottom: 1rem;
}
.orders .field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.orders label {
  font-weight: 600;
}
.orders input,
.orders select,
.orders button {
  font: inherit;
  color: inherit;
}
.orders input,
.orders select {
  min-height: 2.5rem;
  padding: 0.375rem 0.625rem;
  border: 1px solid #595959;
  border-radius: 4px;
  background: #ffffff;
}
.orders .clear-btn,
.orders .page-btn {
  min-height: 2.5rem;
  min-width: 2.5rem;
  padding: 0.375rem 0.75rem;
  border: 1px solid #595959;
  border-radius: 4px;
  background: #ffffff;
  cursor: pointer;
}
.orders .clear-btn:hover,
.orders .page-btn:hover {
  background: #f0f0f0;
}
.orders .page-btn[aria-current="page"] {
  background: #0b4f8a;
  border-color: #0b4f8a;
  color: #ffffff;
  font-weight: 700;
}
.orders .page-btn[aria-disabled="true"] {
  color: #595959;
  background: #f5f5f5;
  border-style: dashed;
  cursor: not-allowed;
}
.orders :focus-visible {
  outline: 3px solid #0b4f8a;
  outline-offset: 2px;
  box-shadow: 0 0 0 5px #ffffff;
}
.orders .table-wrap {
  overflow-x: auto;
  border: 1px solid #767676;
  border-radius: 4px;
}
.orders table {
  width: 100%;
  border-collapse: collapse;
  min-width: 36rem;
}
.orders caption {
  text-align: left;
  font-weight: 600;
  padding: 0.75rem;
}
.orders th,
.orders td {
  padding: 0.5rem 0.75rem;
  text-align: left;
  border-top: 1px solid #c4c4c4;
}
.orders th {
  background: #f2f2f2;
  padding: 0;
}
.orders th.numeric,
.orders td.numeric {
  text-align: right;
}
.orders tbody tr:nth-child(even) {
  background: #fafafa;
}
.orders .sort-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border: 0;
  background: transparent;
  font-weight: 700;
  text-align: inherit;
  cursor: pointer;
}
.orders th.numeric .sort-btn {
  flex-direction: row-reverse;
}
.orders .sort-btn:hover {
  background: #e4e4e4;
  text-decoration: underline;
}
.orders .sort-icon {
  font-size: 0.875rem;
  width: 1em;
  flex-shrink: 0;
}
.orders .badge {
  display: inline-block;
  padding: 0.125rem 0.5rem;
  border-radius: 999px;
  border: 1px solid currentColor;
  font-size: 0.875rem;
  font-weight: 600;
}
.orders .badge-pending    { color: #7a4100; background: #fff4e5; }
.orders .badge-processing { color: #0b4f8a; background: #e8f1fb; }
.orders .badge-shipped    { color: #5b2a86; background: #f3ecfa; }
.orders .badge-delivered  { color: #1e5e2a; background: #e9f6ec; }
.orders .badge-cancelled  { color: #9b1c1c; background: #fdecec; }
.orders .empty {
  text-align: center;
  padding: 1.5rem;
}
.orders .pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
}
.orders .pagination ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
@media (forced-colors: active) {
  .orders .page-btn[aria-current="page"] {
    border-width: 3px;
  }
  .orders :focus-visible {
    outline-color: Highlight;
  }
}
@media (prefers-reduced-motion: reduce) {
  .orders * {
    transition: none !important;
  }
}
`

function compare(a, b, key) {
  const x = a[key]
  const y = b[key]
  if (typeof x === 'number') return x - y
  return String(x).localeCompare(String(y), 'en', { sensitivity: 'base' })
}

export default function Screen() {
  const uid = useId()
  const customerId = `${uid}-customer`
  const statusId = `${uid}-status`
  const captionId = `${uid}-caption`

  const [customerQuery, setCustomerQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sort, setSort] = useState({ key: 'id', direction: 'ascending' })
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = customerQuery.trim().toLowerCase()
    return ORDERS.filter(
      (o) =>
        (q === '' || o.customer.toLowerCase().includes(q)) &&
        (statusFilter === 'All' || o.status === statusFilter),
    )
  }, [customerQuery, statusFilter])

  const sorted = useMemo(() => {
    const list = [...filtered].sort((a, b) => compare(a, b, sort.key))
    return sort.direction === 'descending' ? list.reverse() : list
  }, [filtered, sort])

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * PAGE_SIZE
  const rows = sorted.slice(start, start + PAGE_SIZE)

  const sortLabel = COLUMNS.find((c) => c.key === sort.key).label

  const statusMessage =
    sorted.length === 0
      ? 'No orders match the current filters.'
      : `Showing orders ${start + 1} to ${start + rows.length} of ${sorted.length}, page ${currentPage} of ${pageCount}. Sorted by ${sortLabel}, ${sort.direction}.`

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
    <main className="orders">
      <style>{styles}</style>

      <h1>Customer orders</h1>

      <form
        className="filters"
        role="search"
        aria-label="Filter orders"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="field">
          <label htmlFor={customerId}>Customer name</label>
          <input
            id={customerId}
            type="search"
            autoComplete="off"
            value={customerQuery}
            onChange={(e) => {
              setCustomerQuery(e.target.value)
              setPage(1)
            }}
          />
        </div>

        <div className="field">
          <label htmlFor={statusId}>Status</label>
          <select
            id={statusId}
            value={statusFilter}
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

        {hasFilters && (
          <button type="button" className="clear-btn" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </form>

      <p role="status" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </p>

      <div className="table-wrap" role="region" aria-labelledby={captionId} tabIndex={0}>
        <table>
          <caption id={captionId}>
            Customer orders
            <span className="visually-hidden">
              , column headers with buttons are sortable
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
                    className={col.numeric ? 'numeric' : undefined}
                    aria-sort={active ? sort.direction : undefined}
                  >
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => handleSort(col.key)}
                    >
                      <span>{col.label}</span>
                      <span className="sort-icon" aria-hidden="true">
                        {active ? (sort.direction === 'ascending' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="empty" colSpan={COLUMNS.length}>
                  No orders match the current filters.
                </td>
              </tr>
            ) : (
              rows.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{o.customer}</td>
                  <td>
                    <time dateTime={o.date}>{formatDate(o.date)}</time>
                  </td>
                  <td>
                    <span className={`badge badge-${o.status.toLowerCase()}`}>{o.status}</span>
                  </td>
                  <td className="numeric">{currency.format(o.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {sorted.length > 0 && (
        <nav className="pagination" aria-label="Orders pagination">
          <span>
            Page {currentPage} of {pageCount}
          </span>
          <ul>
            <li>
              <button
                type="button"
                className="page-btn"
                aria-disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
              >
                Previous<span className="visually-hidden"> page</span>
              </button>
            </li>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <li key={n}>
                <button
                  type="button"
                  className="page-btn"
                  aria-current={n === currentPage ? 'page' : undefined}
                  onClick={() => goToPage(n)}
                >
                  <span className="visually-hidden">Page </span>
                  {n}
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                className="page-btn"
                aria-disabled={currentPage === pageCount}
                onClick={() => goToPage(currentPage + 1)}
              >
                Next<span className="visually-hidden"> page</span>
              </button>
            </li>
          </ul>
        </nav>
      )}
    </main>
  )
}
