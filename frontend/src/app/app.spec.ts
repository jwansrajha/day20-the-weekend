import { TestBed } from "@angular/core/testing";
import { beforeEach, describe, it, expect, vi } from "vitest";
import { of, throwError } from "rxjs";
import { App } from "./app";
import { EventService } from "./event-service";
import { Experience } from "./models";
const event: Experience = {
  id: 1,
  title: "Pottery",
  category: "Creative",
  date: "Saturday",
  location: "Studio",
  price: 25,
  image: "pottery.svg",
  description: "Try clay",
};
describe("App component", () => {
  const api = {
    getEvents: vi.fn(),
    getBookings: vi.fn(),
    book: vi.fn(),
    cancel: vi.fn(),
  };
  beforeEach(async () => {
    vi.resetAllMocks();
    api.getEvents.mockReturnValue(of([event]));
    api.getBookings.mockReturnValue(of([]));
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: EventService, useValue: api }],
    }).compileComponents();
  });
  it("displays events received from the service", () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("Pottery");
  });
  it("filters events when a search is entered", () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[aria-label="Search experiences"]',
    );
    input.value = "unknown";
    input.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      "No experiences found.",
    );
  });
  it("does not submit an invalid booking", () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.componentInstance.open(event);
    fixture.componentInstance.submit();
    expect(api.book).not.toHaveBeenCalled();
    expect(fixture.componentInstance.form.invalid).toBe(true);
  });
  it("submits a valid booking and updates bookings", () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    api.book.mockReturnValue(
      of({
        id: 1,
        eventId: 1,
        eventTitle: "Pottery",
        name: "Jwan",
        email: "test@example.com",
        guests: 2,
        total: 50,
      }),
    );
    app.open(event);
    app.form.setValue({ name: "Jwan", email: "test@example.com", guests: 2 });
    app.submit();
    expect(api.book).toHaveBeenCalledWith({
      eventId: 1,
      name: "Jwan",
      email: "test@example.com",
      guests: 2,
    });
    expect(app.bookings().length).toBe(1);
  });
  it("shows an error when loading fails", () => {
    api.getEvents.mockReturnValue(throwError(() => new Error("offline")));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("Could not connect");
    expect(fixture.componentInstance.loading()).toBe(false);
  });

  it("uses the photographic source and keeps a fallback", () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const picture = fixture.nativeElement.querySelector("article picture");
    expect(picture.querySelector("source").getAttribute("srcset")).toBe(
      "photos/pottery.webp",
    );
    expect(picture.querySelector("img").getAttribute("src")).toBe(
      "pottery.svg",
    );
  });
  it("updates the total when the guest count changes", () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    app.open(event);
    app.changeGuests("3");
    expect(app.total()).toBe(75);
  });
  it("leaves the booking form open and shows a failed submission", () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    api.book.mockReturnValue(throwError(() => new Error("offline")));
    app.open(event);
    app.form.setValue({
      name: "Test Guest",
      email: "guest@example.com",
      guests: 2,
    });
    app.submit();
    fixture.detectChanges();
    expect(app.selected()).toBe(event);
    expect(app.saving()).toBe(false);
    expect(app.bookings()).toEqual([]);
    expect(fixture.nativeElement.textContent).toContain("Booking failed.");
  });
  it("removes a booking only after confirmed cancellation succeeds", () => {
    const booking = {
      id: 1,
      eventId: 1,
      eventTitle: "Pottery",
      name: "Test Guest",
      email: "guest@example.com",
      guests: 2,
      total: 50,
    };
    api.getBookings.mockReturnValue(of([booking]));
    api.cancel.mockReturnValue(of(undefined));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    const confirmation = vi.spyOn(window, "confirm").mockReturnValue(false);
    try {
      app.cancel(1);
      expect(api.cancel).not.toHaveBeenCalled();
      expect(app.bookings()).toEqual([booking]);
      confirmation.mockReturnValue(true);
      app.cancel(1);
      expect(api.cancel).toHaveBeenCalledWith(1);
      expect(app.bookings()).toEqual([]);
    } finally {
      confirmation.mockRestore();
    }
  });
  it("keeps a booking when cancellation fails", () => {
    const booking = {
      id: 1,
      eventId: 1,
      eventTitle: "Pottery",
      name: "Test Guest",
      email: "guest@example.com",
      guests: 2,
      total: 50,
    };
    api.getBookings.mockReturnValue(of([booking]));
    api.cancel.mockReturnValue(throwError(() => new Error("offline")));
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    const confirmation = vi.spyOn(window, "confirm").mockReturnValue(true);
    try {
      app.cancel(1);
      expect(app.bookings()).toEqual([booking]);
      expect(app.error()).toBe("Could not cancel booking.");
      expect(app.saving()).toBe(false);
    } finally {
      confirmation.mockRestore();
    }
  });
});
