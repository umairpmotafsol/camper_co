import type { Metadata } from "next";
import { Suspense } from "react";
import { DocumentsFlow } from "@/components/DocumentsFlow";
import { PHONE } from "@/lib/site";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Upload your documents",
  description: "Already booked? Send your photo ID and proof of address before collection.",
};

export default function DocumentsPage() {
  return (
    <PageTransition>
      <main id="main" className="wrap">
        <header className="page-head">
          <h1>Upload your documents.</h1>
          <p className="lead">Already booked? Send your photo ID and proof of address ahead of collection so there&apos;s less to do on the day. It takes about two minutes.</p>
        </header>
        <div className="split page-body">
          <Suspense fallback={<div className="panel sticker"><p>Loading…</p></div>}>
            <DocumentsFlow />
          </Suspense>
          <div className="side side-stack">
            <section className="panel sticker" aria-labelledby="need-title">
              <h2 id="need-title">What you&apos;ll need</h2>
              <ul className="ticks">
                <li>Photo ID: passport or photo driving licence</li>
                <li>Proof of address dated within the last 3 months</li>
                <li>Your driving licence (optional here, we&apos;ll see it at collection)</li>
              </ul>
            </section>
            <section className="panel help-panel" aria-labelledby="hand-title">
              <h2 id="hand-title">Need a hand?</h2>
              <p>Not sure what to send, or can&apos;t find your reference? Give us a ring and we&apos;ll help.</p>
              <p className="phone">{PHONE}</p>
            </section>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
