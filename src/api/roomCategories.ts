import { apiClient } from './client';
import type { RoomCategorySearchParams, RoomCategorySearchResponse } from './types';

export async function searchRoomCategories(
  params: RoomCategorySearchParams,
): Promise<RoomCategorySearchResponse> {
  const { data } = await apiClient.get<RoomCategorySearchResponse>('/room-categories', {
    params,
  });
  return data;
}
