import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { FAQ_GROUPS, PHONE } from "@/lib/site";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Questions, answered",
  description: "Minimum hire, drivers, insurance, deposits, pets and travelling abroad: everything to know before you hire a camper from Leeds.",
};

export default function FaqPage() {
  return (
    <PageTransition>
      <main id="main" className="wrap">
        <header className="page-head">
          <h1>Questions, answered.</h1>
          <p className="lead">Everything you need to know before you book. If it&apos;s not here, give us a ring. We&apos;d rather answer it now than have you wondering.</p>
          <nav className="filters jump" aria-label="Jump to a topic">
            {FAQ_GROUPS.map((g) => <a key={g.id} className="chip" href={"#" + g.id}>{g.title}</a>)}
          </nav>
        </header>

        <div className="split page-body">
          <div className="faq-groups">
            {FAQ_GROUPS.map((g) => (
              <section key={g.id} id={g.id} className="faq-group" aria-labelledby={g.id + "-title"}>
                <h2 id={g.id + "-title"}>{g.title}</h2>
                <p className="group-intro">{g.intro}</p>
                <FaqList items={g.items} />
              </section>
            ))}
          </div>
          <div className="side">
            <section className="panel help-panel" aria-labelledby="stuck-title">
              <h2 id="stuck-title">Still stuck?</h2>
              <p>We&apos;re a small team, so you&apos;ll get a real person on the line.</p>
              <p className="phone"><span>Call us on</span>{PHONE}</p>
              <Link className="btn btn-sm" href="/contact">Send us a message</Link>
            </section>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
