"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ApiError, MIN_PART_PAYMENT, REFERENCE_PATTERN, getBalance, normaliseReference, paymentProblem, startCheckout } from "@/lib/api";
import { LONG_DAY, fmt, fmtRange, gbp } from "@/lib/hire";
import { PHONE } from "@/lib/site";
import type { Balance } from "@/lib/types";
import { getVan } from "@/lib/vans";
import { Field, described } from "./Field";
import { HireSummary } from "./HireSummary";
import { Check, Lock } from "./Icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Find a booking by reference and email, show what's left to pay, then pay all or part of it through Stripe. */
export function PayFlow() {
  const params = useSearchParams();
  const cancelled = params.get("cancelled") === "1";
  const [ref, setRef] = useState(() => normaliseReference(params.get("ref") ?? ""));
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ ref?: string; email?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [mode, setMode] = useState<"full" | "part">("full");
  const [part, setPart] = useState("");
  const [payError, setPayError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  async function find(e: React.FormEvent) {
    e.preventDefault();
    const r = normaliseReference(ref);
    const found: typeof errors = {};
    if (!REFERENCE_PATTERN.test(r)) found.ref = "Enter the reference from your confirmation, like TC-ABC123.";
    if (!EMAIL_RE.test(email.trim())) found.email = "Enter the email address you booked with.";
    setErrors(found);
    if (found.ref || found.email) return;
    setBusy(true);
    try {
      setBalance(await getBalance(r, email));
      setMode("full");
      setPart("");
      setPayError(null);
    } catch (err) {
      setErrors({ form: err instanceof ApiError ? err.message : "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  if (!balance) {
    return (
      <div className="split page-body">
        <form className="panel sticker form" onSubmit={find} noValidate aria-labelledby="find-title">
          <div>
            <h2 id="find-title">Find your booking</h2>
            <p className="flow-lead">Use the reference from your confirmation email and the email address you booked with.</p>
          </div>
          {cancelled && <div className="notice" role="status">Payment cancelled. Nothing was taken from your card.</div>}
          {errors.form && <div className="notice is-error" role="alert">{errors.form}</div>}
          <Field id="ref" label="Booking reference" error={errors.ref} help="It starts with TC- and has six letters or numbers.">
            <input id="ref" className="input" placeholder="TC-ABC123" autoCapitalize="characters" spellCheck={false} value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} {...described("ref", errors.ref, "help")} />
          </Field>
          <Field id="payEmail" label="Email address" error={errors.email}>
            <input id="payEmail" className="input" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} {...described("payEmail", errors.email)} />
          </Field>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>
              {busy ? <><span className="spinner" aria-hidden="true" /> Finding…</> : "Show my balance"}
            </button>
          </div>
          <p className="form-note">Can&apos;t find your reference? Call us on {PHONE}.</p>
        </form>
        <div className="side side-stack">
          <section className="panel sticker" aria-labelledby="how-title">
            <h2 id="how-title">How paying works</h2>
            <ul className="ticks">
              <li>Pay the whole balance, or part of it now and the rest later</li>
              <li>Part payments start at {gbp(MIN_PART_PAYMENT)}</li>
              <li>Pay by card, Apple Pay or Google Pay on Stripe&apos;s secure page</li>
              <li>The refundable security deposit is taken separately at collection</li>
            </ul>
          </section>
          <HelpPanel />
        </div>
      </div>
    );
  }

  const { booking, paid, outstanding } = balance;
  const van = getVan(booking.vanSlug);
  const canPart = outstanding > MIN_PART_PAYMENT;
  const amount = mode === "full" || !canPart ? outstanding : Number(part || 0);
  const left = Math.max(0, outstanding - amount);
  const history = [...(booking.payments ?? [])].sort((a, b) => a.paidAt.localeCompare(b.paidAt));

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    const problem = paymentProblem(amount, outstanding);
    if (problem) { setPayError(problem); return; }
    setPaying(true);
    setPayError(null);
    try {
      const { url } = await startCheckout(booking.reference, email, amount);
      window.location.assign(url);
    } catch (err) {
      setPayError(err instanceof ApiError ? err.message : "We couldn't start the payment. Check your connection and try again.");
      setPaying(false);
    }
  }

  return (
    <div className="split page-body">
      <div className="side-stack">
        <section className="panel sticker" aria-labelledby="bal-title">
          <h2 id="bal-title">Your balance</h2>
          <p className="flow-lead">Booking {booking.reference}: {van?.name}, {fmtRange(booking)}.</p>
          <dl className="pay-figs">
            <div><dt>Hire total</dt><dd>{gbp(booking.hireTotal)}</dd></div>
            <div><dt>Paid so far</dt><dd>{gbp(paid)}</dd></div>
            <div className="is-due"><dt>Left to pay</dt><dd>{gbp(outstanding)}</dd></div>
          </dl>

          {booking.status === "cancelled" ? (
            <div className="notice is-error" role="alert">This booking has been cancelled, so there&apos;s nothing to pay. Call us on {PHONE} if that&apos;s a surprise.</div>
          ) : booking.status === "pending" ? (
            <div className="notice" role="status">
              <p>We&apos;re still confirming this booking.</p>
              <p>You can pay here once we have, usually within one working day. We&apos;ll call or email {booking.customer.email} when it&apos;s confirmed.</p>
            </div>
          ) : outstanding === 0 ? (
            <div className="notice is-ok" role="status">
              <p><Check size={14} /> Your hire is paid in full.</p>
              <p>There&apos;s nothing more to pay online. The {gbp(booking.deposit)} security deposit is taken at collection.</p>
            </div>
          ) : (
            <form className="form pay-form" onSubmit={pay} noValidate>
              {canPart && (
                <fieldset className="pay-choice">
                  <legend>How much would you like to pay now?</legend>
                  <label className={mode === "full" ? "is-on" : undefined}>
                    <input type="radio" name="mode" checked={mode === "full"} onChange={() => { setMode("full"); setPayError(null); }} />
                    <span><b>The full balance</b><small>Nothing left to pay before pick-up</small></span>
                    <b className="pay-choice-amt">{gbp(outstanding)}</b>
                  </label>
                  <label className={mode === "part" ? "is-on" : undefined}>
                    <input type="radio" name="mode" checked={mode === "part"} onChange={() => { setMode("part"); setPayError(null); }} />
                    <span><b>Part of it</b><small>Pay at least {gbp(MIN_PART_PAYMENT)} now and the rest later</small></span>
                  </label>
                </fieldset>
              )}
              {mode === "part" && canPart && (
                <Field id="partAmount" label="Amount to pay now" help={`Between ${gbp(MIN_PART_PAYMENT)} and ${gbp(outstanding)}, in whole pounds.`} error={payError ?? undefined}>
                  <div className="money-input">
                    <span aria-hidden="true">£</span>
                    <input id="partAmount" className="input" inputMode="numeric" autoComplete="off" value={part} onChange={(e) => { setPart(e.target.value.replace(/\D/g, "").slice(0, 6)); setPayError(null); }} {...described("partAmount", payError ?? undefined, "help")} />
                  </div>
                </Field>
              )}
              <dl className="pay-now">
                <div><dt>Paying now</dt><dd>{gbp(amount)}</dd></div>
                <div><dt>Left to pay after this</dt><dd>{gbp(left)}</dd></div>
              </dl>
              {payError && !(mode === "part" && canPart) && <div className="notice is-error" role="alert">{payError}</div>}
              <div className="form-actions">
                <button className="btn btn-primary" type="submit" disabled={paying} aria-busy={paying}>
                  {paying ? <><span className="spinner" aria-hidden="true" /> Opening secure payment…</> : <><Lock /> Pay {gbp(amount)} securely</>}
                </button>
                <button className="link-btn" type="button" onClick={() => setBalance(null)}>Use a different booking</button>
              </div>
              <p className="form-note">You&apos;ll go to Stripe to pay by card, Apple Pay or Google Pay, then come back here. We never see your card details. The {gbp(booking.deposit)} security deposit isn&apos;t included: it&apos;s taken at collection.</p>
            </form>
          )}
        </section>

        {history.length > 0 && (
          <section className="panel sticker" aria-labelledby="hist-title">
            <h2 id="hist-title">Payments so far</h2>
            <ul className="pay-history">
              {history.map((p) => (
                <li key={p.id}><span>{fmt(p.paidAt.slice(0, 10), LONG_DAY)}<small>Card payment</small></span><b>{gbp(p.amount)}</b></li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="side side-stack">
        {van && <HireSummary van={van} range={booking} people={booking.people} extraDriver={booking.extraDriver} pet={booking.pet} />}
        <HelpPanel />
      </div>
    </div>
  );
}

function HelpPanel() {
  return (
    <section className="panel help-panel" aria-labelledby="pay-help-title">
      <h2 id="pay-help-title">Rather pay another way?</h2>
      <p>You can also pay by bank transfer, or by card over the phone. Give us a ring and we&apos;ll help.</p>
      <p className="phone">{PHONE}</p>
      <Link className="btn btn-sm" href="/contact">Send us a message</Link>
    </section>
  );
}
