import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/PageTransition";
import { PayComplete } from "@/components/PayComplete";

export const metadata: Metadata = { title: "Payment received", robots: { index: false } };

export default function PayCompletePage() {
  return (
    <PageTransition>
      <main id="main" className="wrap flow-page">
        <Suspense fallback={<p className="flow-loading">Checking your payment…</p>}>
          <PayComplete />
        </Suspense>
      </main>
    </PageTransition>
  );
}
