import { Injectable } from "@angular/core";
import { of, throwError } from "rxjs";
import { calculateTotal } from "./booking-utils";
import { demoExperiences } from "./demo-experiences";
import { Booking, BookingRequest } from "./models";

// GitHub Pages build only. Nothing is transmitted or stored after a reload.
@Injectable({ providedIn: "root" })
export class EventService {
  private bookings: Booking[] = [];
  private nextId = 1;

  getEvents() {
    return of(demoExperiences);
  }

  getBookings() {
    return of([...this.bookings]);
  }

  book(data: BookingRequest) {
    const event = demoExperiences.find((item) => item.id === data.eventId);
    if (!event) return throwError(() => new Error("Unknown experience"));
    const booking: Booking = {
      ...data,
      id: this.nextId++,
      eventTitle: event.title,
      total: calculateTotal(event.price, data.guests),
    };
    this.bookings.unshift(booking);
    return of(booking);
  }

  cancel(id: number) {
    this.bookings = this.bookings.filter((booking) => booking.id !== id);
    return of(undefined);
  }
}
