import { useMemo, useState } from 'react'

const ORDERS = [
  { id: 1001, customer: 'Alice Johnson', date: '2026-10-02', status: 'Delivered', total: 129.99 },
  { id: 1002, customer: 'Brian Lee', date: '2026-10-04', status: 'Shipped', total: 58.5 },
  { id: 1003, customer: 'Carmen Diaz', date: '2026-10-05', status: 'Pending', total: 240.0 },
  { id: 1004, customer: 'David Kim', date: '2026-10-09', status: 'Cancelled', total: 15.75 },
  { id: 1005, customer: 'Elena Petrova', date: '2026-10-11', status: 'Delivered', total: 312.4 },
  { id: 1006, customer: 'Farid Haddad', date: '2026-10-14', status: 'Processing', total: 89.0 },
  { id: 1007, customer: 'Grace Chen', date: '2026-10-18', status: 'Shipped', total: 174.25 },
  { id: 1008, customer: 'Hiro Tanaka', date: '2026-10-21', status: 'Pending', total: 42.1 },
  { id: 1009, customer: 'Isabel Moreno', date: '2026-10-25', status: 'Delivered', total: 99.99 },
  { id: 1010, customer: 'James Okafor', date: '2026-10-29', status: 'Processing', total: 205.6 },
  { id: 1011, customer: 'Alice Johnson', date: '2026-11-03', status: 'Shipped', total: 64.3 },
  { id: 1012, customer: 'Kavya Nair', date: '2026-11-07', status: 'Cancelled', total: 150.0 },
]

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const PAGE_SIZE = 5

const COLUMNS = [
  { key: 'id', label: 'Order #', align: 'left' },
  { key: 'customer', label: 'Customer', align: 'left' },
  { key: 'date', label: 'Date', align: 'left' },
  { key: 'status', label: 'Status', align: 'left' },
  { key: 'total', label: 'Total', align: 'right' },
]

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const dateFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })

const STATUS_COLORS = {
  Pending: { bg: '#fff4d6', fg: '#7a5200' },
  Processing: { bg: '#e0ecff', fg: '#1b4fa0' },
  Shipped: { bg: '#e8e0ff', fg: '#4b2ea3' },
  Delivered: { bg: '#dcf5e3', fg: '#1d6b35' },
  Cancelled: { bg: '#fde2e2', fg: '#a12626' },
}

const styles = {
  page: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    color: '#1f2933',
    maxWidth: 880,
    margin: '40px auto',
    padding: '0 16px',
  },
  heading: { fontSize: 24, margin: '0 0 16px' },
  filters: { display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 16, alignItems: 'flex-end' },
  field: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14 },
  label: { fontWeight: 600 },
  input: {
    padding: '8px 10px',
    fontSize: 14,
    border: '1px solid #8a94a3',
    borderRadius: 6,
    minWidth: 220,
    color: 'inherit',
    background: '#fff',
  },
  tableWrap: { overflowX: 'auto', border: '1px solid #d5dbe3', borderRadius: 8 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 14 },
  th: { background: '#f3f5f8', borderBottom: '1px solid #d5dbe3', padding: 0 },
  sortButton: {
    all: 'unset',
    boxSizing: 'border-box',
    width: '100%',
    padding: '10px 12px',
    cursor: 'pointer',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  td: { padding: '10px 12px', borderBottom: '1px solid #eef1f4' },
  badge: { display: 'inline-block', padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 },
  empty: { padding: 24, textAlign: 'center', color: '#52606d' },
  pager: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, gap: 12, flexWrap: 'wrap' },
  pagerButtons: { display: 'flex', gap: 6, listStyle: 'none', margin: 0, padding: 0 },
  pageButton: {
    padding: '6px 12px',
    fontSize: 14,
    border: '1px solid #8a94a3',
    borderRadius: 6,
    background: '#fff',
    color: '#1f2933',
    cursor: 'pointer',
  },
  pageButtonActive: { background: '#1b4fa0', borderColor: '#1b4fa0', color: '#fff' },
  pageButtonDisabled: { opacity: 0.45, cursor: 'not-allowed' },
  status: { fontSize: 14, color: '#52606d' },
}

const focusCss = `
  .orders-screen button:focus-visible,
  .orders-screen input:focus-visible,
  .orders-screen select:focus-visible {
    outline: 3px solid #1b4fa0;
    outline-offset: 2px;
  }
  .orders-screen tbody tr:hover { background: #f8fafc; }
  .orders-screen .visually-hidden {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
  }
`

function compare(a, b, key) {
  const x = a[key]
  const y = b[key]
  if (typeof x === 'number') return x - y
  return String(x).localeCompare(String(y))
}

export default function Screen() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [sort, setSort] = useState({ key: 'id', direction: 'asc' })
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ORDERS.filter(
      (o) => (!q || o.customer.toLowerCase().includes(q)) && (status === 'All' || o.status === status),
    )
  }, [query, status])

  const sorted = useMemo(() => {
    const factor = sort.direction === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => compare(a, b, sort.key) * factor)
  }, [filtered, sort])

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * PAGE_SIZE
  const rows = sorted.slice(start, start + PAGE_SIZE)

  function handleSort(key) {
    setSort((prev) =>
      prev.key === key ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' } : { key, direction: 'asc' },
    )
    setPage(1)
  }

  const sortLabel = COLUMNS.find((c) => c.key === sort.key).label
  const summary =
    sorted.length === 0
      ? 'No orders match the current filters.'
      : `Showing ${start + 1}–${start + rows.length} of ${sorted.length} orders, sorted by ${sortLabel} ${
          sort.direction === 'asc' ? 'ascending' : 'descending'
        }. Page ${currentPage} of ${pageCount}.`

  return (
    <main className="orders-screen" style={styles.page}>
      <style>{focusCss}</style>
      <h1 style={styles.heading}>Customer Orders</h1>

      <div style={styles.filters} role="search" aria-label="Filter orders">
        <div style={styles.field}>
          <label htmlFor="customer-filter" style={styles.label}>
            Customer
          </label>
          <input
            id="customer-filter"
            type="search"
            placeholder="Search by name"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            style={styles.input}
          />
        </div>
        <div style={styles.field}>
          <label htmlFor="status-filter" style={styles.label}>
            Status
          </label>
          <select
            id="status-filter"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
            style={styles.input}
          >
            <option value="All">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <caption className="visually-hidden">
            Customer orders. Column headers are buttons that sort the table.
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const active = sort.key === col.key
                const ariaSort = active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
                return (
                  <th key={col.key} scope="col" aria-sort={ariaSort} style={{ ...styles.th, textAlign: col.align }}>
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      style={{
                        ...styles.sortButton,
                        justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start',
                      }}
                    >
                      {col.label}
                      <span aria-hidden="true" style={{ color: active ? '#1b4fa0' : '#9aa5b1' }}>
                        {active ? (sort.direction === 'asc' ? '▲' : '▼') : '↕'}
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
                <td colSpan={COLUMNS.length} style={styles.empty}>
                  No orders match the current filters.
                </td>
              </tr>
            ) : (
              rows.map((o) => {
                const color = STATUS_COLORS[o.status]
                return (
                  <tr key={o.id}>
                    <th scope="row" style={{ ...styles.td, textAlign: 'left', fontWeight: 600 }}>
                      #{o.id}
                    </th>
                    <td style={styles.td}>{o.customer}</td>
                    <td style={styles.td}>
                      <time dateTime={o.date}>{dateFormat.format(new Date(o.date))}</time>
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: color.bg, color: color.fg }}>{o.status}</span>
                    </td>
                    <td style={{ ...styles.td, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                      {currency.format(o.total)}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <div style={styles.pager}>
        <p style={styles.status} role="status" aria-live="polite">
          {summary}
        </p>
        <nav aria-label="Pagination">
          <ul style={styles.pagerButtons}>
            <li>
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                style={{ ...styles.pageButton, ...(currentPage === 1 ? styles.pageButtonDisabled : null) }}
              >
                Previous
              </button>
            </li>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => {
              const isCurrent = n === currentPage
              return (
                <li key={n}>
                  <button
                    type="button"
                    onClick={() => setPage(n)}
                    aria-current={isCurrent ? 'page' : undefined}
                    aria-label={`Page ${n}`}
                    style={{ ...styles.pageButton, ...(isCurrent ? styles.pageButtonActive : null) }}
                  >
                    {n}
                  </button>
                </li>
              )
            })}
            <li>
              <button
                type="button"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === pageCount}
                style={{ ...styles.pageButton, ...(currentPage === pageCount ? styles.pageButtonDisabled : null) }}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </main>
  )
}
