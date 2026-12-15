"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ApiError, getBooking, lastBookingName, normaliseReference } from "@/lib/api";
import { gbp } from "@/lib/hire";
import { PHONE } from "@/lib/site";
import type { Booking, BookingStatus } from "@/lib/types";
import { getVan } from "@/lib/vans";
import { Field, described } from "./Field";
import { HireSummary } from "./HireSummary";

const STATUS: Record<BookingStatus, { label: string; text: string }> = {
  pending: { label: "Request received", text: "We'll call or email to confirm, usually within one working day." },
  confirmed: { label: "Confirmed", text: "Your hire is confirmed. We'll see you at the depot on collection day." },
  cancelled: { label: "Cancelled", text: `This booking has been cancelled. Call us on ${PHONE} if that's a surprise.` },
};

/** /booking/:reference. Shows straight away after booking; otherwise asks for the name on it. */
export function BookingView({ params }: { params: Promise<{ reference: string }> }) {
  const reference = normaliseReference(decodeURIComponent(use(params).reference));
  const [booking, setBooking] = useState<Booking | null>(null);
  const [phase, setPhase] = useState<"checking" | "ask" | "found">("checking");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const known = lastBookingName(reference);
    const found = known ? getBooking(reference, known) : Promise.reject(null);
    found.then(
      (b) => { setBooking(b); setPhase("found"); },
      () => setPhase("ask"),
    );
  }, [reference]);

  async function lookUp(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError("Enter the full name you booked with."); return; }
    setBusy(true);
    setError(null);
    try {
      setBooking(await getBooking(reference, name));
      setPhase("found");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (phase === "checking") return <p className="flow-loading">Finding booking {reference}…</p>;

  if (phase === "ask" || !booking) {
    return (
      <div className="lookup">
        <header className="page-head">
          <h1>Let&apos;s find your booking</h1>
          <p className="lead">For your privacy, please enter the full name you used when you booked {reference}.</p>
        </header>
        <form className="panel sticker form lookup-form" onSubmit={lookUp} noValidate>
          <Field id="fullName" label="Full name" error={error ?? undefined}>
            <input id="fullName" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} {...described("fullName", error ?? undefined)} />
          </Field>
          <button className="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>
            {busy ? <><span className="spinner" aria-hidden="true" /> Looking…</> : "Show my booking"}
          </button>
          <p className="form-note">Reference lost? Call us on {PHONE}.</p>
        </form>
      </div>
    );
  }

  const van = getVan(booking.vanSlug);
  const status = STATUS[booking.status];
  const docsDone = booking.documents.some((d) => d.kind === "photo_id") && booking.documents.some((d) => d.kind === "proof_of_address");
  const paid = (booking.payments ?? []).reduce((s, p) => s + p.amount, 0);
  const paidUp = paid >= booking.hireTotal;

  return (
    <div className="confirm">
      <header className="page-head">
        <p className={`status-tag is-${booking.status}`}>{status.label}</p>
        <h1>{booking.status === "pending" ? `Thanks, ${booking.customer.fullName.split(" ")[0]}. We've got your request.` : `Booking ${booking.reference}`}</h1>
        <p className="lead">{booking.status === "pending" ? `We'll call you or email ${booking.customer.email} to confirm, usually within one working day.` : status.text}</p>
      </header>

      <div className="split">
        <div className="confirm-main">
          <div className="ref-box sticker">
            <p>Your booking reference</p>
            <b>{booking.reference}</b>
            <span>Quote this if you call us, and use it to upload your documents.</span>
          </div>

          <section className="panel sticker" aria-labelledby="next-title">
            <h2 id="next-title">What happens next</h2>
            <ol className="next-steps">
              <li className={booking.status === "confirmed" ? "is-done" : undefined}>
                <h3>We confirm your hire</h3>
                <p>One of the team calls or emails within one working day to check the details and answer any questions.</p>
              </li>
              <li className={docsDone ? "is-done" : undefined}>
                <h3>Upload your documents</h3>
                <p>Photo ID and proof of address dated within the last three months. It takes about two minutes.</p>
                {docsDone ? <p className="done-note">Thanks, we have your documents.</p> : <Link className="btn btn-sm" href={`/documents?ref=${booking.reference}`}>Upload documents</Link>}
              </li>
              <li className={paidUp ? "is-done" : undefined}>
                <h3>Pay your balance</h3>
                {!paidUp && <p>Once we&apos;ve confirmed, pay the {gbp(booking.hireTotal)} hire by card before pick-up, all at once or in parts.{paid > 0 ? ` You've paid ${gbp(paid)} so far.` : ""}</p>}
                {paidUp ? <p className="done-note">Thanks, your hire is paid in full.</p> : booking.status === "confirmed" && <Link className="btn btn-sm" href={`/pay?ref=${booking.reference}`}>{paid > 0 ? "Pay the rest" : "Pay now"}</Link>}
              </li>
              <li>
                <h3>Collect from Leeds</h3>
                <p>From 3pm on your pick-up day. Bring your driving licence and a card for the deposit. The handover takes about half an hour.</p>
              </li>
            </ol>
          </section>
        </div>

        {van && (
          <div className="side">
            <HireSummary van={van} range={booking} people={booking.people} extraDriver={booking.extraDriver} pet={booking.pet} />
          </div>
        )}
      </div>
    </div>
  );
}
