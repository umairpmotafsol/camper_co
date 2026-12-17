"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, getExtension, getExtensionResult, signAndPayExtension } from "@/lib/api";
import { LONG_DAY, SHORT_DAY, fmt, gbp, plural } from "@/lib/hire";
import { PHONE } from "@/lib/site";
import type { ExtensionOffer, ExtensionState } from "@/lib/types";
import { Check, Lock } from "./Icons";
import { SignaturePad } from "./SignaturePad";

/** /extend?offer=…: the customer checks the extra nights, signs the updated hire agreement and pays. */
export function ExtendFlow() {
  const token = useSearchParams().get("offer") ?? "";
  const [data, setData] = useState<{ offer: ExtensionOffer; state: ExtensionState } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    getExtension(token).then(setData, (err) => setError(err instanceof ApiError ? err.message : "We couldn't load your extension. Refresh the page to try again."));
  }, [token]);

  if (!token || error) {
    return (
      <section className="panel sticker pay-done" aria-labelledby="ext-err">
        <h1 id="ext-err">We couldn&apos;t open that extension</h1>
        <div className="notice is-error" role="alert">{error ?? "This link is missing its details. Open it again from your email."}</div>
        <p>Call us on {PHONE} and we&apos;ll sort it out.</p>
      </section>
    );
  }
  if (!data) return <p className="flow-loading">Loading your extension…</p>;
  const { offer, state } = data;
  const first = offer.name.split(" ")[0];

  if (state.status === "paid") {
    return (
      <section className="panel sticker pay-done" aria-labelledby="ext-done">
        <p className="status-tag is-confirmed"><Check size={14} /> Already extended</p>
        <h1 id="ext-done">You&apos;re booked until {fmt(offer.to, LONG_DAY)}.</h1>
        <p className="flow-lead">This extension is signed and paid. Your updated hire agreement was emailed to {offer.email}.</p>
        <div className="form-actions"><Link className="btn btn-primary" href={`/booking/${offer.reference}`}>View your booking</Link></div>
      </section>
    );
  }

  async function confirm() {
    const found: string[] = [];
    if (!accepted) found.push("Tick to accept the updated hire agreement.");
    if (!image) found.push("Sign in the box.");
    setProblems(found);
    if (found.length) return;
    setBusy(true);
    try {
      const { url } = await signAndPayExtension(token, { name: offer.name, image: image! });
      window.location.assign(url);
    } catch (err) {
      setProblems([err instanceof ApiError ? err.message : "We couldn't start the payment. Check your connection and try again."]);
      setBusy(false);
    }
  }

  return (
    <div className="split page-body">
      <div className="side-stack">
        <section className="panel sticker" aria-labelledby="ext-title">
          <h2 id="ext-title">Hi {first}, here&apos;s your extension</h2>
          <p className="flow-lead">Booking {offer.reference}: {offer.van}. Your return moves from {fmt(offer.from, LONG_DAY)} to <b>{fmt(offer.to, LONG_DAY)}</b>, by 11am as before.</p>
          <ul className="pay-history ext-nights">
            {offer.nightly.map((n) => <li key={n.day}><span>{fmt(n.day, SHORT_DAY)} night</span><b>{gbp(n.price)}</b></li>)}
          </ul>
          <dl className="pay-now">
            <div><dt>{plural(offer.nightly.length, "extra night")}</dt><dd>{gbp(offer.extra)}</dd></div>
            {offer.owing > 0 && <div><dt>Still owing on your hire</dt><dd>{gbp(offer.owing)}</dd></div>}
          </dl>
          <dl className="pay-figs">
            <div><dt>New hire total</dt><dd>{gbp(offer.hireTotal)}</dd></div>
            <div><dt>New return</dt><dd>{fmt(offer.to, { day: "numeric", month: "short" })}</dd></div>
            <div className="is-due"><dt>To pay now</dt><dd>{gbp(offer.due)}</dd></div>
          </dl>
        </section>

        <section className="panel sticker form" aria-labelledby="sign-title">
          <h2 id="sign-title">Sign the updated hire agreement</h2>
          <p className="flow-lead">Everything in your hire agreement stays the same apart from the return date and the hire total. Read the <Link href="/terms" target="_blank">hire terms</Link> if you&apos;d like a reminder.</p>
          <label className="check">
            <input type="checkbox" checked={accepted} onChange={(e) => { setAccepted(e.target.checked); setProblems((p) => p.filter((m) => !m.startsWith("Tick"))); }} />
            <span>I, {offer.name}, accept the updated hire agreement with the new return date of {fmt(offer.to, LONG_DAY)}.</span>
          </label>
          <div className="sign-area">
            <SignaturePad id="ext-signature" label={`Signature box for ${offer.name}`} onChange={(img) => { setImage(img); if (img) setProblems((p) => p.filter((m) => !m.startsWith("Sign"))); }} />
            <p className="form-note">Sign with your finger, or with a mouse. {offer.name} · {fmt(new Date().toISOString().slice(0, 10), { day: "numeric", month: "short", year: "numeric" })}</p>
          </div>
          {problems.length > 0 && <div className="notice is-error" role="alert">{problems.map((p) => <p key={p}>{p}</p>)}</div>}
          <div className="form-actions">
            <button className="btn btn-primary" type="button" onClick={confirm} disabled={busy} aria-busy={busy}>
              {busy ? <><span className="spinner" aria-hidden="true" /> Opening secure payment…</> : <><Lock /> Sign and pay {gbp(offer.due)}</>}
            </button>
          </div>
          <p className="form-note">You&apos;ll go to Stripe to pay by card, Apple Pay or Google Pay, then come back here. Once it&apos;s paid, your booking moves to the new date and the signed agreement is emailed to {offer.email}.</p>
        </section>
      </div>

      <div className="side side-stack">
        <section className="panel help-panel" aria-labelledby="ext-help">
          <h2 id="ext-help">Changed your mind?</h2>
          <p>No need to do anything: if you don&apos;t sign and pay, your hire ends on {fmt(offer.from, SHORT_DAY)} as planned. Call us if you&apos;d like different dates.</p>
          <p className="phone">{PHONE}</p>
        </section>
      </div>
    </div>
  );
}

/** Where Stripe sends the customer back: the extension is confirmed and the agreement is on its way. */
export function ExtendComplete() {
  const sessionId = useSearchParams().get("session_id") ?? "";
  const [offer, setOffer] = useState<ExtensionOffer | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    getExtensionResult(sessionId).then(setOffer, (err) => setError(err instanceof ApiError ? err.message : "We couldn't check your payment. Refresh the page to try again."));
  }, [sessionId]);

  if (!sessionId || error) {
    return (
      <section className="panel sticker pay-done" aria-labelledby="exc-err">
        <h1 id="exc-err">We couldn&apos;t find that payment</h1>
        <div className="notice is-error" role="alert">{error ?? "This link is missing its payment details."}</div>
        <p>If money has left your account, call us on {PHONE} and we&apos;ll sort it out.</p>
      </section>
    );
  }
  if (!offer) return <p className="flow-loading">Checking your payment…</p>;

  return (
    <section className="panel sticker pay-done" aria-labelledby="exc-title">
      <p className="status-tag is-confirmed"><Check size={14} /> Extension confirmed</p>
      <h1 id="exc-title">You&apos;re booked until {fmt(offer.to, LONG_DAY)}.</h1>
      <p className="flow-lead">Thanks, {offer.name.split(" ")[0]}. We&apos;ve got your {gbp(offer.due)} and your signature. Your updated hire agreement is on its way to {offer.email}, and Stripe has emailed you a receipt.</p>
      <dl className="pay-figs">
        <div><dt>New hire total</dt><dd>{gbp(offer.hireTotal)}</dd></div>
        <div><dt>Paid now</dt><dd>{gbp(offer.due)}</dd></div>
        <div className="is-clear"><dt>Return by 11am</dt><dd>{fmt(offer.to, { day: "numeric", month: "short" })}</dd></div>
      </dl>
      <div className="form-actions"><Link className="btn btn-primary" href={`/booking/${offer.reference}`}>View your booking</Link></div>
    </section>
  );
}
