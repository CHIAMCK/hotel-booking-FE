import EventBusyIcon from '@mui/icons-material/EventBusy';
import RefreshIcon from '@mui/icons-material/Refresh';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickersDay, type PickersDayProps } from '@mui/x-date-pickers/PickersDay';
import dayjs, { type Dayjs } from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import type { PhysicalRoom } from '@/constants/rooms';
import { useRoomsAvailability } from '@/hooks/useRoomsAvailability';
import { DATE_FORMAT, enumerateStayDates } from '@/utils/dates';

function createAvailabilityDay(
  unavailableDates: Set<string>,
  highlightDates: Set<string>,
) {
  return function AvailabilityDay({
    day,
    outsideCurrentMonth,
    ...other
  }: PickersDayProps<Dayjs>) {
    const dateKey = day.format(DATE_FORMAT);
    const isUnavailable = !outsideCurrentMonth && unavailableDates.has(dateKey);
    const isHighlighted = !outsideCurrentMonth && highlightDates.has(dateKey);

    return (
      <PickersDay
        {...other}
        day={day}
        outsideCurrentMonth={outsideCurrentMonth}
        disabled={isUnavailable}
        sx={{
          ...(isHighlighted &&
            !isUnavailable && {
              boxSizing: 'border-box',
              border: 2,
              borderColor: 'primary.main',
              fontWeight: 700,
            }),
          ...(isUnavailable && {
            boxSizing: 'border-box',
            border: 2,
            borderColor: 'error.main',
            color: 'error.main',
            fontWeight: 600,
            '&:hover': {
              bgcolor: 'transparent',
            },
            '&.Mui-disabled': {
              color: 'error.main',
              opacity: 1,
            },
          }),
        }}
      />
    );
  };
}

interface RoomAvailabilityPanelProps {
  room: PhysicalRoom;
  initialMonth?: string;
  highlightStay?: { checkIn: string; checkOut: string };
}

export function RoomAvailabilityPanel({
  room,
  initialMonth,
  highlightStay,
}: RoomAvailabilityPanelProps) {
  const [visibleMonth, setVisibleMonth] = useState(() =>
    initialMonth ? dayjs(initialMonth).startOf('month') : dayjs().startOf('month'),
  );
  const { availability, loading, error, isRefreshing, refresh } =
    useRoomsAvailability(visibleMonth, [room.id]);

  const unavailableDates = useMemo(
    () => new Set(availability[room.id] ?? []),
    [availability, room.id],
  );

  const highlightDates = useMemo(() => {
    if (!highlightStay) {
      return new Set<string>();
    }
    return new Set(enumerateStayDates(highlightStay.checkIn, highlightStay.checkOut));
  }, [highlightStay]);

  const AvailabilityDay = useMemo(
    () => createAvailabilityDay(unavailableDates, highlightDates),
    [unavailableDates, highlightDates],
  );

  useEffect(() => {
    if (initialMonth) {
      setVisibleMonth(dayjs(initialMonth).startOf('month'));
    }
  }, [initialMonth]);

  return (
    <Box
      sx={{
        mt: 3,
        pt: 3,
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h6">
            Room {room.number} availability
          </Typography>
        </Box>

        <Stack direction="row" alignItems="center" spacing={1}>
          <Tooltip title="Refresh now">
            <span>
              <IconButton
                size="small"
                onClick={refresh}
                disabled={loading || isRefreshing}
                aria-label="Refresh availability"
              >
                <RefreshIcon
                  fontSize="small"
                  sx={{
                    animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
                    '@keyframes spin': {
                      from: { transform: 'rotate(0deg)' },
                      to: { transform: 'rotate(360deg)' },
                    },
                  }}
                />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>

      {error && (
        <Typography variant="body2" color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <Box
        sx={{
          borderRadius: 2,
          border: 1,
          borderColor: 'divider',
          p: { xs: 1, sm: 2 },
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ px: 1, pb: 1 }}
        >
          <Typography variant="subtitle1">
            {dayjs(visibleMonth).format('MMMM YYYY')}
          </Typography>
          <Chip
            size="small"
            icon={<EventBusyIcon />}
            label={`${unavailableDates.size} booked`}
            variant="outlined"
          />
        </Stack>

        {loading ? (
          <Skeleton variant="rounded" height={300} sx={{ mx: 'auto', maxWidth: 320 }} />
        ) : (
          <DateCalendar
            referenceDate={visibleMonth}
            value={null}
            onMonthChange={(month) => setVisibleMonth(month.startOf('month'))}
            disablePast
            slots={{ day: AvailabilityDay }}
            sx={{ mx: 'auto', maxWidth: 360 }}
          />
        )}

        <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" sx={{ pb: 1 }}>
          <LegendDot variant="available" label="Available" />
          <LegendDot variant="yourStay" label="Your stay" />
          <LegendDot variant="booked" label="Booked" />
        </Stack>
      </Box>
    </Box>
  );
}

const LEGEND_DOT_SX = {
  available: {
    boxSizing: 'border-box',
    bgcolor: 'background.paper',
    border: 1,
    borderColor: 'divider',
  },
  yourStay: {
    boxSizing: 'border-box',
    bgcolor: 'background.paper',
    border: 2,
    borderColor: 'primary.main',
  },
  booked: {
    boxSizing: 'border-box',
    bgcolor: 'background.paper',
    border: 2,
    borderColor: 'error.main',
  },
} as const;

function LegendDot({
  variant,
  label,
}: {
  variant: keyof typeof LEGEND_DOT_SX;
  label: string;
}) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.75}>
      <Box
        sx={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          ...LEGEND_DOT_SX[variant],
        }}
      />
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Stack>
  );
}
