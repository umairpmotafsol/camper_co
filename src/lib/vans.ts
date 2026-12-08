import data from "./vans-data.json";
import type { Van } from "./types";

export const VANS = data as Van[];

export const getVan = (slug: string) => VANS.find((v) => v.slug === slug.toLowerCase());

export const photo = (van: Pick<Van, "slug">, n: number) => `/vans/${van.slug}-${n}.webp`;
/** View-transition name shared by a van's card photo and its gallery photo, so one morphs into the other. */
export const vanPhotoName = (slug: string) => `van-photo-${slug}`;

export const AMENITIES: Record<string, string> = {
  kitchen: "Kitchen & utensils", hob: "Hob", oven: "Oven & grill", fridge: "Fridge", sink: "Sink",
  heating: "Diesel heater", hot_water: "Hot water", shower: "Shower", toilet: "Toilet", washroom: "Washroom & basin",
  fixed_bed: "Fixed bed", drop_down_bed: "Drop-down bed", bunk_beds: "Bunk beds", pop_top: "Pop-top roof",
  lounge: "Lounge & dining", swivel_seats: "Swivel cab seats", storage: "Storage", awning: "Awning",
  outdoor: "Outdoor table & chairs", windbreak: "Windbreak", hookup: "Electric hook-up", solar: "Solar panel",
  water: "Water hose", cables: "Hook-up cable", rear_camera: "Reversing camera", bike_rack: "2-bike rack", tow_bar: "Tow bar",
};

/** Closest vans to this one: same type first, then similar size, then similar price. */
export function similarVans(van: Van, count = 3) {
  return VANS.filter((x) => x.slug !== van.slug)
    .sort(
      (a, b) =>
        Number(a.category !== van.category) - Number(b.category !== van.category) ||
        Math.abs(a.berths - van.berths) - Math.abs(b.berths - van.berths) ||
        Math.abs(a.pricePerNight - van.pricePerNight) - Math.abs(b.pricePerNight - van.pricePerNight),
    )
    .slice(0, count);
}
