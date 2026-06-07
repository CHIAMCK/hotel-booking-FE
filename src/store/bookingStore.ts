export type BookingStep = 'search' | 'select-room' | 'confirm' | 'success';

export interface SearchCriteria {
  hotelId: number;
  checkIn: string;
  checkOut: string;
  guests: number;
}
