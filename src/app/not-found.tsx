import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { PageTransition } from "@/components/PageTransition";

export default function NotFound() {
  return (
    <PageTransition>
      <>
        <SiteHeader />
        <main id="main" className="wrap missing">
          <h1>We can&apos;t find that page.</h1>
          <p>It may have moved, or the link may be wrong. All ten vans are on the fleet page.</p>
          <div className="actions">
            <Link className="btn btn-primary" href="/campers">See all vans</Link>
            <Link className="btn" href="/">Go to the home page</Link>
          </div>
        </main>
      </>
    </PageTransition>
  );
}
