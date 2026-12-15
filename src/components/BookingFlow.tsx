"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { ApiError, createBooking, validateCustomer } from "@/lib/api";
import { LONG_DAY, fmt, plural, rangeFromParams } from "@/lib/hire";
import { EMAIL, PHONE } from "@/lib/site";
import type { Customer, Van } from "@/lib/types";
import { Field, clearError, described } from "./Field";
import { HireSummary } from "./HireSummary";
import { ArrowLeft, Check } from "./Icons";

const EMPTY: Customer = { fullName: "", email: "", phone: "", address1: "", address2: "", town: "", postcode: "" };

/** Steps 2 and 3: the hirer's details, then a last look before the request is sent. */
export function BookingFlow({ van }: { van: Van }) {
  const params = useSearchParams();
  const router = useRouter();
  const range = rangeFromParams(params);
  const people = Math.min(Math.max(Number(params.get("people")) || 2, 1), van.berths);
  const extraDriver = params.get("driver") === "1";
  const pet = params.get("pet") === "1";

  const [step, setStep] = useState<"details" | "confirm">("details");
  const [c, setC] = useState<Customer>(EMPTY);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const back = `/campers/${van.slug}?${params}`;

  if (!range) {
    return (
      <div className="page-head">
        <h1>Please choose your dates first</h1>
        <p className="lead">We need a pick-up and return date before we can take your booking for {van.name}.</p>
        <div className="actions"><Link className="btn btn-primary" href={`/campers/${van.slug}#book`}>Pick dates for {van.name}</Link></div>
      </div>
    );
  }

  const set = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setC((prev) => ({ ...prev, [k]: e.target.value }));
    if (errors[k]) setErrors((e) => clearError(e, k));
  };

  function scrollTop() {
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toConfirm(e: React.FormEvent) {
    e.preventDefault();
    const found = validateCustomer(c, terms);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    setStep("confirm");
    scrollTop();
  }

  async function send() {
    setSending(true);
    setFailure(null);
    try {
      const { reference } = await createBooking({ vanSlug: van.slug, from: range!.from, to: range!.to, people, extraDriver, pet, customer: c, termsAccepted: terms });
      router.push(`/booking/${reference}`);
    } catch (err) {
      setSending(false);
      if (err instanceof ApiError && Object.keys(err.fields).length) {
        setErrors(err.fields);
        setStep("details");
      }
      setFailure(err instanceof ApiError ? err.message : `We couldn't send your request. Please try again, or call us on ${PHONE}.`);
      scrollTop();
    }
  }

  const input = (k: keyof Customer, label: string, opts: { type?: string; auto?: string; help?: string; optional?: boolean; upper?: boolean } = {}) => (
    <Field id={k} label={label} error={errors[k]} help={opts.help} optional={opts.optional}>
      <input
        id={k}
        name={k}
        className="input"
        type={opts.type ?? "text"}
        autoComplete={opts.auto}
        value={c[k]}
        onChange={set(k)}
        style={opts.upper ? { textTransform: "uppercase" } : undefined}
        {...described(k, errors[k], opts.help)}
      />
    </Field>
  );

  return (
    <div ref={top} className="flow">
      <Link className="back" href={back}><ArrowLeft /> Back to {van.name}</Link>
      <ol className="stepbar" aria-label="Booking steps">
        <li className="is-done"><b><Check size={14} /></b><Link href={back}>Dates</Link></li>
        <li className={step === "confirm" ? "is-done" : undefined} aria-current={step === "details" ? "step" : undefined}>
          <b>{step === "confirm" ? <Check size={14} /> : 2}</b>Your details
        </li>
        <li aria-current={step === "confirm" ? "step" : undefined}><b>3</b>Check and send</li>
      </ol>

      <div className="split">
        <div>
          {failure && <div className="notice is-error" role="alert" style={{ marginBottom: 20 }}>{failure}</div>}

          {step === "details" ? (
            <form className="panel sticker form" onSubmit={toConfirm} noValidate>
              <div>
                <h1 className="flow-title">Your details</h1>
                <p className="flow-lead">The person hiring must be one of the drivers. We use these details for the hire agreement.</p>
              </div>
              {input("fullName", "Full name", { auto: "name", help: "As it appears on your driving licence." })}
              <div className="form-row">
                {input("email", "Email address", { type: "email", auto: "email" })}
                {input("phone", "Phone number", { type: "tel", auto: "tel" })}
              </div>
              {input("address1", "Address line 1", { auto: "address-line1" })}
              {input("address2", "Address line 2", { auto: "address-line2", optional: true })}
              <div className="form-row">
                {input("town", "Town or city", { auto: "address-level2" })}
                {input("postcode", "Postcode", { auto: "postal-code", upper: true })}
              </div>
              <div className={"field" + (errors.termsAccepted ? " has-error" : "")}>
                <label className="check">
                  <input
                    id="termsAccepted"
                    type="checkbox"
                    checked={terms}
                    onChange={(e) => { setTerms(e.target.checked); setErrors((e) => clearError(e, "termsAccepted")); }}
                    {...described("termsAccepted", errors.termsAccepted)}
                  />
                  <span>I&apos;ve read the <Link href="/terms" target="_blank">hire terms</Link>, and the drivers are aged 21 to 79 with a full licence held for at least two years.</span>
                </label>
                {errors.termsAccepted && <p className="field-error" id="termsAccepted-error" role="alert">{errors.termsAccepted}</p>}
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" type="submit">Continue to check and send</button>
              </div>
            </form>
          ) : (
            <section className="panel sticker" aria-labelledby="confirm-title">
              <h1 className="flow-title" id="confirm-title">Check and send</h1>
              <p className="flow-lead">Nothing is charged now. Sending this asks us to hold {van.name} for you, and we&apos;ll confirm within one working day.</p>

              <dl className="review">
                <div><dt>Van</dt><dd>{van.name}, {van.category.toLowerCase()} for {plural(people, "person", "people")}</dd></div>
                <div><dt>Dates</dt><dd>{fmt(range.from, LONG_DAY)} to {fmt(range.to, LONG_DAY)}</dd></div>
                <div><dt>Extras</dt><dd>{[extraDriver && "Extra driver", pet && "Bringing a small pet"].filter(Boolean).join(", ") || "None"}</dd></div>
                <div><dt>Name</dt><dd>{c.fullName}</dd></div>
                <div><dt>Contact</dt><dd>{c.email}<br />{c.phone}</dd></div>
                <div><dt>Address</dt><dd>{[c.address1, c.address2, c.town, c.postcode.toUpperCase()].filter(Boolean).join(", ")}</dd></div>
              </dl>
              <div className="review-edit">
                <button className="link-btn" type="button" onClick={() => setStep("details")}>Change your details</button>
                <Link className="link-btn" href={back}>Change dates or extras</Link>
              </div>

              <ul className="ticks next-list">
                <li>We call or email to confirm, usually within one working day.</li>
                <li>You upload photo ID and proof of address before collection.</li>
                <li>Nothing is taken now. Once we confirm, you can pay the hire online by card, all at once or in parts. The refundable deposit is taken at collection.</li>
              </ul>

              <div className="form-actions">
                <button className="btn btn-primary" type="button" onClick={send} disabled={sending} aria-busy={sending}>
                  {sending ? <><span className="spinner" aria-hidden="true" /> Sending your request…</> : "Send booking request"}
                </button>
              </div>
              <p className="form-note">Questions first? Call {PHONE} or email {EMAIL}.</p>
            </section>
          )}
        </div>

        <div className="side">
          <HireSummary van={van} range={range} people={people} extraDriver={extraDriver} pet={pet} />
        </div>
      </div>
    </div>
  );
}
