import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Gallery } from "@/components/Gallery";
import { ArrowLeft } from "@/components/Icons";
import { VanBooking, VanBookingFallback } from "@/components/VanBooking";
import { VanCard } from "@/components/VanCard";
import { gbp } from "@/lib/hire";
import { GOOD_TO_KNOW } from "@/lib/site";
import { AMENITIES, VANS, getVan, photo, similarVans } from "@/lib/vans";
import { PageTransition } from "@/components/PageTransition";

export function generateStaticParams() {
  return VANS.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/campers/[slug]">): Promise<Metadata> {
  const van = getVan((await params).slug);
  if (!van) return { title: "Van not found" };
  return {
    title: `${van.name}, ${van.berths}-berth ${van.category.toLowerCase()} hire in Leeds`,
    description: `${van.name}: ${van.summary} Collect from our Leeds depot, from ${gbp(van.pricePerNight)} a night.`,
    openGraph: { images: [photo(van, 1)] },
  };
}

export default async function VanPage({ params }: PageProps<"/campers/[slug]">) {
  const van = getVan((await params).slug);
  if (!van) notFound();

  return (
    <PageTransition>
      <main id="main" className="has-mbar">
        <div className="wrap">
          <Link className="back" href="/campers"><ArrowLeft /> All vans</Link>
          <div className="title">
            <div>
              <p className="meta">{van.category} · Sleeps {van.berths} · {van.transmission}</p>
              <h1>{van.name}</h1>
              <p className="sum">{van.summary}</p>
            </div>
            <div className="title-price"><b>{gbp(van.pricePerNight)}</b><span>a night · {gbp(van.deposit)} deposit</span></div>
          </div>

          <div className="layout">
            <div className="gal"><Gallery van={van} /></div>

            <Suspense fallback={<VanBookingFallback van={van} />}>
              <VanBooking van={van} />
            </Suspense>

            <div className="info">
              <section className="block" aria-labelledby="facts-title">
                <h2 id="facts-title">Key facts</h2>
                <dl className="facts">
                  <div><dt>Sleeps</dt><dd>{van.berths}</dd></div>
                  <div><dt>Seat belts</dt><dd>{van.seats}</dd></div>
                  <div><dt>Gearbox</dt><dd>{van.transmission}</dd></div>
                  <div><dt>Fuel</dt><dd>{van.fuel}</dd></div>
                </dl>
              </section>

              <section className="block" aria-labelledby="about-title">
                <h2 id="about-title">About {van.name}</h2>
                {van.description.map((p) => <p key={p}>{p}</p>)}
              </section>

              <section className="block" aria-labelledby="in-title">
                <h2 id="in-title">What&apos;s in {van.name}</h2>
                <p>Everything below comes as standard. Bedding isn&apos;t included, but you can hire a set from us.</p>
                <ul className="amen">{van.amenities.map((a) => <li key={a}>{AMENITIES[a] ?? a}</li>)}</ul>
              </section>

              <section className="block" aria-labelledby="know-title">
                <h2 id="know-title">Good to know</h2>
                <ul className="know">
                  {GOOD_TO_KNOW(gbp(van.deposit)).map(([k, t]) => <li key={k}><b>{k}</b><span>{t}</span></li>)}
                </ul>
              </section>
            </div>
          </div>
        </div>

        <section className="more" aria-labelledby="more-title">
          <div className="wrap">
            <h2 id="more-title">Other vans you might like</h2>
            <div className="van-grid">
              {similarVans(van).map((o) => <VanCard key={o.slug} van={o} href={`/campers/${o.slug}`} />)}
            </div>
          </div>
        </section>

        <div className="mbar">
          <div><b>{gbp(van.pricePerNight)}</b> <span>a night</span></div>
          <a className="btn btn-primary btn-sm" href="#book">Check dates</a>
        </div>
      </main>
    </PageTransition>
  );
}
