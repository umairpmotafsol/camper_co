import type { Metadata } from "next";
import { Suspense } from "react";
import { FleetFinder } from "@/components/FleetFinder";
import { FleetGrid } from "@/components/FleetGrid";
import { VANS } from "@/lib/vans";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Our campervans and motorhomes",
  description: "All ten campers at our Leeds depot, from two-berth campervans to six-berth motorhomes. Check your dates to see which are free.",
};

export default function CampersPage() {
  return (
    <PageTransition>
      <main id="main">
        <div className="wrap">
          <header className="page-head">
            <h1>Ten campers, one perfect fit.</h1>
            <p className="lead">From a cosy two-berth for a weekend to a six-berth motorhome for the whole family. Every van is checked, cleaned and ready to go from our Leeds depot.</p>
          </header>
          <Suspense fallback={<FleetGrid vans={VANS} filters={{ type: "all", sleeps: 1, range: null }} availability={null} onClearDates={() => {}} />}>
            <FleetFinder />
          </Suspense>
        </div>
      </main>
    </PageTransition>
  );
}
