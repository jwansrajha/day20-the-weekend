import { describe, it, expect } from "vitest";
import { calculateTotal, filterEvents } from "./booking-utils";
import { Experience } from "./models";
const events: Experience[] = [
  {
    id: 1,
    title: "Pottery",
    category: "Creative",
    date: "Saturday",
    location: "Studio",
    price: 25,
    image: "",
    description: "",
  },
  {
    id: 2,
    title: "Cinema",
    category: "Outdoors",
    date: "Friday",
    location: "Garden",
    price: 15,
    image: "",
    description: "",
  },
];
describe("Weekend booking utilities", () => {
  it("calculates total for two guests", () =>
    expect(calculateTotal(25, 2)).toBe(50));
  it("searches without case sensitivity", () =>
    expect(filterEvents(events, "POTTERY", "All")).toEqual([events[0]]));
  it("filters by category", () =>
    expect(filterEvents(events, "", "Outdoors")).toEqual([events[1]]));
  it("returns no matches for unknown search", () =>
    expect(filterEvents(events, "unknown", "All")).toEqual([]));
});
