import dayjs, { type Dayjs } from 'dayjs';

export const DATE_FORMAT = 'YYYY-MM-DD';

export function formatDate(date: Dayjs | Date | string): string {
  return dayjs(date).format(DATE_FORMAT);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return dayjs(checkOut).diff(dayjs(checkIn), 'day');
}

export function enumerateStayDates(checkIn: string, checkOut: string): string[] {
  const dates: string[] = [];
  let cursor = dayjs(checkIn);
  const end = dayjs(checkOut);

  while (cursor.isBefore(end)) {
    dates.push(cursor.format(DATE_FORMAT));
    cursor = cursor.add(1, 'day');
  }

  return dates;
}

export function datesOverlapStay(
  unavailableDates: string[],
  checkIn: string,
  checkOut: string,
): boolean {
  const stayDates = new Set(enumerateStayDates(checkIn, checkOut));
  return unavailableDates.some((date) => stayDates.has(date));
}

/** Inclusive month start and exclusive end for availability API queries. */
export function monthAvailabilityRange(month: Dayjs): { from: string; to: string } {
  const start = month.startOf('month');
  return {
    from: start.format(DATE_FORMAT),
    to: start.add(1, 'month').format(DATE_FORMAT),
  };
}
