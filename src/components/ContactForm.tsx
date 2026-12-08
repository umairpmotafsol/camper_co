"use client";

import { useState } from "react";
import { ApiError, sendContact, validateEnquiry } from "@/lib/api";
import { PHONE } from "@/lib/site";
import type { EnquiryInput } from "@/lib/types";
import { Field, clearError, described } from "./Field";
import { Check } from "./Icons";

const EMPTY: EnquiryInput = { name: "", email: "", phone: "", message: "", website: "" };

export function ContactForm() {
  const [v, setV] = useState<EnquiryInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState<string | null>(null);

  const set = (k: keyof EnquiryInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setV((p) => ({ ...p, [k]: e.target.value }));
    if (errors[k]) setErrors((e) => clearError(e, k));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validateEnquiry(v);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById("c-" + Object.keys(found)[0])?.focus();
      return;
    }
    setState("sending");
    setFailure(null);
    try {
      await sendContact(v);
      setState("sent");
    } catch (err) {
      setState("idle");
      if (err instanceof ApiError) setErrors(err.fields);
      setFailure(err instanceof ApiError ? err.message : `Your message didn't send. Please try again, or call us on ${PHONE}.`);
    }
  }

  if (state === "sent") {
    return (
      <div className="sent" role="status">
        <p className="status-tag is-confirmed"><Check size={14} /> Message sent</p>
        <h3>Thanks, {v.name.split(" ")[0]}. We&apos;ll be in touch.</h3>
        <p>We reply within one working day, to {v.email}. If it&apos;s urgent, call {PHONE}.</p>
        <button className="link-btn" type="button" onClick={() => { setV(EMPTY); setState("idle"); }}>Send another message</button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      {failure && <div className="notice is-error" role="alert">{failure}</div>}
      <div className="form-row">
        <Field id="c-name" label="Your name" error={errors.name}>
          <input id="c-name" className="input" autoComplete="name" value={v.name} onChange={set("name")} {...described("c-name", errors.name)} />
        </Field>
        <Field id="c-email" label="Email address" error={errors.email}>
          <input id="c-email" className="input" type="email" autoComplete="email" value={v.email} onChange={set("email")} {...described("c-email", errors.email)} />
        </Field>
      </div>
      <Field id="c-phone" label="Phone number" optional error={errors.phone}>
        <input id="c-phone" className="input" type="tel" autoComplete="tel" value={v.phone} onChange={set("phone")} {...described("c-phone", errors.phone)} />
      </Field>
      <Field id="c-message" label="Your message" error={errors.message} help="Your dates, the van you like, or anything you'd like to ask.">
        <textarea id="c-message" className="textarea" value={v.message} onChange={set("message")} {...described("c-message", errors.message, "help")} />
      </Field>
      <div className="honey" aria-hidden="true">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" tabIndex={-1} autoComplete="off" value={v.website} onChange={set("website")} />
      </div>
      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={state === "sending"} aria-busy={state === "sending"}>
          {state === "sending" ? <><span className="spinner" aria-hidden="true" /> Sending…</> : "Send message"}
        </button>
        <p className="form-note">We only use your details to reply to this message.</p>
      </div>
    </form>
  );
}
