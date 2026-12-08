import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { NAV, PHONE } from "@/lib/site";
import { MainNav, MobileMenu } from "./NavLinks";

/** The floating bar from the home page. `overlay` lays it over the hero video. */
export function SiteHeader({ overlay = false, cta = { href: "/campers", label: "See the vans" } }: { overlay?: boolean; cta?: { href: string; label: string } }) {
  const plain = (
    <nav className="main-nav" aria-label="Main">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href}>{n.label}</Link>
      ))}
    </nav>
  );
  return (
    <header className={"top" + (overlay ? " is-overlay" : "")}>
      <div className="wrap">
        <div className="top-bar">
          <Link className="logo" href="/" aria-label="The Camper Co, home">
            <Image src="/logo.webp" alt="The Camper Co" width={143} height={38} priority />
          </Link>
          <Suspense fallback={plain}>
            <MainNav />
          </Suspense>
          <div className="top-right">
            <span className="tel">{PHONE}</span>
            <Link className="btn btn-primary btn-sm" href={cta.href}>{cta.label}</Link>
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
