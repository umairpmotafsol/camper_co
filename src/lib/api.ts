/* The site's only door to data. Each function matches an endpoint of the CamperCo API
   (vans.list, vans.calendar, bookings.create, bookings.byReference, documents upload,
   contact.send). Until camper_co_backend exists they run in the browser against local
   data and localStorage, so swapping in real requests later changes this file only. */

import { addDays, checkRange, nightsBetween, nightsOf, quote, todayISO } from "./hire";
import type { Booking, BookingInput, Customer, DateRange, DocumentKind, EnquiryInput, UploadedDocument, Van } from "./types";
import { VANS, getVan } from "./vans";

export class ApiError extends Error {
  constructor(message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

const BOOKINGS_KEY = "cc:bookings";
const ENQUIRIES_KEY = "cc:enquiries";
const LAST_BOOKING_KEY = "cc:lastBooking";

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

const sameName = (a: string, b: string) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();

/* ---------- availability ---------- */

/* Sample bookings so the calendars show something real-looking. Fixed per van, counted from today. */
function sampleNights(slug: string) {
  let h = [...slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const next = () => (h = (h * 1103515245 + 12345) >>> 0) % 1000;
  const out: string[] = [];
  let start = addDays(todayISO(), 4 + (next() % 12));
  for (let i = 0; i < 6; i++) {
    const len = 3 + (next() % 6);
    out.push(...nightsOf({ from: start, to: addDays(start, len) }));
    start = addDays(start, len + 5 + (next() % 24));
  }
  return out;
}

function heldNights(slug: string) {
  const held = new Set(sampleNights(slug));
  for (const b of read<Booking[]>(BOOKINGS_KEY, [])) {
    if (b.vanSlug === slug && b.status !== "cancelled") nightsOf(b).forEach((d) => held.add(d));
  }
  return held;
}

export type VanWithAvailability = Van & { available: boolean | null };

/** vans.list: every van, and whether it's free for the dates if dates are given. */
export async function listVans(dates?: DateRange | null): Promise<{ dates: DateRange | null; vans: VanWithAvailability[] }> {
  await wait(150);
  return {
    dates: dates ?? null,
    vans: VANS.map((v) => ({ ...v, available: dates ? !nightsOf(dates).some((d) => heldNights(v.slug).has(d)) : null })),
  };
}

/** vans.calendar: the nights already taken for one van, about six months ahead. */
export async function getCalendar(slug: string): Promise<{ from: string; to: string; held: string[] }> {
  await wait(150);
  const from = todayISO();
  const to = addDays(from, 190);
  return { from, to, held: [...heldNights(slug)].filter((d) => d >= from && d <= to).sort() };
}

/* ---------- bookings ---------- */

const REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newReference = () => "TC-" + Array.from({ length: 6 }, () => REF_CHARS[Math.floor(Math.random() * REF_CHARS.length)]).join("");

export const REFERENCE_PATTERN = /^TC-[A-Z0-9]{6}$/;
export const normaliseReference = (s: string) => s.trim().toUpperCase().replace(/\s+/g, "");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTCODE_RE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const PHONE_RE = /^[+\d][\d\s()-]{8,}$/;

/** The same checks the server will make. Returns a message per field. */
export function validateCustomer(c: Customer, termsAccepted: boolean) {
  const e: Record<string, string> = {};
  if (c.fullName.trim().split(/\s+/).length < 2) e.fullName = "Enter your first and last name, as on your driving licence.";
  if (!EMAIL_RE.test(c.email.trim())) e.email = "Enter an email address like name@example.com.";
  if (!PHONE_RE.test(c.phone.trim())) e.phone = "Enter a phone number we can call, with the area code.";
  if (!c.address1.trim()) e.address1 = "Enter the first line of your address.";
  if (!c.town.trim()) e.town = "Enter your town or city.";
  if (!POSTCODE_RE.test(c.postcode.trim())) e.postcode = "Enter a UK postcode, like LS1 4DY.";
  if (!termsAccepted) e.termsAccepted = "Please read and accept the hire terms to send your request.";
  return e;
}

/** bookings.create: stores a pending request and returns its reference. */
export async function createBooking(input: BookingInput): Promise<{ reference: string }> {
  await wait(600);
  const van = getVan(input.vanSlug);
  if (!van) throw new ApiError("We couldn't find that van. Please choose it again from the fleet.");
  const problem = checkRange(input, heldNights(van.slug));
  if (problem === "taken") throw new ApiError("Someone has just booked some of those nights. Please choose other dates.");
  if (problem) throw new ApiError("Those dates don't meet our hire rules. Please choose them again.");
  const fields = validateCustomer(input.customer, input.termsAccepted);
  if (Object.keys(fields).length) throw new ApiError("Some details need another look.", fields);

  const q = quote(van, input, input);
  const booking: Booking = {
    reference: newReference(),
    vanSlug: van.slug,
    from: input.from,
    to: input.to,
    nights: nightsBetween(input.from, input.to),
    people: input.people,
    extraDriver: input.extraDriver,
    pet: input.pet,
    customer: Object.fromEntries(Object.entries(input.customer).map(([k, v]) => [k, v.trim()])) as Customer,
    hireTotal: q.total,
    deposit: q.deposit,
    status: "pending",
    createdAt: new Date().toISOString(),
    documents: [],
  };
  write(BOOKINGS_KEY, [...read<Booking[]>(BOOKINGS_KEY, []), booking]);
  sessionStorage.setItem(LAST_BOOKING_KEY, JSON.stringify({ reference: booking.reference, fullName: booking.customer.fullName }));
  return { reference: booking.reference };
}

/** bookings.byReference: needs the full name on the booking, so a reference alone reveals nothing. */
export async function getBooking(reference: string, fullName: string): Promise<Booking> {
  await wait(300);
  const ref = normaliseReference(reference);
  const b = read<Booking[]>(BOOKINGS_KEY, []).find((x) => x.reference === ref);
  if (!b || !sameName(b.customer.fullName, fullName)) {
    throw new ApiError("We couldn't find a booking with that reference and name. Check both match your confirmation email.");
  }
  return b;
}

/** The name the customer just booked under in this tab, so the confirmation shows without asking. */
export function lastBookingName(reference: string): string | null {
  try {
    const last = JSON.parse(sessionStorage.getItem(LAST_BOOKING_KEY) ?? "null");
    return last?.reference === normaliseReference(reference) ? last.fullName : null;
  } catch {
    return null;
  }
}

/* ---------- documents ---------- */

export const MAX_FILE_BYTES = 8 * 1024 * 1024;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "application/pdf"];
export const ACCEPT_ATTR = ".jpg,.jpeg,.png,.webp,.heic,.heif,.pdf," + ACCEPTED_TYPES.join(",");

export function checkFile(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const typeOk = ACCEPTED_TYPES.includes(file.type) || ["jpg", "jpeg", "png", "webp", "heic", "heif", "pdf"].includes(ext);
  if (!typeOk) return "That file type isn't accepted. Send a photo (JPG, PNG, WebP or HEIC) or a PDF.";
  if (file.size > MAX_FILE_BYTES) return "That file is over 8 MB. Try a smaller photo or a PDF.";
  return null;
}

/** POST /api/documents: attaches files to a booking. Only the file details are kept in this mock. */
export async function uploadDocuments(reference: string, fullName: string, files: { kind: DocumentKind; file: File }[]): Promise<UploadedDocument[]> {
  await wait(900);
  const all = read<Booking[]>(BOOKINGS_KEY, []);
  const b = all.find((x) => x.reference === normaliseReference(reference));
  if (!b || !sameName(b.customer.fullName, fullName)) throw new ApiError("We couldn't match that booking. Please find it again.");
  for (const f of files) {
    const problem = checkFile(f.file);
    if (problem) throw new ApiError(problem);
  }
  const now = new Date().toISOString();
  const added = files.map(({ kind, file }) => ({ kind, fileName: file.name, size: file.size, type: file.type, uploadedAt: now }));
  b.documents = [...b.documents.filter((d) => !files.some((f) => f.kind === d.kind)), ...added];
  write(BOOKINGS_KEY, all);
  return b.documents;
}

/* ---------- contact ---------- */

export function validateEnquiry(e: EnquiryInput) {
  const out: Record<string, string> = {};
  if (!e.name.trim()) out.name = "Enter your name.";
  if (!EMAIL_RE.test(e.email.trim())) out.email = "Enter an email address like name@example.com, so we can reply.";
  if (e.phone.trim() && !PHONE_RE.test(e.phone.trim())) out.phone = "Check the phone number, or leave it blank.";
  if (e.message.trim().length < 10) out.message = "Tell us a little more, so we can give you a proper answer.";
  return out;
}

/** contact.send: stores an enquiry for the team. Silently drops anything that filled the honeypot. */
export async function sendContact(input: EnquiryInput): Promise<void> {
  await wait(600);
  if (input.website) return;
  const fields = validateEnquiry(input);
  if (Object.keys(fields).length) throw new ApiError("Some details need another look.", fields);
  const enquiry = { name: input.name.trim(), email: input.email.trim(), phone: input.phone.trim(), message: input.message.trim() };
  write(ENQUIRIES_KEY, [...read<unknown[]>(ENQUIRIES_KEY, []), { ...enquiry, status: "new", createdAt: new Date().toISOString() }]);
}
