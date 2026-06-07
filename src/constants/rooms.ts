export interface PhysicalRoom {
  id: number;
  number: string;
  categoryId: number;
  categoryName: string;
}

export const CATEGORY_LABELS: Record<number, string> = {
  1: 'Deluxe Room',
  2: 'Executive Room',
  3: 'Suite',
};

export function getRoomsForCategory(categoryId: number, categoryName: string): PhysicalRoom[] {
  return (CATEGORY_ROOM_CANDIDATES[categoryId] ?? []).map((room) => ({
    ...room,
    categoryId,
    categoryName,
  }));
}

/**
 * Maps category IDs to physical room IDs from seed data.
 * The API returns categories only; availability checks pick the first free room.
 */
export const CATEGORY_ROOM_CANDIDATES: Record<number, { id: number; number: string }[]> = {
  1: [
    { id: 2, number: '102' },
    { id: 3, number: '105' },
    { id: 4, number: '106' },
    { id: 5, number: '107' },
    { id: 6, number: '108' },
    { id: 7, number: '109' },
    { id: 8, number: '110' },
    { id: 9, number: '111' },
    { id: 10, number: '112' },
    { id: 11, number: '113' },
    { id: 1, number: '101' },
  ],
  2: [
    { id: 12, number: '201' },
    { id: 13, number: '202' },
    { id: 14, number: '203' },
  ],
  3: [{ id: 15, number: '301' }],
};

export const ALL_ROOMS: PhysicalRoom[] = Object.entries(CATEGORY_ROOM_CANDIDATES).flatMap(
  ([categoryId, rooms]) =>
    rooms.map((room) => ({
      ...room,
      categoryId: Number(categoryId),
      categoryName: CATEGORY_LABELS[Number(categoryId)] ?? 'Room',
    })),
);

const ROOM_BY_ID = new Map(ALL_ROOMS.map((room) => [room.id, room]));

export function getRoomLabel(roomId: number): string {
  const room = ROOM_BY_ID.get(roomId);
  return room ? `Room ${room.number}` : `Room #${roomId}`;
}

export const SPECIFIC_ROOM_SURCHARGE = 10;

export const DEFAULT_HOTEL_ID = Number(import.meta.env.VITE_DEFAULT_HOTEL_ID ?? 1);
export const DEFAULT_CUSTOMER_ID = Number(import.meta.env.VITE_DEFAULT_CUSTOMER_ID ?? 1);
