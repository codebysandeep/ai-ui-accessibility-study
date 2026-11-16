import { useMemo, useState } from "react";

const ORDERS = [
  { id: "ORD-1001", customer: "Alice Johnson", date: "2026-10-02", status: "Delivered", total: 129.99 },
  { id: "ORD-1002", customer: "Brian Smith", date: "2026-10-04", status: "Shipped", total: 59.5 },
  { id: "ORD-1003", customer: "Carmen Diaz", date: "2026-10-05", status: "Pending", total: 240.0 },
  { id: "ORD-1004", customer: "David Lee", date: "2026-10-07", status: "Cancelled", total: 18.75 },
  { id: "ORD-1005", customer: "Elena Petrova", date: "2026-10-09", status: "Delivered", total: 312.4 },
  { id: "ORD-1006", customer: "Farid Khan", date: "2026-10-11", status: "Processing", total: 87.2 },
  { id: "ORD-1007", customer: "Grace Kim", date: "2026-10-12", status: "Shipped", total: 145.0 },
  { id: "ORD-1008", customer: "Hiro Tanaka", date: "2026-10-15", status: "Pending", total: 64.99 },
  { id: "ORD-1009", customer: "Isabel Moreau", date: "2026-10-18", status: "Delivered", total: 499.0 },
  { id: "ORD-1010", customer: "James O'Connor", date: "2026-10-20", status: "Processing", total: 33.3 },
  { id: "ORD-1011", customer: "Kavya Rao", date: "2026-10-23", status: "Shipped", total: 210.85 },
  { id: "ORD-1012", customer: "Liam Brown", date: "2026-10-26", status: "Cancelled", total: 75.0 },
];

const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
const PAGE_SIZE = 5;

const COLUMNS = [
  { key: "id", label: "Order #" },
  { key: "customer", label: "Customer" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "total", label: "Total", numeric: true },
];

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dateFormat = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

const STATUS_COLORS = {
  Pending: { bg: "#fff4d6", fg: "#7a5200" },
  Processing: { bg: "#e0ecff", fg: "#1f4fa3" },
  Shipped: { bg: "#ece3ff", fg: "#5b2fa8" },
  Delivered: { bg: "#ddf5e4", fg: "#1d6b37" },
  Cancelled: { bg: "#fde2e2", fg: "#a12626" },
};

const css = `
.orders { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1f2937; max-width: 900px; margin: 2rem auto; padding: 0 1rem; }
.orders h1 { font-size: 1.5rem; margin: 0 0 1rem; }
.orders-filters { display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem; }
.orders-field { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.875rem; font-weight: 600; }
.orders-field input, .orders-field select { font: inherit; font-weight: 400; padding: 0.45rem 0.6rem; border: 1px solid #6b7280; border-radius: 6px; min-width: 200px; background: #fff; color: inherit; }
.orders :focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }
.orders-table-wrap { overflow-x: auto; border: 1px solid #d1d5db; border-radius: 8px; }
.orders table { width: 100%; border-collapse: collapse; font-size: 0.95rem; }
.orders caption { text-align: left; padding: 0.75rem 1rem; font-size: 0.875rem; color: #4b5563; }
.orders th, .orders td { padding: 0.65rem 1rem; text-align: left; border-top: 1px solid #e5e7eb; }
.orders thead th { background: #f3f4f6; padding: 0; border-top: none; }
.orders .num { text-align: right; font-variant-numeric: tabular-nums; }
.orders-sort { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 0.35rem; width: 100%; padding: 0.65rem 1rem; font-weight: 600; cursor: pointer; }
.orders .num .orders-sort { justify-content: flex-end; }
.orders-sort:hover { background: #e5e7eb; }
.orders-sort:focus-visible { outline: 3px solid #2563eb; outline-offset: -3px; }
.orders-arrow { font-size: 0.75rem; color: #4b5563; }
.orders tbody tr:hover { background: #f9fafb; }
.orders-badge { display: inline-block; padding: 0.15rem 0.6rem; border-radius: 999px; font-size: 0.8rem; font-weight: 600; }
.orders-empty { text-align: center; padding: 2rem 1rem; color: #4b5563; }
.orders-pager { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-top: 1rem; font-size: 0.875rem; }
.orders-pager ul { display: flex; gap: 0.35rem; list-style: none; margin: 0; padding: 0; }
.orders-pager button { font: inherit; min-width: 2.25rem; padding: 0.4rem 0.7rem; border: 1px solid #6b7280; border-radius: 6px; background: #fff; color: inherit; cursor: pointer; }
.orders-pager button:hover:not(:disabled) { background: #f3f4f6; }
.orders-pager button[aria-current="page"] { background: #1d4ed8; border-color: #1d4ed8; color: #fff; }
.orders-pager button:disabled { opacity: 0.5; cursor: not-allowed; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`;

export default function Screen() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState({ key: "date", dir: "desc" });
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = ORDERS.filter(
      (o) => (status === "All" || o.status === status) && o.customer.toLowerCase().includes(q)
    );
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      const cmp = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
      return cmp * factor;
    });
  }, [query, status, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageRows = rows.slice(start, start + PAGE_SIZE);

  const toggleSort = (key) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
    setPage(1);
  };

  const sortLabel = COLUMNS.find((c) => c.key === sort.key).label;
  const summary =
    rows.length === 0
      ? "No orders match the current filters."
      : `Showing ${start + 1}–${start + pageRows.length} of ${rows.length} orders, sorted by ${sortLabel} ${
          sort.dir === "asc" ? "ascending" : "descending"
        }. Page ${currentPage} of ${pageCount}.`;

  return (
    <main className="orders">
      <style>{css}</style>
      <h1>Customer orders</h1>

      <div className="orders-filters" role="search" aria-label="Filter orders">
        <label className="orders-field">
          Customer
          <input
            type="search"
            value={query}
            placeholder="Search by name"
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <label className="orders-field">
          Status
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {summary}
      </p>

      <div className="orders-table-wrap">
        <table>
          <caption>Customer orders. Select a column header to sort.</caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const active = sort.key === col.key;
                const ariaSort = active ? (sort.dir === "asc" ? "ascending" : "descending") : "none";
                return (
                  <th key={col.key} scope="col" aria-sort={ariaSort} className={col.numeric ? "num" : undefined}>
                    <button type="button" className="orders-sort" onClick={() => toggleSort(col.key)}>
                      {col.label}
                      <span className="orders-arrow" aria-hidden="true">
                        {active ? (sort.dir === "asc" ? "▲" : "▼") : "↕"}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="orders-empty">
                  No orders match the current filters.
                </td>
              </tr>
            ) : (
              pageRows.map((o) => (
                <tr key={o.id}>
                  <th scope="row" style={{ fontWeight: 500 }}>
                    {o.id}
                  </th>
                  <td>{o.customer}</td>
                  <td>
                    <time dateTime={o.date}>{dateFormat.format(new Date(o.date))}</time>
                  </td>
                  <td>
                    <span
                      className="orders-badge"
                      style={{ background: STATUS_COLORS[o.status].bg, color: STATUS_COLORS[o.status].fg }}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td className="num">{currency.format(o.total)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <nav className="orders-pager" aria-label="Orders pagination">
        <span aria-hidden="true">
          {rows.length === 0 ? "0 orders" : `${start + 1}–${start + pageRows.length} of ${rows.length}`}
        </span>
        <ul>
          <li>
            <button type="button" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1}>
              Previous<span className="sr-only"> page</span>
            </button>
          </li>
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
            <li key={n}>
              <button
                type="button"
                onClick={() => setPage(n)}
                aria-current={n === currentPage ? "page" : undefined}
                aria-label={`Page ${n}`}
              >
                {n}
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => setPage(currentPage + 1)} disabled={currentPage === pageCount}>
              Next<span className="sr-only"> page</span>
            </button>
          </li>
        </ul>
      </nav>
    </main>
  );
}
