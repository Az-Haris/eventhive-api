export interface IBooking {
  event_id: number;
  tickets_booked: number;
}

export interface IEventBookingData {
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: number;
  status: string;
}
