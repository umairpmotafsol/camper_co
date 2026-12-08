import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingView } from "@/components/BookingView";

export const metadata: Metadata = { title: "Your booking", robots: { index: false } };

export default function BookingPage({ params }: PageProps<"/booking/[reference]">) {
  return (
    <main id="main" className="wrap flow-page">
      <Suspense fallback={<p className="flow-loading">Finding your booking…</p>}>
        <BookingView params={params} />
      </Suspense>
    </main>
  );
}
