import Link from "next/link";
import { PageTransition } from "@/components/PageTransition";

export default function VanNotFound() {
  return (
    <PageTransition>
      <main id="main" className="wrap missing">
        <h1>We can&apos;t find that van.</h1>
        <p>It may have been renamed. All ten vans are on the fleet page.</p>
        <div className="actions"><Link className="btn btn-primary" href="/campers">See all vans</Link></div>
      </main>
    </PageTransition>
  );
}
