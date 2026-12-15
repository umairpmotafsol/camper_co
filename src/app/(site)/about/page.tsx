import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PHONE } from "@/lib/site";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "About us",
  description: "The Camper Co is a small, independent campervan and motorhome hire company in Leeds, helping people head off in a van since 2018.",
};

const VALUES = [
  { title: "A proper Yorkshire welcome", text: "You'll deal with the same small team from your first question to the moment you drop the keys back. No call centres, no scripts." },
  { title: "Looked after, not rented out", text: "Every van is serviced, cleaned and checked between hires. If something isn't right, it gets fixed before it leaves the yard." },
  { title: "Honest advice", text: "Not sure which camper suits you? Tell us how you like to travel and we'll point you at the right one, even if it's the cheaper option." },
  { title: "Lighter on the planet", text: "We plant a tree for every booking. Slow travel, fewer flights, more nights under the stars." },
];

const FIGURES = [
  ["522", "bookings completed"],
  ["280", "trees planted"],
  ["98%", "five-star feedback"],
  ["39", "cities visited"],
];

export default function AboutPage() {
  return (
    <PageTransition>
      <main id="main">
        <div className="wrap">
          <header className="page-head">
            <h1>Built for slow weekends and long summers.</h1>
            <p className="lead">The Camper Co is a small, independent campervan and motorhome hire company in Leeds. We&apos;ve been helping people head off in a van since 2018.</p>
          </header>

          <div className="story">
            <div className="story-img">
              <Image src="/vans/honey-1.webp" alt="Honey, our six-berth motorhome, parked up" fill sizes="(max-width: 900px) 100vw, 560px" priority />
            </div>
            <div className="story-text">
              <h2>Ten campers, one small team.</h2>
              <p>We started in 2018 with a simple idea: hiring a camper should feel personal. Not a faceless booking, not a key pushed through a hatch, but a proper conversation about where you&apos;re going and what you need to get there.</p>
              <p>Since then we&apos;ve helped with over 500 hires, exploring Yorkshire, the Lakes, the Dales, Cornwall and the Scottish Highlands. Our fleet has grown to ten campers, from compact two-berths to six-berth motorhomes, but the way we work hasn&apos;t changed.</p>
              <p>We&apos;re based in Leeds, about seven minutes from the train station, and we look after every van ourselves. If you&apos;re not sure where to start, just ask. That&apos;s what we&apos;re here for.</p>
              <Link className="btn" href="/campers">Meet the fleet</Link>
            </div>
          </div>

          <dl className="facts figures">
            {FIGURES.map(([n, label]) => (
              <div key={label}><dt>{label}</dt><dd>{n}</dd></div>
            ))}
          </dl>

          <section className="section" aria-labelledby="values-title">
            <div className="intro">
              <div>
                <h2 id="values-title">How we do things</h2>
                <p>Four things we hold to on every hire.</p>
              </div>
            </div>
            <div className="values">
              {VALUES.map((v) => (
                <div key={v.title}>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="section band" aria-labelledby="cta-title">
          <div className="wrap cta">
            <div>
              <h2 id="cta-title">The kettle&apos;s on. Shall we sort your dates?</h2>
              <p>Check what&apos;s free, pick your van and we&apos;ll take care of the rest. Nothing to pay until we confirm, no pressure.</p>
            </div>
            <div className="cta-side">
              <Link className="btn btn-primary" href="/campers">See what&apos;s free</Link>
              <p className="phone"><span>Or call</span>{PHONE}</p>
            </div>
          </div>
        </section>
        <div className="wrap">
          <p className="fine">Fully insured, properly maintained. Every hire includes comprehensive insurance, breakdown cover and unlimited mileage. Drivers aged 21 to 79 with a licence held for at least two years.</p>
        </div>
      </main>
    </PageTransition>
  );
}
