import { Experience } from "./models";
export function filterEvents(
  events: Experience[],
  search: string,
  category: string,
): Experience[] {
  return events.filter(
    (e) =>
      (category === "All" || e.category === category) &&
      `${e.title} ${e.location}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
}
export function calculateTotal(price: number, guests: number): number {
  return Math.round(price * guests * 100) / 100;
}
