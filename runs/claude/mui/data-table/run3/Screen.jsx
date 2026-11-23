import { useMemo, useState } from 'react';
import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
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
  { id: 'ORD-1002', customer: 'Brian Chen', date: '2026-10-04', status: 'Shipped', total: 54.5 },
  { id: 'ORD-1003', customer: 'Carla Gomez', date: '2026-10-05', status: 'Pending', total: 310.0 },
  { id: 'ORD-1004', customer: 'David Smith', date: '2026-10-08', status: 'Cancelled', total: 75.25 },
  { id: 'ORD-1005', customer: 'Emma Wilson', date: '2026-10-10', status: 'Delivered', total: 42.0 },
  { id: 'ORD-1006', customer: 'Farid Khan', date: '2026-10-12', status: 'Processing', total: 199.95 },
  { id: 'ORD-1007', customer: 'Grace Lee', date: '2026-10-15', status: 'Shipped', total: 88.4 },
  { id: 'ORD-1008', customer: 'Hiro Tanaka', date: '2026-10-18', status: 'Pending', total: 15.99 },
  { id: 'ORD-1009', customer: 'Isabel Rossi', date: '2026-10-21', status: 'Delivered', total: 420.75 },
  { id: 'ORD-1010', customer: 'Jamal Brown', date: '2026-10-25', status: 'Processing', total: 63.1 },
  { id: 'ORD-1011', customer: 'Alice Johnson', date: '2026-10-29', status: 'Shipped', total: 249.0 },
  { id: 'ORD-1012', customer: 'Kenji Mori', date: '2026-11-01', status: 'Cancelled', total: 33.33 },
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
const dateFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

function compare(a, b, key) {
  if (typeof a[key] === 'number') return a[key] - b[key];
  return String(a[key]).localeCompare(String(b[key]));
}

export default function Screen() {
  const [customerFilter, setCustomerFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [orderBy, setOrderBy] = useState('date');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const query = customerFilter.trim().toLowerCase();
    return ORDERS.filter(
      (o) =>
        (!query || o.customer.toLowerCase().includes(query)) &&
        (statusFilter === 'All' || o.status === statusFilter),
    );
  }, [customerFilter, statusFilter]);

  const sorted = useMemo(() => {
    const dir = order === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => dir * compare(a, b, orderBy));
  }, [filtered, order, orderBy]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / ROWS_PER_PAGE));
  const safePage = Math.min(page, pageCount - 1);
  const visibleRows = sorted.slice(safePage * ROWS_PER_PAGE, safePage * ROWS_PER_PAGE + ROWS_PER_PAGE);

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

      <Stack
        component="form"
        role="search"
        aria-label="Filter orders"
        onSubmit={(e) => e.preventDefault()}
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 2 }}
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
            label="Status"
            value={statusFilter}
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
      </Stack>

      <Typography role="status" aria-live="polite" variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {sorted.length === 1 ? '1 order found' : `${sorted.length} orders found`}
      </Typography>

      <Paper>
        <TableContainer>
          <Table aria-labelledby="orders-caption">
            <caption id="orders-caption" style={visuallyHidden}>
              Customer orders. Column headers are buttons that sort the table.
            </caption>
            <TableHead>
              <TableRow>
                {COLUMNS.map((col) => (
                  <TableCell
                    key={col.id}
                    align={col.numeric ? 'right' : 'left'}
                    sortDirection={orderBy === col.id ? order : false}
                    sx={{ fontWeight: 'bold' }}
                  >
                    <TableSortLabel
                      active={orderBy === col.id}
                      direction={orderBy === col.id ? order : 'asc'}
                      onClick={() => handleSort(col.id)}
                    >
                      {col.label}
                      {orderBy === col.id && (
                        <Box component="span" sx={visuallyHidden}>
                          {order === 'desc' ? ', sorted descending' : ', sorted ascending'}
                        </Box>
                      )}
                    </TableSortLabel>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {visibleRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 4 }}>
                    No orders match the current filters.
                  </TableCell>
                </TableRow>
              ) : (
                visibleRows.map((o) => (
                  <TableRow key={o.id} hover>
                    <TableCell component="th" scope="row">
                      {o.id}
                    </TableCell>
                    <TableCell>{o.customer}</TableCell>
                    <TableCell>
                      <time dateTime={o.date}>{dateFormat.format(new Date(o.date))}</time>
                    </TableCell>
                    <TableCell>
                      <Chip label={o.status} color={STATUS_COLORS[o.status]} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">{currency.format(o.total)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={sorted.length}
          page={safePage}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={ROWS_PER_PAGE}
          rowsPerPageOptions={[ROWS_PER_PAGE]}
        />
      </Paper>
    </Box>
  );
}
