import Image from "next/image";
import { LONG_DAY, fmt, gbp, plural, quote } from "@/lib/hire";
import type { DateRange, Van } from "@/lib/types";
import { photo } from "@/lib/vans";

type Props = { van: Van; range: DateRange; people: number; extraDriver: boolean; pet: boolean; children?: React.ReactNode };

/** The van, dates and money for one hire. Used beside the booking form and on the confirmation. */
export function HireSummary({ van, range, people, extraDriver, pet, children }: Props) {
  const q = quote(van, range, { extraDriver, pet });
  return (
    <aside className="hire-sum sticker" aria-label="Your hire">
      <div className="hire-sum-img">
        <Image src={photo(van, 1)} alt={`${van.name}, ${van.berths}-berth ${van.category.toLowerCase()}`} fill sizes="380px" />
      </div>
      <div className="hire-sum-body">
        <p className="hire-sum-meta">{van.category} · Sleeps {van.berths} · {van.transmission}</p>
        <h2>{van.name}</h2>
        <dl className="hire-sum-dates">
          <div><dt>Pick-up from 3pm</dt><dd>{fmt(range.from, LONG_DAY)}</dd></div>
          <div><dt>Return by 11am</dt><dd>{fmt(range.to, LONG_DAY)}</dd></div>
          <div><dt>Travelling</dt><dd>{plural(people, "person", "people")}</dd></div>
        </dl>
        <table className="sumtable">
          <tbody>
            <tr><td>{gbp(van.pricePerNight)} × {plural(q.nights, "night")}</td><td>{gbp(q.hire)}</td></tr>
            {extraDriver && <tr><td>Extra driver</td><td>{gbp(q.extras)}</td></tr>}
            <tr className="total"><td>Total hire</td><td>{gbp(q.total)}</td></tr>
            <tr className="dep"><td>Refundable deposit{pet ? "s, including pet" : ""} at collection</td><td>{gbp(q.deposit)}</td></tr>
          </tbody>
        </table>
        {children}
      </div>
    </aside>
  );
}
