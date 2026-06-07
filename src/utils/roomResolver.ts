import { getRoomAvailability } from '@/api/rooms';
import { parseApiError } from '@/api/errors';
import type { ResolvedRoom, RoomCategory } from '@/api/types';
import { CATEGORY_ROOM_CANDIDATES } from '@/constants/rooms';
import { datesOverlapStay } from '@/utils/dates';

function generateRandomRoomNumber(categoryId: number): string {
  const floor = Math.max(categoryId, 1);
  const min = floor * 100 + 1;
  const max = floor * 100 + 99;
  return String(Math.floor(Math.random() * (max - min + 1)) + min);
}

export async function resolveAvailableRoom(
  category: RoomCategory,
  checkIn: string,
  checkOut: string,
): Promise<ResolvedRoom> {
  const candidates = CATEGORY_ROOM_CANDIDATES[category.id] ?? [];

  if (candidates.length === 0) {
    throw new Error(`No rooms configured for category "${category.name}"`);
  }

  const errors: string[] = [];

  for (const candidate of candidates) {
    try {
      const availability = await getRoomAvailability(candidate.id, checkIn, checkOut);
      const hasConflict = datesOverlapStay(
        availability.unavailable_dates,
        checkIn,
        checkOut,
      );

      if (!hasConflict) {
        return {
          roomId: candidate.id,
          roomNumber: generateRandomRoomNumber(category.id),
          category,
        };
      }
    } catch (error) {
      const apiError = parseApiError(error);
      errors.push(`Room ${candidate.number}: ${apiError.message}`);
    }
  }

  throw new Error(
    errors.length > 0
      ? `No rooms available for the selected dates. ${errors[0]}`
      : 'No rooms available for the selected dates in this category.',
  );
}
