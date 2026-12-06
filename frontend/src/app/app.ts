import { Component, computed, inject, signal, OnInit } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { forkJoin, finalize } from "rxjs";
import { EventService } from "./event-service";
import { Experience, Booking } from "./models";
import { filterEvents, calculateTotal } from "./booking-utils";
@Component({
  selector: "app-root",
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
})
export class App implements OnInit {
  private api = inject(EventService);
  private fb = inject(FormBuilder);
  events = signal<Experience[]>([]);
  bookings = signal<Booking[]>([]);
  search = signal("");
  category = signal("All");
  categories = ["All", "Creative", "Lifestyle", "Outdoors"];
  loading = signal(false);
  saving = signal(false);
  error = signal("");
  message = signal("");
  selected = signal<Experience | null>(null);
  page = signal<"events" | "bookings">("events");
  guests = signal(1);
  filtered = computed(() =>
    filterEvents(this.events(), this.search(), this.category()),
  );
  total = computed(() =>
    calculateTotal(this.selected()?.price ?? 0, this.guests()),
  );
  form = this.fb.nonNullable.group({
    name: [
      "",
      [
        Validators.required,
        Validators.pattern(/.*\S.*/),
        Validators.maxLength(100),
      ],
    ],
    email: [
      "",
      [Validators.required, Validators.email, Validators.maxLength(150)],
    ],
    guests: [
      1,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(6),
        Validators.pattern(/^[1-6]$/),
      ],
    ],
  });
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set("");
    forkJoin({ events: this.api.getEvents(), bookings: this.api.getBookings() })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (r) => {
          this.events.set(r.events);
          this.bookings.set(r.bookings);
        },
        error: () =>
          this.error.set(
            "Could not connect. Please start the backend and try again.",
          ),
      });
  }
  open(event: Experience) {
    this.selected.set(event);
    this.form.reset({ name: "", email: "", guests: 1 });
    this.guests.set(1);
    this.error.set("");
    this.message.set("");
  }
  close() {
    if (!this.saving()) this.selected.set(null);
  }
  changeGuests(value: string) {
    this.guests.set(Number(value));
  }
  submit() {
    const event = this.selected();
    if (!event || this.saving()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set("");
    this.api
      .book({ eventId: event.id, ...this.form.getRawValue() })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (b) => {
          this.bookings.update((items) => [b, ...items]);
          this.selected.set(null);
          this.message.set("Your weekend is booked! See you there.");
        },
        error: () => this.error.set("Booking failed. Please try again."),
      });
  }
  cancel(id: number) {
    if (this.saving() || !confirm("Cancel this booking?")) return;
    this.saving.set(true);
    this.error.set("");
    this.message.set("");
    this.api
      .cancel(id)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.bookings.update((items) => items.filter((b) => b.id !== id));
          this.message.set("Booking cancelled.");
        },
        error: () => this.error.set("Could not cancel booking."),
      });
  }
  navigate(page: "events" | "bookings") {
    this.page.set(page);
    this.message.set("");
  }
}
