import { zodResolver } from '@hookform/resolvers/zod';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid2';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import { Controller, useForm } from 'react-hook-form';
import { searchRoomCategories } from '@/api/roomCategories';
import { parseApiError } from '@/api/errors';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { LoadingButton } from '@/components/common/LoadingButton';
import { DEFAULT_HOTEL_ID } from '@/constants/rooms';
import type { RoomCategory } from '@/api/types';
import { searchFormToParams, searchSchema, type SearchFormValues } from '@/schemas/searchSchema';
import type { SearchCriteria } from '@/store/bookingStore';

interface SearchStepProps {
  searchCriteria: SearchCriteria | null;
  error: string | null;
  onError: (message: string | null) => void;
  onComplete: (criteria: SearchCriteria, categories: RoomCategory[]) => void;
}

export function SearchStep({ searchCriteria, error, onError, onComplete }: SearchStepProps) {

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      checkIn: searchCriteria ? dayjs(searchCriteria.checkIn) : dayjs().add(1, 'day'),
      checkOut: searchCriteria ? dayjs(searchCriteria.checkOut) : dayjs().add(3, 'day'),
      guests: searchCriteria?.guests ?? 2,
    },
  });

  const checkIn = watch('checkIn');

  const onSubmit = handleSubmit(async (values) => {
    onError(null);

    const criteria = {
      hotelId: DEFAULT_HOTEL_ID,
      checkIn: values.checkIn.format('YYYY-MM-DD'),
      checkOut: values.checkOut.format('YYYY-MM-DD'),
      guests: values.guests,
    };

    try {
      const result = await searchRoomCategories(searchFormToParams(values, DEFAULT_HOTEL_ID));

      if (result.categories.length === 0) {
        onError(
          'No rooms are available for your selected dates or guest count. Try different dates or fewer guests.',
        );
        return;
      }

      onComplete(criteria, result.categories);
    } catch (err) {
      onError(parseApiError(err).message);
    }
  });

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Typography variant="h5" gutterBottom>
          Find your perfect room
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Enter your travel dates and number of guests to see available room types.
        </Typography>

        <ErrorAlert error={error} onClose={() => onError(null)} />

        <Box component="form" onSubmit={onSubmit} noValidate>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="checkIn"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    label="Check-in"
                    value={field.value}
                    onChange={field.onChange}
                    minDate={dayjs()}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        error: Boolean(errors.checkIn),
                        helperText: errors.checkIn?.message,
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="checkOut"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    label="Check-out"
                    value={field.value}
                    onChange={field.onChange}
                    minDate={
                      checkIn?.isValid()
                        ? checkIn.add(1, 'day')
                        : dayjs().add(1, 'day')
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        error: Boolean(errors.checkOut),
                        helperText: errors.checkOut?.message,
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="guests"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Guests"
                    type="number"
                    fullWidth
                    required
                    inputProps={{ min: 1, max: 10 }}
                    error={Boolean(errors.guests)}
                    helperText={errors.guests?.message}
                  />
                )}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <LoadingButton
              type="submit"
              variant="contained"
              size="large"
              loading={isSubmitting}
              startIcon={<SearchIcon />}
            >
              Search availability
            </LoadingButton>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
