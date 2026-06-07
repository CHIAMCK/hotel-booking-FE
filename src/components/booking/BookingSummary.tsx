import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ResolvedRoom } from '@/api/types';
import type { SearchCriteria } from '@/store/bookingStore';
import { formatCurrency } from '@/utils/currency';
import { nightsBetween } from '@/utils/dates';

interface BookingSummaryProps {
  searchCriteria: SearchCriteria;
  resolvedRoom: ResolvedRoom;
}

export function BookingSummary({ searchCriteria, resolvedRoom }: BookingSummaryProps) {
  const nights = nightsBetween(searchCriteria.checkIn, searchCriteria.checkOut);
  const roomTotal = resolvedRoom.category.base_price * nights;
  const surcharge = resolvedRoom.surcharge ?? 0;
  const estimatedTotal = roomTotal + surcharge;

  const roomNumberLabel = resolvedRoom.isSpecificRoom
    ? `Room ${resolvedRoom.roomNumber}`
    : 'Assigned at check-in';

  return (
    <Paper variant="outlined" sx={{ p: 2.5, bgcolor: 'grey.50' }}>
      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
        Booking summary
      </Typography>
      <Stack spacing={1}>
        <SummaryRow label="Room type" value={resolvedRoom.category.name} />
        <SummaryRow label="Room number" value={roomNumberLabel} />
        <SummaryRow label="Check-in" value={searchCriteria.checkIn} />
        <SummaryRow label="Check-out" value={searchCriteria.checkOut} />
        <SummaryRow label="Guests" value={String(searchCriteria.guests)} />
        <Divider sx={{ my: 1 }} />
        <SummaryRow
          label={`Room rate (${nights} night${nights === 1 ? '' : 's'})`}
          value={formatCurrency(roomTotal)}
        />
        {surcharge > 0 && (
          <SummaryRow
            label="Specific room selection"
            value={formatCurrency(surcharge)}
          />
        )}
        <SummaryRow
          label="Estimated total"
          value={formatCurrency(estimatedTotal)}
          emphasize
        />
      </Stack>
    </Paper>
  );
}

function SummaryRow({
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
        variant={emphasize ? 'subtitle1' : 'body2'}
        fontWeight={emphasize ? 700 : 500}
        sx={{ textAlign: 'right', flex: 1, wordBreak: 'break-word' }}
      >
        {value}
      </Typography>
    </Stack>
  );
}
