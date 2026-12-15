import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/PageTransition";
import { PayFlow } from "@/components/PayFlow";

export const metadata: Metadata = {
  title: "Pay your balance",
  description: "Already booked? Pay what's left on your hire by card, all at once or in parts.",
};

export default function PayPage() {
  return (
    <PageTransition>
      <main id="main" className="wrap">
        <header className="page-head">
          <h1>Pay your balance.</h1>
          <p className="lead">Enter your booking reference to see what you&apos;ve paid and what&apos;s left. Pay it all now, or part of it now and the rest later.</p>
        </header>
        <Suspense fallback={<div className="panel sticker"><p>Loading…</p></div>}>
          <PayFlow />
        </Suspense>
      </main>
    </PageTransition>
  );
}
