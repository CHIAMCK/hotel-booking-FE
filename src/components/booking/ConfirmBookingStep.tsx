import { zodResolver } from '@hookform/resolvers/zod';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useForm } from 'react-hook-form';
import { createBooking } from '@/api/bookings';
import { parseApiError } from '@/api/errors';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { LoadingButton } from '@/components/common/LoadingButton';
import { BookingSummary } from '@/components/booking/BookingSummary';
import { DEFAULT_CUSTOMER_ID } from '@/constants/rooms';
import type { Booking, ResolvedRoom } from '@/api/types';
import { confirmSchema, type ConfirmFormValues } from '@/schemas/confirmSchema';
import type { SearchCriteria } from '@/store/bookingStore';

interface ConfirmBookingStepProps {
  searchCriteria: SearchCriteria;
  resolvedRoom: ResolvedRoom;
  error: string | null;
  onError: (message: string | null) => void;
  onBack: () => void;
  onComplete: (booking: Booking) => void;
}

export function ConfirmBookingStep({
  searchCriteria,
  resolvedRoom,
  error,
  onError,
  onBack,
  onComplete,
}: ConfirmBookingStepProps) {

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ConfirmFormValues>({
    resolver: zodResolver(confirmSchema),
    defaultValues: {
      fullName: 'Jane Doe',
      email: 'jane.doe@example.com',
      phone: '+6011-5550100',
      specialRequests: '',
    },
  });

  const onSubmit = handleSubmit(async () => {
    onError(null);

    try {
      const booking = await createBooking({
        room_id: resolvedRoom.roomId,
        customer_id: DEFAULT_CUSTOMER_ID,
        check_in: searchCriteria.checkIn,
        check_out: searchCriteria.checkOut,
        base_price: resolvedRoom.category.base_price,
      });
      onComplete(booking);
    } catch (err) {
      onError(parseApiError(err).message);
    }
  });

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Typography variant="h5" gutterBottom>
          Confirm your booking
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Review your details and complete the reservation.
        </Typography>

        <ErrorAlert error={error} onClose={() => onError(null)} />

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 5 }}>
            <BookingSummary searchCriteria={searchCriteria} resolvedRoom={resolvedRoom} />
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <Box component="form" onSubmit={onSubmit} noValidate>
              <Stack spacing={2}>
                <TextField
                  label="Full name"
                  fullWidth
                  required
                  {...register('fullName')}
                  error={Boolean(errors.fullName)}
                  helperText={errors.fullName?.message}
                />
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  required
                  {...register('email')}
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                />
                <TextField
                  label="Phone"
                  fullWidth
                  required
                  {...register('phone')}
                  error={Boolean(errors.phone)}
                  helperText={errors.phone?.message}
                />
                <TextField
                  label="Special requests (optional)"
                  fullWidth
                  multiline
                  minRows={3}
                  {...register('specialRequests')}
                  error={Boolean(errors.specialRequests)}
                  helperText={errors.specialRequests?.message}
                />
              </Stack>

              <Stack direction="row" justifyContent="space-between" sx={{ mt: 3 }}>
                <LoadingButton startIcon={<ArrowBackIcon />} onClick={onBack} disabled={isSubmitting}>
                  Back
                </LoadingButton>
                <LoadingButton
                  type="submit"
                  variant="contained"
                  color="secondary"
                  loading={isSubmitting}
                  startIcon={<CheckIcon />}
                >
                  Confirm booking
                </LoadingButton>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
