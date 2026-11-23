import { useMemo, useState } from "react";

const ORDERS = [
  { id: "ORD-1001", customer: "Alice Johnson", date: "2026-10-02", status: "Delivered", total: 129.99 },
  { id: "ORD-1002", customer: "Brian Smith", date: "2026-10-05", status: "Shipped", total: 59.5 },
  { id: "ORD-1003", customer: "Carmen Diaz", date: "2026-10-07", status: "Pending", total: 240.0 },
  { id: "ORD-1004", customer: "David Lee", date: "2026-10-09", status: "Cancelled", total: 18.75 },
  { id: "ORD-1005", customer: "Elena Petrova", date: "2026-10-12", status: "Delivered", total: 310.4 },
  { id: "ORD-1006", customer: "Farid Khan", date: "2026-10-15", status: "Processing", total: 87.2 },
  { id: "ORD-1007", customer: "Grace Kim", date: "2026-10-18", status: "Shipped", total: 145.0 },
  { id: "ORD-1008", customer: "Hiro Tanaka", date: "2026-10-21", status: "Pending", total: 66.99 },
  { id: "ORD-1009", customer: "Isabel Moreno", date: "2026-10-24", status: "Delivered", total: 502.3 },
  { id: "ORD-1010", customer: "James O'Connor", date: "2026-10-28", status: "Processing", total: 34.1 },
  { id: "ORD-1011", customer: "Alice Johnson", date: "2026-11-01", status: "Shipped", total: 99.0 },
  { id: "ORD-1012", customer: "Kofi Mensah", date: "2026-11-04", status: "Cancelled", total: 210.65 },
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
const dateFmt = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

const STATUS_COLORS = {
  Pending: { bg: "#fff4d6", fg: "#6b4e00" },
  Processing: { bg: "#e0ecff", fg: "#1d3f8a" },
  Shipped: { bg: "#ede4ff", fg: "#4b2a8f" },
  Delivered: { bg: "#dcf5e3", fg: "#1c5e32" },
  Cancelled: { bg: "#fde2e2", fg: "#8a1c1c" },
};

const styles = `
.orders { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1f2933; max-width: 900px; margin: 2rem auto; padding: 0 1rem; }
.orders h1 { font-size: 1.5rem; margin: 0 0 1rem; }
.orders .filters { display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem; align-items: flex-end; }
.orders .field { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.875rem; font-weight: 600; }
.orders input, .orders select { font: inherit; font-weight: 400; padding: 0.45rem 0.6rem; border: 1px solid #8a949e; border-radius: 6px; min-width: 200px; background: #fff; color: inherit; }
.orders input:focus-visible, .orders select:focus-visible, .orders button:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }
.orders .reset { font: inherit; padding: 0.45rem 0.9rem; border: 1px solid #8a949e; border-radius: 6px; background: #f5f7fa; cursor: pointer; }
.orders .reset:hover { background: #e9edf2; }
.orders .table-wrap { overflow-x: auto; border: 1px solid #d5dbe1; border-radius: 8px; }
.orders table { width: 100%; border-collapse: collapse; font-size: 0.95rem; }
.orders caption { text-align: left; padding: 0.75rem 1rem; font-size: 0.875rem; color: #4a5560; caption-side: top; }
.orders th, .orders td { padding: 0.65rem 1rem; text-align: left; border-bottom: 1px solid #e4e8ec; }
.orders th { background: #f5f7fa; padding: 0; }
.orders th.num, .orders td.num { text-align: right; }
.orders tbody tr:last-child td { border-bottom: none; }
.orders tbody tr:hover { background: #fafbfc; }
.orders .sort-btn { all: unset; box-sizing: border-box; display: flex; width: 100%; align-items: center; gap: 0.4rem; padding: 0.65rem 1rem; font-weight: 600; cursor: pointer; }
.orders th.num .sort-btn { justify-content: flex-end; }
.orders .sort-btn:hover { background: #e9edf2; }
.orders .sort-btn:focus-visible { outline: 3px solid #2563eb; outline-offset: -3px; }
.orders .arrow { font-size: 0.75rem; color: #4a5560; width: 0.8em; }
.orders .badge { display: inline-block; padding: 0.15rem 0.6rem; border-radius: 999px; font-size: 0.8rem; font-weight: 600; }
.orders .empty { text-align: center; padding: 2rem 1rem; color: #4a5560; }
.orders .pager { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; margin-top: 1rem; font-size: 0.875rem; }
.orders .pager ul { list-style: none; display: flex; gap: 0.35rem; margin: 0; padding: 0; }
.orders .pager button { font: inherit; min-width: 2.25rem; padding: 0.4rem 0.7rem; border: 1px solid #8a949e; border-radius: 6px; background: #fff; cursor: pointer; }
.orders .pager button:hover:not(:disabled) { background: #e9edf2; }
.orders .pager button[aria-current="page"] { background: #1d4ed8; border-color: #1d4ed8; color: #fff; }
.orders .pager button:disabled { opacity: 0.5; cursor: not-allowed; }
.orders .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`;

export default function Screen() {
  const [customerQuery, setCustomerQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState({ key: "date", dir: "desc" });
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    return ORDERS.filter(
      (o) => (!q || o.customer.toLowerCase().includes(q)) && (status === "All" || o.status === status)
    );
  }, [customerQuery, status]);

  const sorted = useMemo(() => {
    const { key, dir } = sort;
    const factor = dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      const cmp = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
      return cmp * factor;
    });
  }, [filtered, sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const rows = sorted.slice(start, start + PAGE_SIZE);

  const toggleSort = (key) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
    setPage(1);
  };

  const resetFilters = () => {
    setCustomerQuery("");
    setStatus("All");
    setPage(1);
  };

  const sortLabel = COLUMNS.find((c) => c.key === sort.key).label;
  const summary =
    sorted.length === 0
      ? "No orders match the current filters."
      : `Showing ${start + 1}–${start + rows.length} of ${sorted.length} orders, sorted by ${sortLabel} ${
          sort.dir === "asc" ? "ascending" : "descending"
        }.`;

  return (
    <main className="orders">
      <style>{styles}</style>
      <h1>Customer Orders</h1>

      <form className="filters" role="search" aria-label="Filter orders" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="customer-filter">Customer</label>
          <input
            id="customer-filter"
            type="search"
            placeholder="Search by name"
            value={customerQuery}
            onChange={(e) => {
              setCustomerQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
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
        </div>
        <button type="button" className="reset" onClick={resetFilters}>
          Clear filters
        </button>
      </form>

      <div className="table-wrap">
        <table>
          <caption>
            Orders <span className="sr-only">— select a column header to sort</span>
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const active = sort.key === col.key;
                const ariaSort = active ? (sort.dir === "asc" ? "ascending" : "descending") : "none";
                return (
                  <th key={col.key} scope="col" aria-sort={ariaSort} className={col.numeric ? "num" : undefined}>
                    <button type="button" className="sort-btn" onClick={() => toggleSort(col.key)}>
                      {col.label}
                      <span className="arrow" aria-hidden="true">
                        {active ? (sort.dir === "asc" ? "▲" : "▼") : "↕"}
                      </span>
                    </button>
                  </th>
                );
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
              rows.map((o) => {
                const c = STATUS_COLORS[o.status];
                return (
                  <tr key={o.id}>
                    <th scope="row" style={{ background: "transparent", padding: "0.65rem 1rem", fontWeight: 600 }}>
                      {o.id}
                    </th>
                    <td>{o.customer}</td>
                    <td>
                      <time dateTime={o.date}>{dateFmt.format(new Date(o.date))}</time>
                    </td>
                    <td>
                      <span className="badge" style={{ background: c.bg, color: c.fg }}>
                        {o.status}
                      </span>
                    </td>
                    <td className="num">{currency.format(o.total)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="pager">
        <p role="status" aria-live="polite" style={{ margin: 0 }}>
          {summary}
        </p>
        <nav aria-label="Pagination">
          <ul>
            <li>
              <button type="button" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1}>
                Previous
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
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </main>
  );
}
