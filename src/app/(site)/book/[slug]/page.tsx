import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingFlow } from "@/components/BookingFlow";
import { VANS, getVan } from "@/lib/vans";
import { PageTransition } from "@/components/PageTransition";

export function generateStaticParams() {
  return VANS.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/book/[slug]">): Promise<Metadata> {
  const van = getVan((await params).slug);
  return { title: van ? `Book ${van.name}` : "Book a camper", robots: { index: false } };
}

export default async function BookPage({ params }: PageProps<"/book/[slug]">) {
  const van = getVan((await params).slug);
  if (!van) notFound();
  return (
    <PageTransition>
      <main id="main" className="wrap flow-page">
        <Suspense fallback={<p className="flow-loading">Loading your booking…</p>}>
          <BookingFlow van={van} />
        </Suspense>
      </main>
    </PageTransition>
  );
}
