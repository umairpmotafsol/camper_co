import type { DateRange, Selection, Van } from "./types";

/* Hire rules, the same as the prototype: 3 nights minimum (7 for pick-ups in July and August),
   28 nights maximum, nothing in the past. Dates are ISO days handled at UTC noon so that
   daylight saving never moves a day. */

export const MAX_NIGHTS = 28;
export const EXTRA_DRIVER_FEE = 25;
export const PET_DEPOSIT = 150;

const DAY = 864e5;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export const parseDay = (iso: string) => new Date(iso + "T12:00:00Z");
export const isoOf = (d: Date) => d.toISOString().slice(0, 10);

export function todayISO() {
  const t = new Date();
  return isoOf(new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), 12)));
}

export function addDays(iso: string, n: number) {
  const d = parseDay(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return isoOf(d);
}

export const isPeak = (iso: string) => [6, 7].includes(parseDay(iso).getUTCMonth());
export const minNights = (from: string) => (isPeak(from) ? 7 : 3);
export const nightsBetween = (from: string, to: string) => Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / DAY);

/** Every night of a stay: from the pick-up day up to, not including, the return day. */
export function nightsOf(range: DateRange) {
  const out: string[] = [];
  for (let d = range.from; d < range.to; d = addDays(d, 1)) out.push(d);
  return out;
}

export type RangeProblem = "format" | "past" | "short" | "long" | "taken";

/** Checks a range against the hire rules and, if given, the nights already booked. */
export function checkRange(range: Partial<DateRange> | null | undefined, held?: ReadonlySet<string>): RangeProblem | null {
  if (!range?.from || !range.to || !ISO.test(range.from) || !ISO.test(range.to)) return "format";
  if (range.from < todayISO()) return "past";
  const n = nightsBetween(range.from, range.to);
  if (n < minNights(range.from)) return "short";
  if (n > MAX_NIGHTS) return "long";
  if (held && nightsOf(range as DateRange).some((d) => held.has(d))) return "taken";
  return null;
}

export function rangeFrom(sel: Selection | null | undefined): DateRange | null {
  return sel?.from && sel.to ? { from: sel.from, to: sel.to } : null;
}

/** Reads ?from=&to= into a range, or null if missing or against the rules. */
export function rangeFromParams(params: URLSearchParams): DateRange | null {
  const r = { from: params.get("from") ?? "", to: params.get("to") ?? "" };
  return checkRange(r) ? null : r;
}

export type Quote = { nights: number; hire: number; extras: number; total: number; deposit: number };

export function quote(van: Van, range: DateRange, opts: { extraDriver?: boolean; pet?: boolean } = {}): Quote {
  const nights = nightsBetween(range.from, range.to);
  const hire = van.pricePerNight * nights;
  const extras = opts.extraDriver ? EXTRA_DRIVER_FEE : 0;
  return { nights, hire, extras, total: hire + extras, deposit: van.deposit + (opts.pet ? PET_DEPOSIT : 0) };
}

/* ---------- formatting ---------- */

export const gbp = (n: number) => "£" + n.toLocaleString("en-GB");

export const fmt = (iso: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(parseDay(iso));

export const SHORT_DAY: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
export const LONG_DAY: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" };

export const fmtRange = (r: DateRange) => `${fmt(r.from, SHORT_DAY)} – ${fmt(r.to, SHORT_DAY)}`;

export const monthLabel = (y: number, m: number) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m, 1, 12)));

export const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

export const bytes = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
