"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, getCheckoutResult } from "@/lib/api";
import { gbp } from "@/lib/hire";
import { PHONE } from "@/lib/site";
import type { CheckoutResult } from "@/lib/types";
import { Check } from "./Icons";

/** Where Stripe sends the customer back after paying: what was paid and what is still to pay. */
export function PayComplete() {
  const sessionId = useSearchParams().get("session_id") ?? "";
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    getCheckoutResult(sessionId).then(setResult, (err) =>
      setError(err instanceof ApiError ? err.message : "We couldn't check your payment. Refresh the page to try again."),
    );
  }, [sessionId]);

  if (!sessionId || error) {
    return (
      <section className="panel sticker pay-done" aria-labelledby="err-title">
        <h1 id="err-title">We couldn&apos;t find that payment</h1>
        <div className="notice is-error" role="alert">{error ?? "This link is missing its payment details."}</div>
        <p>If money has left your account, call us on {PHONE} and we&apos;ll sort it out.</p>
        <div className="form-actions"><Link className="btn btn-primary" href="/pay">Back to payments</Link></div>
      </section>
    );
  }

  if (!result) return <p className="flow-loading">Checking your payment…</p>;

  const full = result.outstanding === 0;
  return (
    <section className="panel sticker pay-done" aria-labelledby="done-title">
      <p className="status-tag is-confirmed"><Check size={14} /> Payment received</p>
      <h1 id="done-title">Thanks, we&apos;ve got your {gbp(result.amount)}.</h1>
      <p className="flow-lead">
        {full
          ? `Your hire for ${result.reference} is now paid in full. Stripe has emailed you a receipt.`
          : `That's gone towards ${result.reference}. Stripe has emailed you a receipt.`}
      </p>
      <dl className="pay-figs">
        <div><dt>Hire total</dt><dd>{gbp(result.hireTotal)}</dd></div>
        <div><dt>Paid so far</dt><dd>{gbp(result.paid)}</dd></div>
        <div className={full ? "is-clear" : "is-due"}><dt>Left to pay</dt><dd>{gbp(result.outstanding)}</dd></div>
      </dl>
      {!full && <p>You can pay the remaining {gbp(result.outstanding)} any time before pick-up, all at once or in parts.</p>}
      <div className="form-actions">
        {!full && <Link className="btn btn-primary" href={`/pay?ref=${result.reference}`}>Pay more now</Link>}
        <Link className={"btn" + (full ? " btn-primary" : "")} href={`/booking/${result.reference}`}>View your booking</Link>
      </div>
    </section>
  );
}
