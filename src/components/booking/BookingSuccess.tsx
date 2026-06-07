import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Booking, ResolvedRoom } from '@/api/types';
import { formatCurrency } from '@/utils/currency';

interface BookingSuccessProps {
  booking: Booking;
  resolvedRoom: ResolvedRoom | null;
  onReset: () => void;
}

export function BookingSuccess({ booking, resolvedRoom, onReset }: BookingSuccessProps) {

  return (
    <Card>
      <CardContent sx={{ p: { xs: 3, sm: 5 }, textAlign: 'center' }}>
        <CheckCircleOutlineIcon color="success" sx={{ fontSize: 64, mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          Booking confirmed!
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Your reservation has been confirmed. A confirmation email will be sent shortly.
        </Typography>

        <Box sx={{ maxWidth: 420, mx: 'auto', textAlign: 'left' }}>
          <Stack spacing={1.5}>
            <DetailRow label="Confirmation #" value={`#${booking.id}`} />
            <DetailRow label="Room" value={resolvedRoom?.category.name ?? `Room ${booking.room_id}`} />
            <DetailRow label="Room number" value={resolvedRoom?.roomNumber ?? String(booking.room_id)} />
            <DetailRow label="Status" value={booking.status} />
            <Divider />
            <DetailRow label="Total charged" value={formatCurrency(booking.total_amount)} emphasize />
          </Stack>
        </Box>

        <Button variant="contained" sx={{ mt: 4 }} onClick={onReset}>
          Book another stay
        </Button>
      </CardContent>
    </Card>
  );
}

function DetailRow({
  label,
  value,
  emphasize = false,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      alignItems="flex-start"
      spacing={2}
    >
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ flexShrink: 0, minWidth: '40%' }}
      >
        {label}
      </Typography>
      <Typography
        variant={emphasize ? 'h6' : 'body2'}
        fontWeight={emphasize ? 700 : 500}
        sx={{ textAlign: 'right', flex: 1, wordBreak: 'break-word' }}
      >
        {value}
      </Typography>
    </Stack>
  );
}
