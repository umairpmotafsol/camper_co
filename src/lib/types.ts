export type Category = "Campervan" | "Motorhome";

export type Van = {
  slug: string;
  name: string;
  category: Category;
  berths: number;
  seats: number;
  transmission: "Manual" | "Automatic";
  fuel: string;
  pricePerNight: number;
  deposit: number;
  summary: string;
  description: string[];
  amenities: string[];
  photos: number;
};

/** A complete hire period. Dates are ISO days (YYYY-MM-DD); `to` is the return day. */
export type DateRange = { from: string; to: string };

/** What the date picker holds while the customer is still choosing. */
export type Selection = { from: string | null; to: string | null };

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type Customer = {
  fullName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  town: string;
  postcode: string;
};

export type DocumentKind = "photo_id" | "proof_of_address" | "licence";

export type UploadedDocument = {
  kind: DocumentKind;
  fileName: string;
  size: number;
  type: string;
  uploadedAt: string;
};

export type BookingInput = {
  vanSlug: string;
  from: string;
  to: string;
  people: number;
  extraDriver: boolean;
  pet: boolean;
  customer: Customer;
  termsAccepted: boolean;
};

export type Booking = Omit<BookingInput, "termsAccepted"> & {
  reference: string;
  nights: number;
  hireTotal: number;
  deposit: number;
  status: BookingStatus;
  createdAt: string;
  documents: UploadedDocument[];
  /** Card payments taken online through Stripe. Missing on bookings saved before online payments. */
  payments?: Payment[];
};

/** One card payment towards the hire, taken through Stripe Checkout. Amounts are whole pounds. */
export type Payment = {
  id: string;
  amount: number;
  paidAt: string;
};

/** What the Pay your balance page shows for a booking. */
export type Balance = {
  booking: Booking;
  paid: number;
  outstanding: number;
};

/** The outcome of a Stripe Checkout session, read back on the return page. */
export type CheckoutResult = {
  reference: string;
  amount: number;
  status: "paid" | "unpaid";
  paid: number;
  outstanding: number;
  hireTotal: number;
};

export type EnquiryInput = {
  name: string;
  email: string;
  phone: string;
  message: string;
  /** Honeypot. People never see this field, so anything in it came from a bot. */
  website: string;
};
