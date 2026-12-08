import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { gbp } from "@/lib/hire";
import type { Van } from "@/lib/types";
import { photo, vanPhotoName } from "@/lib/vans";
import { ArrowRight } from "./Icons";

type Props = {
  van: Van;
  href: string;
  /** Number of nights, to show the total instead of the nightly price. */
  nights?: number;
  /** true / false once dates are chosen; undefined when they aren't. */
  available?: boolean | null;
};

export function VanCard({ van, href, nights, available }: Props) {
  const taken = available === false;
  return (
    <Link className={"van-card" + (taken ? " is-taken" : "")} href={href}>
      <ViewTransition name={vanPhotoName(van.slug)} share="van-photo" default="none">
        <span className="van-card-img">
          {available != null && <span className={"van-card-flag" + (taken ? "" : " is-free")}>{taken ? "Booked on your dates" : "Free on your dates"}</span>}
          <Image src={photo(van, 1)} alt={`${van.name}, ${van.berths}-berth ${van.category.toLowerCase()}`} fill sizes="(max-width: 620px) 38vw, (max-width: 980px) 50vw, 400px" />
          <Image src={photo(van, 2)} alt="" fill sizes="(max-width: 620px) 38vw, (max-width: 980px) 50vw, 400px" />
        </span>
      </ViewTransition>
      <span className="van-card-body">
        <span className="van-card-row">
          <b>{van.name}</b>
          <span className="van-card-price">
            {nights ? gbp(van.pricePerNight * nights) : gbp(van.pricePerNight)} <small>{nights ? "total" : "a night"}</small>
          </span>
        </span>
        <span className="van-card-meta">{van.category} · Sleeps {van.berths} · {van.transmission}</span>
        <span className="van-card-sum">{van.summary}</span>
        <span className="van-card-go">{taken ? "See other dates" : "See inside"} <ArrowRight /></span>
      </span>
    </Link>
  );
}

/** "Not sure which one?" card that fills the rest of the last row. */
export function HelpCard({ count, phone }: { count: number; phone: string }) {
  const span = (cols: number) => (count % cols ? cols - (count % cols) : cols);
  return (
    <aside className="van-help" style={{ "--s3": span(3), "--s2": span(2) } as React.CSSProperties}>
      <h3>Not sure which one?</h3>
      <p>Tell us who&apos;s coming and where you&apos;re heading, and we&apos;ll suggest the van that fits.</p>
      <p className="phone"><span>Call us on</span>{phone}</p>
    </aside>
  );
}
