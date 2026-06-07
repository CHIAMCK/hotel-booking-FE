import { apiClient } from './client';
import type {
  Booking,
  BookingListParams,
  BookingListResponse,
  CreateBookingRequest,
} from './types';

export async function listBookings(
  params: BookingListParams,
): Promise<BookingListResponse> {
  const { data } = await apiClient.get<BookingListResponse>('/bookings', { params });
  return data;
}

export async function createBooking(payload: CreateBookingRequest): Promise<Booking> {
  const { data } = await apiClient.post<Booking>('/bookings', payload);
  return data;
}
