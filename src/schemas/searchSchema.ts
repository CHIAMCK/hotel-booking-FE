import dayjs from 'dayjs';
import { z } from 'zod';
import { DATE_FORMAT } from '@/utils/dates';

function requiredDayjs(message: string) {
  return z.custom<dayjs.Dayjs>(
    (value): value is dayjs.Dayjs => dayjs.isDayjs(value) && value.isValid(),
    message,
  );
}

export const searchSchema = z
  .object({
    checkIn: requiredDayjs('Check-in date is required').refine(
      (value) => !value.isBefore(dayjs().startOf('day')),
      'Check-in cannot be in the past',
    ),
    checkOut: requiredDayjs('Check-out date is required').refine(
      (value) => !value.isBefore(dayjs().startOf('day')),
      'Check-out cannot be in the past',
    ),
    guests: z.coerce
      .number({ invalid_type_error: 'Number of guests is required' })
      .int('Guests must be a whole number')
      .min(1, 'At least 1 guest is required')
      .max(10, 'Maximum 10 guests per search'),
  })
  .superRefine((data, ctx) => {
    if (!data.checkOut.isAfter(data.checkIn)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Check-out must be after check-in',
        path: ['checkOut'],
      });
    }
  });

export type SearchFormValues = z.infer<typeof searchSchema>;

export function searchFormToParams(values: SearchFormValues, hotelId: number) {
  return {
    hotel_id: hotelId,
    check_in: values.checkIn.format(DATE_FORMAT),
    check_out: values.checkOut.format(DATE_FORMAT),
    guests: values.guests,
  };
}
