/* The site's only door to data. Each function matches an endpoint of the CamperCo API
   (vans.list, vans.calendar, bookings.create, bookings.byReference, documents upload,
   payments.balance, payments.createCheckout, payments.checkoutResult, extensions.get, extensions.signAndPay,
   extensions.result, contact.send). Until camper_co_backend exists they run in the browser against local
   data and localStorage, so swapping in real requests later changes this file only. */

import { addDays, checkRange, nightsBetween, nightsOf, quote, todayISO } from "./hire";
import type { Balance, Booking, BookingInput, CheckoutResult, Customer, DateRange, DocumentKind, EnquiryInput, ExtensionOffer, ExtensionState, UploadedDocument, Van } from "./types";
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

/** The bookings saved in this browser. Any saved as requests, before bookings were confirmed straight away, count as confirmed. */
const storedBookings = (): Booking[] =>
  read<Booking[]>(BOOKINGS_KEY, []).map((b) => ((b.status as string) === "pending" ? { ...b, status: "confirmed" } : b));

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
  for (const b of storedBookings()) {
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
  if (!termsAccepted) e.termsAccepted = "Please read and accept the hire terms to book.";
  return e;
}

/** bookings.create: books the van straight away (no approval step) and returns the reference. */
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
    status: "confirmed",
    createdAt: new Date().toISOString(),
    documents: [],
  };
  write(BOOKINGS_KEY, [...storedBookings(), booking]);
  sessionStorage.setItem(LAST_BOOKING_KEY, JSON.stringify({ reference: booking.reference, fullName: booking.customer.fullName }));
  return { reference: booking.reference };
}

/** bookings.byReference: needs the full name on the booking, so a reference alone reveals nothing. */
export async function getBooking(reference: string, fullName: string): Promise<Booking> {
  await wait(300);
  const ref = normaliseReference(reference);
  const b = storedBookings().find((x) => x.reference === ref);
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
  const all = storedBookings();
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

/* ---------- payments ---------- */

/* Customers pay the hire (all of it or in parts) by card through Stripe Checkout. The backend
   creates the Checkout session, Stripe takes the card on its own page, and Stripe's webhook tells
   the backend the money has arrived, which records it against the booking. The site never sees
   card details. The security deposit is not paid here: it is taken at collection. */

/** The smallest part payment, unless the whole outstanding balance is less than this. */
export const MIN_PART_PAYMENT = 50;

const CHECKOUT_KEY = "cc:checkouts";

/* A confirmed sample booking, part paid, so the payment page can be tried before the backend exists.
   Reference TC-DEMO26, email demo@thecamperco.uk. Remove with the rest of this mock. */
export const DEMO_PAYMENT = { reference: "TC-DEMO26", email: "demo@thecamperco.uk" };

function bookingsWithDemo(): Booking[] {
  const all = storedBookings();
  if (all.some((b) => b.reference === DEMO_PAYMENT.reference)) return all;
  const van = VANS[0];
  const range = { from: addDays(todayISO(), 24), to: addDays(todayISO(), 28) };
  const q = quote(van, range, {});
  const demo: Booking = {
    reference: DEMO_PAYMENT.reference, vanSlug: van.slug, ...range, nights: q.nights, people: 2, extraDriver: false, pet: false,
    customer: { fullName: "Sam Demo", email: DEMO_PAYMENT.email, phone: "07700 900000", address1: "1 Sample Street", address2: "", town: "Leeds", postcode: "LS1 4DY" },
    hireTotal: q.total, deposit: q.deposit, status: "confirmed", createdAt: new Date().toISOString(), documents: [],
    payments: [{ id: "pay_demo", amount: Math.round(q.total * 0.3), paidAt: new Date().toISOString() }],
  };
  write(BOOKINGS_KEY, [...all, demo]);
  return [...all, demo];
}

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function balanceOf(b: Booking): Balance {
  const paid = (b.payments ?? []).reduce((s, p) => s + p.amount, 0);
  return { booking: b, paid, outstanding: Math.max(0, b.hireTotal - paid) };
}

function findForPayment(all: Booking[], reference: string, email: string) {
  const b = all.find((x) => x.reference === normaliseReference(reference));
  if (!b || !sameEmail(b.customer.email, email)) {
    throw new ApiError("We couldn't find a booking with that reference and email. Check both match your confirmation email.");
  }
  return b;
}

/** Why an amount can't be paid, or null if it can. The same rules the server checks. */
export function paymentProblem(amount: number, outstanding: number): string | null {
  if (!Number.isInteger(amount) || amount < 1) return "Enter an amount in whole pounds.";
  if (amount > outstanding) return `That's more than you owe. The most you can pay is £${outstanding.toLocaleString("en-GB")}.`;
  if (amount < Math.min(MIN_PART_PAYMENT, outstanding)) return `Part payments start at £${MIN_PART_PAYMENT}.`;
  return null;
}

/** payments.balance: what has been paid and what is left. Needs the email on the booking. */
export async function getBalance(reference: string, email: string): Promise<Balance> {
  await wait(400);
  return balanceOf(findForPayment(bookingsWithDemo(), reference, email));
}

/** payments.createCheckout: opens a Stripe Checkout session for this amount and returns its URL.
    The real session sends the customer back to /pay/complete?session_id=…, or to /pay?ref=…&cancelled=1.
    This mock skips Stripe's page and goes straight to the return page. */
export async function startCheckout(reference: string, email: string, amount: number): Promise<{ url: string }> {
  await wait(700);
  const b = findForPayment(bookingsWithDemo(), reference, email);
  if (b.status === "cancelled") throw new ApiError("This booking has been cancelled, so there's nothing to pay.");
  const problem = paymentProblem(amount, balanceOf(b).outstanding);
  if (problem) throw new ApiError(problem);
  const id = "cs_test_" + Array.from({ length: 16 }, () => REF_CHARS[Math.floor(Math.random() * REF_CHARS.length)]).join("");
  write(CHECKOUT_KEY, { ...read<Record<string, unknown>>(CHECKOUT_KEY, {}), [id]: { reference: b.reference, amount, done: false } });
  return { url: `/pay/complete?session_id=${id}` };
}

/** payments.checkoutResult: how a Checkout session ended. The backend asks Stripe; the payment itself
    is recorded by Stripe's webhook, so refreshing this page never records it twice. */
export async function getCheckoutResult(sessionId: string): Promise<CheckoutResult> {
  await wait(500);
  const sessions = read<Record<string, { reference: string; amount: number; done: boolean }>>(CHECKOUT_KEY, {});
  const session = sessions[sessionId];
  if (!session) throw new ApiError("We couldn't find that payment. If money has left your account, call us and we'll sort it out.");
  const all = bookingsWithDemo();
  const b = all.find((x) => x.reference === session.reference);
  if (!b) throw new ApiError("We couldn't find the booking for this payment. Please call us.");
  if (!session.done) {
    b.payments = [...(b.payments ?? []), { id: "pay_" + sessionId.slice(-10), amount: session.amount, paidAt: new Date().toISOString() }];
    session.done = true;
    write(BOOKINGS_KEY, all);
    write(CHECKOUT_KEY, sessions);
  }
  const { paid, outstanding } = balanceOf(b);
  return { reference: b.reference, amount: session.amount, status: "paid", paid, outstanding, hireTotal: b.hireTotal };
}

/* ---------- extending a hire ---------- */

const EXTENSIONS_KEY = "cc:extensions";

/** Read the offer in an extension link. The backend will look up a one-time token instead; for now
    the admin puts the offer itself in the link (base64url JSON). */
function decodeOffer(token: string): ExtensionOffer {
  try {
    const b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4)), (c) => c.charCodeAt(0));
    const offer = JSON.parse(new TextDecoder().decode(bytes)) as ExtensionOffer;
    if (!offer.id || !REFERENCE_PATTERN.test(offer.reference) || !(offer.due >= 0)) throw new Error();
    return offer;
  } catch {
    throw new ApiError("This extension link isn't complete. Open it again from your email, or call us.");
  }
}

/** extensions.get: the offer behind a link, and whether it's still open. */
export async function getExtension(token: string): Promise<{ offer: ExtensionOffer; state: ExtensionState }> {
  await wait(400);
  const offer = decodeOffer(token);
  const state = read<Record<string, ExtensionState>>(EXTENSIONS_KEY, {})[offer.id] ?? { status: "open" };
  return { offer, state };
}

/** extensions.signAndPay: save the customer's signature on the updated agreement and open Stripe
    Checkout for what's due. Stripe's webhook then confirms the extension and the updated agreement is
    emailed. This mock goes straight to the return page. */
export async function signAndPayExtension(token: string, signature: { name: string; image: string }): Promise<{ url: string }> {
  await wait(700);
  const offer = decodeOffer(token);
  const states = read<Record<string, ExtensionState>>(EXTENSIONS_KEY, {});
  if (states[offer.id]?.status === "paid") throw new ApiError("This extension is already paid for.");
  if (!signature.name.trim() || !signature.image) throw new ApiError("Please sign the updated agreement first.");
  const id = "cs_test_" + Array.from({ length: 16 }, () => REF_CHARS[Math.floor(Math.random() * REF_CHARS.length)]).join("");
  write(CHECKOUT_KEY, { ...read<Record<string, unknown>>(CHECKOUT_KEY, {}), [id]: { extension: token, amount: offer.due, done: false } });
  return { url: `/extend/complete?session_id=${id}` };
}

/** extensions.result: how the payment for an extension ended. Recorded once, however often it's read. */
export async function getExtensionResult(sessionId: string): Promise<ExtensionOffer> {
  await wait(500);
  const sessions = read<Record<string, { extension?: string; amount: number; done: boolean }>>(CHECKOUT_KEY, {});
  const session = sessions[sessionId];
  if (!session?.extension) throw new ApiError("We couldn't find that payment. If money has left your account, call us and we'll sort it out.");
  const offer = decodeOffer(session.extension);
  if (!session.done) {
    const states = read<Record<string, ExtensionState>>(EXTENSIONS_KEY, {});
    write(EXTENSIONS_KEY, { ...states, [offer.id]: { status: "paid", paidAt: new Date().toISOString() } });
    // A booking made on this website moves to the new return date too.
    const all = storedBookings();
    const b = all.find((x) => x.reference === offer.reference);
    if (b) {
      b.to = offer.to;
      b.nights = nightsBetween(b.from, b.to);
      b.hireTotal = offer.hireTotal;
      if (offer.due) b.payments = [...(b.payments ?? []), { id: "pay_" + sessionId.slice(-10), amount: offer.due, paidAt: new Date().toISOString() }];
      write(BOOKINGS_KEY, all);
    }
    session.done = true;
    write(CHECKOUT_KEY, sessions);
  }
  return offer;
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
