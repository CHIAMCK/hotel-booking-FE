export interface ApiErrorResponse {
  error: string;
}

export interface RoomCategory {
  id: number;
  name: string;
  max_person: number;
  base_price: number;
  available_count: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface RoomCategorySearchResponse {
  categories: RoomCategory[];
  pagination: Pagination;
}

export interface RoomCategorySearchParams {
  hotel_id: number;
  check_in: string;
  check_out: string;
  guests: number;
  page?: number;
  limit?: number;
}

export interface RoomAvailabilityResponse {
  room_id: number;
  from: string;
  to: string;
  unavailable_dates: string[];
}

export interface CreateBookingRequest {
  room_id: number;
  customer_id: number;
  check_in: string;
  check_out: string;
  base_price: number;
}

export interface Booking {
  id: number;
  room_id: number;
  customer_id: number;
  start_time: string;
  end_time: string;
  status: string;
  total_amount: number;
  price_per_night: number;
  idempotency_key?: string;
}

export interface BookingListParams {
  user_id: number;
  page?: number;
  limit?: number;
}

export interface BookingListResponse {
  bookings: Booking[];
  pagination: Pagination;
}

export interface ResolvedRoom {
  roomId: number;
  roomNumber: string;
  category: RoomCategory;
  isSpecificRoom?: boolean;
  surcharge?: number;
}
