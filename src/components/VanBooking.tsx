"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { EXTRA_DRIVER_FEE, PET_DEPOSIT, checkRange, gbp, plural, quote, rangeFrom, rangeFromParams } from "@/lib/hire";
import { PHONE } from "@/lib/site";
import type { Selection, Van } from "@/lib/types";
import { DateRangeField, type DateRangeHandle } from "./DateRangeField";
import { useCalendar } from "./useCalendar";

/** Step 1 of 3: dates, group size and extras, with the total. Continues to /book/:slug. */
export function VanBooking({ van }: { van: Van }) {
  const params = useSearchParams();
  const [sel, setSel] = useState<Selection>(() => rangeFromParams(params) ?? { from: null, to: null });
  const [people, setPeople] = useState(() => Math.min(Math.max(Number(params.get("people")) || 2, 1), van.berths));
  const [driver, setDriver] = useState(params.get("driver") === "1");
  const [pet, setPet] = useState(params.get("pet") === "1");
  const picker = useRef<DateRangeHandle>(null);
  const { held, ready } = useCalendar(van.slug);

  const range = rangeFrom(sel);
  const taken = range && held ? checkRange(range, held) === "taken" : false;
  const q = range ? quote(van, range, { extraDriver: driver, pet }) : null;

  const next = new URLSearchParams();
  if (range) { next.set("from", range.from); next.set("to", range.to); }
  next.set("people", String(people));
  if (driver) next.set("driver", "1");
  if (pet) next.set("pet", "1");

  return (
    <aside className="booking sticker" id="book" aria-labelledby="book-title">
      <h2 id="book-title">Check your dates</h2>
      <p className="hint">Step 1 of 3. At least 3 nights, or 7 in July and August. Nothing to pay yet.</p>
      <div className="b-fields">
        <DateRangeField ref={picker} value={sel} onChange={setSel} held={held} availability={ready ? "ready" : "loading"} />
        <div>
          <label className="field-label" htmlFor="people">Travelling</label>
          <select id="people" value={people} onChange={(e) => setPeople(+e.target.value)}>
            {Array.from({ length: van.berths }, (_, i) => (
              <option key={i} value={i + 1}>{plural(i + 1, "person", "people")}</option>
            ))}
          </select>
        </div>
      </div>
      <p className="cal-status" aria-live="polite">
        {ready ? "Booked nights are crossed out on the calendar." : "Checking which nights are free…"}
      </p>

      <fieldset className="extras">
        <legend>Extras</legend>
        <label><span><input type="checkbox" checked={driver} onChange={(e) => setDriver(e.target.checked)} /> Extra driver</span><small>{gbp(EXTRA_DRIVER_FEE)} per hire</small></label>
        <label><span><input type="checkbox" checked={pet} onChange={(e) => setPet(e.target.checked)} /> Bringing a small pet</span><small>{gbp(PET_DEPOSIT)} deposit</small></label>
      </fieldset>

      <div aria-live="polite">
        {taken ? (
          <p className="no-dates notice is-error">Some of those nights are already booked. Choose other dates.</p>
        ) : q ? (
          <table className="sumtable">
            <tbody>
              <tr><td>{gbp(van.pricePerNight)} × {plural(q.nights, "night")}</td><td>{gbp(q.hire)}</td></tr>
              {driver && <tr><td>Extra driver</td><td>{gbp(q.extras)}</td></tr>}
              <tr className="total"><td>Total hire</td><td>{gbp(q.total)}</td></tr>
              <tr className="dep"><td>Refundable deposit{pet ? "s" : ""} at collection</td><td>{gbp(q.deposit)}</td></tr>
            </tbody>
          </table>
        ) : (
          <p className="no-dates">Add your dates to see the total for your hire.</p>
        )}
      </div>

      {range && !taken ? (
        <Link className="btn btn-primary" href={`/book/${van.slug}?${next}`}>Continue with {van.name}</Link>
      ) : (
        <button className="btn btn-primary" type="button" onClick={() => picker.current?.open()}>
          {taken ? "Choose other dates" : "Choose your dates"}
        </button>
      )}
      <p className="b-note">We reply within one working day. Or call <b>{PHONE}</b>.</p>
    </aside>
  );
}

export function VanBookingFallback({ van }: { van: Van }) {
  return (
    <aside className="booking sticker" id="book" aria-labelledby="book-title">
      <h2 id="book-title">Check your dates</h2>
      <p className="hint">Step 1 of 3. At least 3 nights, or 7 in July and August. Nothing to pay yet.</p>
      <p className="no-dates">Loading the calendar for {van.name}…</p>
    </aside>
  );
}
