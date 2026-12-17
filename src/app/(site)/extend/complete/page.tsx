import type { Metadata } from "next";
import { Suspense } from "react";
import { ExtendComplete } from "@/components/ExtendFlow";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = { title: "Extension confirmed", robots: { index: false } };

export default function ExtendCompletePage() {
  return (
    <PageTransition>
      <main id="main" className="wrap flow-page">
        <Suspense fallback={<p className="flow-loading">Checking your payment…</p>}>
          <ExtendComplete />
        </Suspense>
      </main>
    </PageTransition>
  );
}
