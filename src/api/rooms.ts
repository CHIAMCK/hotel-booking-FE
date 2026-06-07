import { apiClient } from './client';
import type { RoomAvailabilityResponse } from './types';

export async function getRoomAvailability(
  roomId: number,
  from: string,
  to: string,
): Promise<RoomAvailabilityResponse> {
  const { data } = await apiClient.get<RoomAvailabilityResponse>(
    `/rooms/${roomId}/availability`,
    { params: { from, to } },
  );
  return data;
}
