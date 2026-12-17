import type { Metadata } from "next";
import { Suspense } from "react";
import { ExtendFlow } from "@/components/ExtendFlow";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = { title: "Extend your hire", robots: { index: false } };

export default function ExtendPage() {
  return (
    <PageTransition>
      <main id="main" className="wrap">
        <header className="page-head">
          <h1>Extend your hire.</h1>
          <p className="lead">Check your extra nights, sign the updated hire agreement and pay. It takes about a minute.</p>
        </header>
        <Suspense fallback={<p className="flow-loading">Loading your extension…</p>}>
          <ExtendFlow />
        </Suspense>
      </main>
    </PageTransition>
  );
}
