"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { rangeFrom, rangeFromParams } from "@/lib/hire";
import type { Selection } from "@/lib/types";
import { VANS } from "@/lib/vans";
import { DateRangeField } from "./DateRangeField";
import { FleetGrid, SleepsSelect, TYPE_CHIPS, type FleetFilters } from "./FleetGrid";
import { useAvailability } from "./useAvailability";

const TYPES = ["all", "Campervan", "Motorhome"] as const;

/** The fleet page: dates, type and size, with the choices kept in the address bar. */
export function FleetFinder() {
  const params = useSearchParams();
  const [sel, setSel] = useState<Selection>(() => rangeFromParams(params) ?? { from: null, to: null });
  const [sleeps, setSleeps] = useState(() => Math.min(Math.max(Number(params.get("people")) || 1, 1), 6));
  const [type, setType] = useState<FleetFilters["type"]>(() => TYPES.find((t) => t === params.get("type")) ?? "all");
  const range = rangeFrom(sel);
  const availability = useAvailability(range);
  const filters = { type, sleeps, range };

  // Keep the URL shareable without a server round trip.
  function sync(next: Partial<{ sel: Selection; sleeps: number; type: FleetFilters["type"] }>) {
    const s = next.sel ?? sel, p = next.sleeps ?? sleeps, t = next.type ?? type;
    const q = new URLSearchParams();
    const r = rangeFrom(s);
    if (r) { q.set("from", r.from); q.set("to", r.to); }
    if (p > 1) q.set("people", String(p));
    if (t !== "all") q.set("type", t);
    const qs = q.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }
  const changeDates = (s: Selection) => { setSel(s); if (!s.from || s.to) sync({ sel: s }); };
  const changeSleeps = (n: number) => { setSleeps(n); sync({ sleeps: n }); };
  const changeType = (t: FleetFilters["type"]) => { setType(t); sync({ type: t }); };

  return (
    <>
      <div className="book fleet-book">
        <div className="book-bar sticker is-flat" role="search" aria-label="Your trip">
          <DateRangeField value={sel} onChange={changeDates} />
          <div>
            <label className="field-label" htmlFor="sleeps">Sleeps</label>
            <br />
            <SleepsSelect id="sleeps" value={sleeps} onChange={changeSleeps} />
          </div>
          <a className="btn btn-primary" href="#results">Show vans</a>
        </div>
      </div>

      <section className="section fleet-results" id="results" aria-labelledby="results-title">
        <div className="intro">
          <div>
            <h2 id="results-title">All our campers</h2>
            <p>{range ? "Vans that are free for your dates come first." : "Prices are per night. Add your dates to see which vans are free and the total."}</p>
          </div>
          <div className="filters" role="group" aria-label="Filter by type">
            {TYPE_CHIPS.map((c) => (
              <button key={c.value} type="button" className="chip" aria-pressed={type === c.value} onClick={() => changeType(c.value)}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <FleetGrid vans={VANS} filters={filters} availability={availability} onClearDates={() => changeDates({ from: null, to: null })} />
      </section>
    </>
  );
}
