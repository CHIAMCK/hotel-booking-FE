import RefreshIcon from '@mui/icons-material/Refresh';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';
import { listBookings } from '@/api/bookings';
import { parseApiError } from '@/api/errors';
import type { Booking, Pagination } from '@/api/types';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { getRoomLabel, DEFAULT_CUSTOMER_ID } from '@/constants/rooms';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/dates';

const DEFAULT_LIMIT = 20;

function statusColor(status: string): 'success' | 'warning' | 'error' | 'default' {
  switch (status.toLowerCase()) {
    case 'confirmed':
      return 'success';
    case 'pending':
      return 'warning';
    case 'cancelled':
      return 'error';
    default:
      return 'default';
  }
}

export function BookingsList() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async (pageIndex: number) => {
    setLoading(true);
    setError(null);

    try {
      const result = await listBookings({
        user_id: DEFAULT_CUSTOMER_ID,
        page: pageIndex + 1,
        limit: DEFAULT_LIMIT,
      });
      setBookings(result.bookings);
      setPagination(result.pagination);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings(page);
  }, [fetchBookings, page]);

  const handlePageChange = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 3 }}
        >
          <Typography variant="h5">
            All bookings
          </Typography>
          <Tooltip title="Refresh">
            <span>
              <IconButton
                onClick={() => void fetchBookings(page)}
                disabled={loading}
                aria-label="Refresh bookings"
              >
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>

        <ErrorAlert error={error} onClose={() => setError(null)} />

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Room</TableCell>
                <TableCell>Check-in</TableCell>
                <TableCell>Check-out</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Per night</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading
                ? Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      {Array.from({ length: 7 }).map((__, cellIndex) => (
                        <TableCell key={cellIndex}>
                          <Skeleton />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : bookings.map((booking) => (
                    <TableRow key={booking.id} hover>
                      <TableCell>#{booking.id}</TableCell>
                      <TableCell>{getRoomLabel(booking.room_id)}</TableCell>
                      <TableCell>{formatDate(booking.start_time)}</TableCell>
                      <TableCell>{formatDate(booking.end_time)}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={booking.status}
                          color={statusColor(booking.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">
                        {formatCurrency(booking.price_per_night)}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {formatCurrency(booking.total_amount)}
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </TableContainer>

        {!loading && bookings.length === 0 && !error && (
          <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
            No bookings found.
          </Typography>
        )}

        {pagination && pagination.total_pages > 0 && (
          <TablePagination
            component="div"
            count={pagination.total}
            page={page}
            onPageChange={handlePageChange}
            rowsPerPage={pagination.limit}
            rowsPerPageOptions={[pagination.limit]}
          />
        )}
      </CardContent>
    </Card>
  );
}
