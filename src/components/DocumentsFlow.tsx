"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ACCEPT_ATTR, ApiError, REFERENCE_PATTERN, checkFile, getBooking, normaliseReference, uploadDocuments } from "@/lib/api";
import { bytes, fmt, LONG_DAY } from "@/lib/hire";
import { PHONE } from "@/lib/site";
import type { Booking, DocumentKind } from "@/lib/types";
import { getVan } from "@/lib/vans";
import { Field, described } from "./Field";
import { Check, FileIcon, Upload } from "./Icons";

const SLOTS: { kind: DocumentKind; title: string; text: string; required: boolean }[] = [
  { kind: "photo_id", title: "Photo ID", text: "Passport or photo driving licence. Make sure your face and name are clear.", required: true },
  { kind: "proof_of_address", title: "Proof of address", text: "A bank statement or utility bill dated within the last three months.", required: true },
  { kind: "licence", title: "Driving licence", text: "Optional here. We'll see the card at collection either way.", required: false },
];

/** Find a booking by reference and name, then attach photo ID and proof of address. */
export function DocumentsFlow() {
  const params = useSearchParams();
  const [ref, setRef] = useState(() => normaliseReference(params.get("ref") ?? ""));
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<{ ref?: string; name?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [files, setFiles] = useState<Partial<Record<DocumentKind, File>>>({});
  const [fileErrors, setFileErrors] = useState<Partial<Record<DocumentKind, string>>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function find(e: React.FormEvent) {
    e.preventDefault();
    const r = normaliseReference(ref);
    const found: typeof errors = {};
    if (!REFERENCE_PATTERN.test(r)) found.ref = "Enter the reference from your confirmation, like TC-ABC123.";
    if (!name.trim()) found.name = "Enter the full name on the booking.";
    setErrors(found);
    if (found.ref || found.name) return;
    setBusy(true);
    try {
      setBooking(await getBooking(r, name));
    } catch (err) {
      setErrors({ form: err instanceof ApiError ? err.message : "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  function choose(kind: DocumentKind, file: File | undefined) {
    setUploadError(null);
    if (!file) return;
    const problem = checkFile(file);
    setFileErrors((f) => ({ ...f, [kind]: problem ?? undefined }));
    setFiles((f) => {
      const next = { ...f };
      if (problem) delete next[kind];
      else next[kind] = file;
      return next;
    });
  }

  const has = (kind: DocumentKind) => !!files[kind] || !!booking?.documents.some((d) => d.kind === kind);
  const missing = SLOTS.filter((s) => s.required && !has(s.kind));

  async function upload() {
    if (!booking) return;
    if (missing.length) {
      setUploadError(`Add your ${missing.map((m) => m.title.toLowerCase()).join(" and ")} to continue.`);
      return;
    }
    const list = (Object.entries(files) as [DocumentKind, File][]).map(([kind, file]) => ({ kind, file }));
    if (!list.length) { setDone(true); return; }
    setUploading(true);
    setUploadError(null);
    try {
      const documents = await uploadDocuments(booking.reference, name, list);
      setBooking({ ...booking, documents });
      setFiles({});
      setDone(true);
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : "The upload didn't go through. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  if (booking && done) {
    return (
      <section className="panel sticker" aria-labelledby="done-title">
        <p className="status-tag is-confirmed"><Check size={14} /> Uploaded</p>
        <h2 id="done-title">Thanks, that&apos;s everything we need.</h2>
        <p>We&apos;ll check your documents before collection and get in touch if anything needs another look.</p>
        <ul className="doc-list">
          {booking.documents.map((d) => (
            <li key={d.kind}><FileIcon /> <span><b>{SLOTS.find((s) => s.kind === d.kind)?.title}</b> {d.fileName} · {bytes(d.size)}</span></li>
          ))}
        </ul>
        <div className="form-actions">
          <Link className="btn btn-primary" href={`/booking/${booking.reference}`}>Back to your booking</Link>
        </div>
      </section>
    );
  }

  if (booking) {
    const van = getVan(booking.vanSlug);
    return (
      <section className="panel sticker" aria-labelledby="up-title">
        <h2 id="up-title">Add your documents</h2>
        <p>
          Booking {booking.reference}: {van?.name}, {fmt(booking.from, LONG_DAY)}. Photos or PDFs, up to 8 MB each.
        </p>
        <div className="slots">
          {SLOTS.map((s) => {
            const chosen = files[s.kind];
            const stored = booking.documents.find((d) => d.kind === s.kind);
            const id = "file-" + s.kind;
            return (
              <div key={s.kind} className={"slot" + (chosen || stored ? " is-filled" : "") + (fileErrors[s.kind] ? " has-error" : "")}>
                <div className="slot-text">
                  <h3>{s.title} {!s.required && <span className="opt">(optional)</span>}</h3>
                  <p>{s.text}</p>
                  {chosen ? (
                    <p className="slot-file"><FileIcon /> {chosen.name} · {bytes(chosen.size)}</p>
                  ) : stored ? (
                    <p className="slot-file"><Check /> Already sent: {stored.fileName}</p>
                  ) : null}
                  {fileErrors[s.kind] && <p className="field-error" role="alert">{fileErrors[s.kind]}</p>}
                </div>
                <label className="btn btn-sm slot-btn" htmlFor={id}>
                  <Upload /> {chosen || stored ? "Replace" : "Choose file"}
                </label>
                <input
                  id={id}
                  className="visually-hidden"
                  type="file"
                  accept={ACCEPT_ATTR}
                  onChange={(e) => { choose(s.kind, e.target.files?.[0]); e.target.value = ""; }}
                />
              </div>
            );
          })}
        </div>
        {uploadError && <div className="notice is-error" role="alert">{uploadError}</div>}
        <div className="form-actions">
          <button className="btn btn-primary" type="button" onClick={upload} disabled={uploading} aria-busy={uploading}>
            {uploading ? <><span className="spinner" aria-hidden="true" /> Uploading…</> : "Send documents"}
          </button>
          <button className="link-btn" type="button" onClick={() => { setBooking(null); setFiles({}); setFileErrors({}); }}>Use a different booking</button>
        </div>
        <p className="form-note">Your documents are stored privately and only seen by The Camper Co team.</p>
      </section>
    );
  }

  return (
    <form className="panel sticker form" onSubmit={find} noValidate aria-labelledby="find-title">
      <div>
        <h2 id="find-title">Find your booking</h2>
        <p className="flow-lead">Use the reference from your confirmation, and the full name on the booking.</p>
      </div>
      {errors.form && <div className="notice is-error" role="alert">{errors.form}</div>}
      <Field id="ref" label="Booking reference" error={errors.ref} help="It starts with TC- and has six letters or numbers.">
        <input id="ref" className="input" placeholder="TC-ABC123" autoCapitalize="characters" spellCheck={false} value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} {...described("ref", errors.ref, "help")} />
      </Field>
      <Field id="docName" label="Full name" error={errors.name}>
        <input id="docName" className="input" autoComplete="name" placeholder="e.g. Margaret Smith" value={name} onChange={(e) => setName(e.target.value)} {...described("docName", errors.name)} />
      </Field>
      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>
          {busy ? <><span className="spinner" aria-hidden="true" /> Finding…</> : "Find my booking"}
        </button>
      </div>
      <p className="form-note">Can&apos;t find your reference? Call us on {PHONE}.</p>
    </form>
  );
}
