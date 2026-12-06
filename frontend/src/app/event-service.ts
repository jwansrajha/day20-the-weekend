import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Experience, Booking, BookingRequest } from "./models";
@Injectable({ providedIn: "root" })
export class EventService {
  private http = inject(HttpClient);
  getEvents() {
    return this.http.get<Experience[]>("/api/events");
  }
  getBookings() {
    return this.http.get<Booking[]>("/api/bookings");
  }
  book(data: BookingRequest) {
    return this.http.post<Booking>("/api/bookings", data);
  }
  cancel(id: number) {
    return this.http.delete<void>(`/api/bookings/${id}`);
  }
}
