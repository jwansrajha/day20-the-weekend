export interface Experience {
  id: number;
  title: string;
  category: string;
  date: string;
  location: string;
  price: number;
  image: string;
  description: string;
}
export interface Booking {
  id: number;
  eventId: number;
  eventTitle: string;
  name: string;
  email: string;
  guests: number;
  total: number;
}
export interface BookingRequest {
  eventId: number;
  name: string;
  email: string;
  guests: number;
}
