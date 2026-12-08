import { fmtRange, nightsBetween, plural } from "@/lib/hire";
import { PHONE } from "@/lib/site";
import type { Category, DateRange, Van } from "@/lib/types";
import { HelpCard, VanCard } from "./VanCard";

export type FleetFilters = { type: "all" | Category; sleeps: number; range: DateRange | null };

export const TYPE_CHIPS: { value: FleetFilters["type"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Campervan", label: "Campervans" },
  { value: "Motorhome", label: "Motorhomes" },
];

/** Link to a van that carries the chosen dates and group size over. */
export function vanHref(slug: string, f: Pick<FleetFilters, "range" | "sleeps">) {
  const q = new URLSearchParams();
  if (f.range) { q.set("from", f.range.from); q.set("to", f.range.to); }
  if (f.sleeps > 1) q.set("people", String(f.sleeps));
  const qs = q.toString();
  return `/campers/${slug}${qs ? "?" + qs : ""}`;
}

type Props = {
  vans: Van[];
  filters: FleetFilters;
  /** Free (true) or booked (false) per van, once dates are chosen and checked. */
  availability: Map<string, boolean | null> | null;
  onClearDates: () => void;
};

export function FleetGrid({ vans, filters, availability, onClearDates }: Props) {
  const { type, sleeps, range } = filters;
  const nights = range ? nightsBetween(range.from, range.to) : 0;
  const list = vans
    .filter((v) => (type === "all" || v.category === type) && v.berths >= sleeps)
    .map((v) => ({ v, free: availability?.get(v.slug) ?? null }))
    .sort((a, b) => Number(a.free === false) - Number(b.free === false));
  const freeCount = list.filter((x) => x.free !== false).length;
  const filtered = !!range || sleeps > 1;

  let summary = "";
  if (filtered) {
    const who = sleeps > 1 ? ` sleep ${sleeps} or more` : "";
    const free = range && availability ? `${freeCount} of ${plural(list.length, "van")}${who} free` : `${plural(list.length, "van")}${who}`;
    summary = `${free}${range ? ` · prices for ${plural(nights, "night")}, ${fmtRange(range)}` : ""}`;
  }

  return (
    <>
      {filtered && (
        <div className="result" role="status">
          <span>{summary}</span>
          {range && <button type="button" onClick={onClearDates}>Clear dates</button>}
        </div>
      )}
      <div className="van-grid">
        {list.length ? (
          <>
            {list.map(({ v, free }) => (
              <VanCard key={v.slug} van={v} href={vanHref(v.slug, filters)} nights={nights || undefined} available={range ? free : undefined} />
            ))}
            <HelpCard count={list.length} phone={PHONE} />
          </>
        ) : (
          <p className="empty">
            None of our {type === "all" ? "vans" : type.toLowerCase() + "s"} sleep {sleeps}. Try fewer people or another type.
          </p>
        )}
      </div>
    </>
  );
}

export function SleepsSelect({ id, value, onChange }: { id: string; value: number; onChange: (n: number) => void }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(+e.target.value)}>
      <option value={1}>Any number</option>
      {[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} people</option>)}
    </select>
  );
}
