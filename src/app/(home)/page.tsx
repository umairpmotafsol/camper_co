import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { HomeFleet } from "@/components/HomeFleet";
import { SiteHeader } from "@/components/SiteHeader";
import { HOME_FAQS, HOW_STEPS, PHONE, REVIEWS } from "@/lib/site";
import { PageTransition } from "@/components/PageTransition";

export default function Home() {
  const [big, ...side] = REVIEWS;
  return (
    <PageTransition>
      <>
        <SiteHeader overlay cta={{ href: "#fleet", label: "See the vans" }} />
        <main id="main">
          <HomeFleet />

          <section className="section band how" id="how" aria-labelledby="how-title">
            <div className="wrap">
              <div className="intro">
                <div>
                  <h2 id="how-title">How a hire works</h2>
                  <p>From your first message to handing the keys back. Most people have it sorted in a couple of days.</p>
                </div>
              </div>
              <ol className="steps">
                {HOW_STEPS.map((s) => (
                  <li key={s.title}>
                    <span className="when">{s.when}</span>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="section" id="reviews" aria-labelledby="rev-title">
            <div className="wrap">
              <div className="intro">
                <div>
                  <h2 id="rev-title">Rated 4.8 out of 5</h2>
                  <p>From more than 50 reviews since 2018.</p>
                </div>
              </div>
              <div className="rev">
                <figure className="rev-big sticker">
                  <blockquote>{big.quote}</blockquote>
                  <figcaption>{big.name} <span>· {big.van}</span></figcaption>
                </figure>
                <div className="rev-side">
                  {side.map((r) => (
                    <figure key={r.name} className="sticker">
                      <blockquote>{r.quote}</blockquote>
                      <figcaption>{r.name} <span>· {r.van}</span></figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="section" id="faqs" aria-labelledby="faq-title" style={{ paddingTop: 0 }}>
            <div className="wrap faq-wrap">
              <div className="side">
                <h2 id="faq-title">Good to know</h2>
                <p>Anything else, give us a ring. There&apos;s a real person at the other end.</p>
                <p className="phone"><span>Call us on</span>{PHONE}</p>
              </div>
              <div>
                <FaqList items={HOME_FAQS} />
                <p className="faq-more"><Link className="btn btn-sm" href="/faq">All questions</Link></p>
              </div>
            </div>
          </section>
        </main>
      </>
    </PageTransition>
  );
}
