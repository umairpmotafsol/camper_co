import type { Metadata } from "next";
import { EMAIL, PHONE, TERMS } from "@/lib/site";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Hire terms",
  description: "Who can drive, deposits, collection and return, pets, cancellations and travelling abroad, in plain English.",
};

export default function TermsPage() {
  return (
    <PageTransition>
      <main id="main" className="wrap">
        <header className="page-head">
          <h1>Hire terms, in plain English.</h1>
          <p className="lead">We don&apos;t like hidden clauses any more than you do. Here&apos;s what hiring one of our campers involves. The full rental agreement is the legal contract, and we send a copy with your confirmation.</p>
        </header>

        <div className="terms">
          <nav className="terms-nav" aria-label="On this page">
            <ul>
              {TERMS.map((t) => <li key={t.id}><a href={"#" + t.id}>{t.title}</a></li>)}
            </ul>
          </nav>
          <div className="terms-body">
            {TERMS.map((t) => (
              <section key={t.id} id={t.id} aria-labelledby={t.id + "-title"}>
                <h2 id={t.id + "-title"}>{t.title}</h2>
                <ul className="ticks">{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </section>
            ))}
            <p className="notice terms-q">
              Questions about any of this? Call us on {PHONE} or email {EMAIL}. We&apos;re happy to explain anything before you book.
            </p>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
