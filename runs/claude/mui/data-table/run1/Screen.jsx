import { useMemo, useState } from 'react';
import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from '@mui/material';

const visuallyHidden = {
  border: 0,
  clip: 'rect(0 0 0 0)',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  padding: 0,
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
};

const ORDERS = [
  { id: 'ORD-1001', customer: 'Alice Johnson', date: '2026-10-02', status: 'Delivered', total: 129.99 },
  { id: 'ORD-1002', customer: 'Brian Smith', date: '2026-10-04', status: 'Shipped', total: 58.5 },
  { id: 'ORD-1003', customer: 'Carla Gomez', date: '2026-10-05', status: 'Pending', total: 245.0 },
  { id: 'ORD-1004', customer: 'David Lee', date: '2026-10-08', status: 'Cancelled', total: 19.99 },
  { id: 'ORD-1005', customer: 'Emma Brown', date: '2026-10-11', status: 'Delivered', total: 312.4 },
  { id: 'ORD-1006', customer: 'Farid Khan', date: '2026-10-13', status: 'Processing', total: 87.25 },
  { id: 'ORD-1007', customer: 'Grace Kim', date: '2026-10-16', status: 'Shipped', total: 149.0 },
  { id: 'ORD-1008', customer: 'Hector Ruiz', date: '2026-10-19', status: 'Pending', total: 66.8 },
  { id: 'ORD-1009', customer: 'Isla Murphy', date: '2026-10-22', status: 'Delivered', total: 430.15 },
  { id: 'ORD-1010', customer: 'Jamal Wright', date: '2026-10-25', status: 'Processing', total: 74.0 },
  { id: 'ORD-1011', customer: 'Keiko Tanaka', date: '2026-10-29', status: 'Shipped', total: 205.6 },
  { id: 'ORD-1012', customer: 'Liam O’Connor', date: '2026-11-01', status: 'Cancelled', total: 39.95 },
];

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const STATUS_COLORS = {
  Pending: 'warning',
  Processing: 'info',
  Shipped: 'primary',
  Delivered: 'success',
  Cancelled: 'error',
};

const COLUMNS = [
  { id: 'id', label: 'Order #' },
  { id: 'customer', label: 'Customer' },
  { id: 'date', label: 'Date' },
  { id: 'status', label: 'Status' },
  { id: 'total', label: 'Total', numeric: true },
];

const ROWS_PER_PAGE = 5;

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateFormat = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

function compare(a, b, key) {
  if (key === 'total') return a.total - b.total;
  return String(a[key]).localeCompare(String(b[key]));
}

export default function Screen() {
  const [customerFilter, setCustomerFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [orderBy, setOrderBy] = useState('date');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(0);

  const rows = useMemo(() => {
    const query = customerFilter.trim().toLowerCase();
    const filtered = ORDERS.filter(
      (o) =>
        (!query || o.customer.toLowerCase().includes(query)) &&
        (statusFilter === 'All' || o.status === statusFilter)
    );
    const dir = order === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => dir * compare(a, b, orderBy));
  }, [customerFilter, statusFilter, orderBy, order]);

  const pageRows = rows.slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE);

  const handleSort = (columnId) => {
    if (orderBy === columnId) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setOrderBy(columnId);
      setOrder('asc');
    }
    setPage(0);
  };

  return (
    <Box component="main" sx={{ p: { xs: 2, md: 4 }, maxWidth: 960, mx: 'auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Customer Orders
      </Typography>

      <Box
        component="form"
        role="search"
        aria-label="Filter orders"
        onSubmit={(e) => e.preventDefault()}
        sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}
      >
        <TextField
          id="customer-filter"
          label="Filter by customer"
          value={customerFilter}
          onChange={(e) => {
            setCustomerFilter(e.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ minWidth: 240 }}
        />
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="status-filter-label">Status</InputLabel>
          <Select
            labelId="status-filter-label"
            id="status-filter"
            value={statusFilter}
            label="Status"
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="All">All statuses</MenuItem>
            {STATUSES.map((s) => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Typography role="status" aria-live="polite" variant="body2" sx={{ mb: 1 }}>
        {rows.length} {rows.length === 1 ? 'order' : 'orders'} found
      </Typography>

      <Paper variant="outlined">
        <TableContainer>
          <Table aria-labelledby="orders-caption">
            <caption id="orders-caption" style={visuallyHidden}>
              Customer orders. Select a column header to sort.
            </caption>
            <TableHead>
              <TableRow>
                {COLUMNS.map((col) => {
                  const active = orderBy === col.id;
                  return (
                    <TableCell
                      key={col.id}
                      align={col.numeric ? 'right' : 'left'}
                      sortDirection={active ? order : false}
                      sx={{ fontWeight: 600 }}
                    >
                      <TableSortLabel
                        active={active}
                        direction={active ? order : 'asc'}
                        onClick={() => handleSort(col.id)}
                      >
                        {col.label}
                        {active && (
                          <Box component="span" sx={visuallyHidden}>
                            {order === 'asc' ? ', sorted ascending' : ', sorted descending'}
                          </Box>
                        )}
                      </TableSortLabel>
                    </TableCell>
                  );
                })}
              </TableRow>
            </TableHead>
            <TableBody>
              {pageRows.map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell component="th" scope="row">
                    {o.id}
                  </TableCell>
                  <TableCell>{o.customer}</TableCell>
                  <TableCell>
                    <time dateTime={o.date}>{dateFormat.format(new Date(o.date))}</time>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={o.status}
                      color={STATUS_COLORS[o.status]}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">{currency.format(o.total)}</TableCell>
                </TableRow>
              ))}
              {pageRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 4 }}>
                    No orders match your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={rows.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={ROWS_PER_PAGE}
          rowsPerPageOptions={[ROWS_PER_PAGE]}
        />
      </Paper>
    </Box>
  );
}
