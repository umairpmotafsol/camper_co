"use client";

import { useState } from "react";
import { rangeFrom } from "@/lib/hire";
import type { Selection } from "@/lib/types";
import { VANS } from "@/lib/vans";
import { DateRangeField } from "./DateRangeField";
import { FleetGrid, SleepsSelect, TYPE_CHIPS, type FleetFilters } from "./FleetGrid";
import { HeroVideo } from "./HeroVideo";
import { useAvailability } from "./useAvailability";

/** The hero with its booking bar and the fleet below it: they share the chosen dates. */
export function HomeFleet() {
  const [sel, setSel] = useState<Selection>({ from: null, to: null });
  const [sleeps, setSleeps] = useState(1);
  const [type, setType] = useState<FleetFilters["type"]>("all");
  const range = rangeFrom(sel);
  const availability = useAvailability(range);
  const filters = { type, sleeps, range };

  return (
    <>
      <div className="hero">
        <HeroVideo src="/video/hero.mp4" poster="/vans/lottie-1.webp" />
        <div className="wrap hero-text">
          <h1>Ten campers. One small team in Leeds.</h1>
          <div className="book">
            <div className="book-bar sticker" role="search" aria-label="Your trip">
              <DateRangeField value={sel} onChange={setSel} />
              <div>
                <label className="field-label" htmlFor="sleeps">Sleeps</label>
                <br />
                <SleepsSelect id="sleeps" value={sleeps} onChange={setSleeps} />
              </div>
              <a className="btn btn-primary" href="#fleet">Show vans</a>
            </div>
          </div>
        </div>
      </div>

      <section className="section" id="fleet" aria-labelledby="fleet-title">
        <div className="wrap">
          <div className="intro">
            <div>
              <h2 id="fleet-title">Choose your camper</h2>
              <p>Ten vans, all kept at our Leeds depot. Open one to see inside: the beds, the kitchen and the bathroom.</p>
            </div>
            <div className="filters" role="group" aria-label="Filter by type">
              {TYPE_CHIPS.map((c) => (
                <button key={c.value} type="button" className="chip" aria-pressed={type === c.value} onClick={() => setType(c.value)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <FleetGrid vans={VANS} filters={filters} availability={availability} onClearDates={() => setSel({ from: null, to: null })} />
        </div>
      </section>
    </>
  );
}
