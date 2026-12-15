"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV, PHONE } from "@/lib/site";
import { Close, Menu } from "./Icons";

const isCurrent = (path: string, href: string) => !href.includes("#") && (path === href || path.startsWith(href + "/"));

export function MainNav() {
  const path = usePathname();
  return (
    <nav className="main-nav" aria-label="Main">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} aria-current={isCurrent(path, n.href) ? "page" : undefined}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

/** Small screens: the same links in a panel under the bar. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="btn btn-sm menu-btn"
        aria-expanded={open}
        aria-controls="menu-panel"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      >
        {open ? <Close /> : <Menu />} Menu
      </button>
      <div className="menu-panel" id="menu-panel" hidden={!open}>
        <ul>
          <li><Link href="/" onClick={() => setOpen(false)}>Home</Link></li>
          {NAV.map((n) => (
            <li key={n.href}><Link href={n.href} onClick={() => setOpen(false)}>{n.label}</Link></li>
          ))}
          <li><Link href="/documents" onClick={() => setOpen(false)}>Upload documents</Link></li>
          <li><Link href="/pay" onClick={() => setOpen(false)}>Pay your balance</Link></li>
        </ul>
        <div className="menu-foot">
          <span className="tel">{PHONE}</span>
          <Link className="btn btn-primary btn-sm" href="/campers" onClick={() => setOpen(false)}>See the vans</Link>
        </div>
      </div>
    </>
  );
}
