import { TestBed } from "@angular/core/testing";
import { provideHttpClient } from "@angular/common/http";
import {
  provideHttpClientTesting,
  HttpTestingController,
} from "@angular/common/http/testing";
import { beforeEach, afterEach, describe, it, expect } from "vitest";
import { EventService } from "./event-service";
describe("EventService", () => {
  let service: EventService;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EventService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it("gets bookings using GET", () => {
    service.getBookings().subscribe((b) => expect(b).toEqual([]));
    const req = http.expectOne("/api/bookings");
    expect(req.request.method).toBe("GET");
    req.flush([]);
  });
  it("returns HTTP errors to the caller", () => {
    let status = 0;
    service.getEvents().subscribe({ error: (e) => (status = e.status) });
    http
      .expectOne("/api/events")
      .flush("Unavailable", { status: 503, statusText: "Service Unavailable" });
    expect(status).toBe(503);
  });
  it("gets events using GET", () => {
    service.getEvents().subscribe((events) => expect(events).toEqual([]));
    const req = http.expectOne("/api/events");
    expect(req.request.method).toBe("GET");
    req.flush([]);
  });
  it("sends booking using POST", () => {
    const data = {
      eventId: 1,
      name: "Jwan",
      email: "test@example.com",
      guests: 2,
    };
    service.book(data).subscribe((b) => expect(b.total).toBe(50));
    const req = http.expectOne("/api/bookings");
    expect(req.request.method).toBe("POST");
    expect(req.request.body).toEqual(data);
    req.flush({ ...data, id: 1, eventTitle: "Pottery", total: 50 });
  });
  it("cancels using DELETE", () => {
    service.cancel(1).subscribe();
    const req = http.expectOne("/api/bookings/1");
    expect(req.request.method).toBe("DELETE");
    req.flush(null);
  });
});
