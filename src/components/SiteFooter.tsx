import Image from "next/image";
import Link from "next/link";
import { EMAIL, PHONE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot">
          <div>
            <Link className="logo" href="/" aria-label="The Camper Co, home">
              <Image src="/logo.webp" alt="The Camper Co" width={150} height={40} />
            </Link>
            <p>Campervan and motorhome hire from Leeds. Independent since 2018.</p>
          </div>
          <div>
            <h3>Depot</h3>
            <ul>
              <li>Leeds, West Yorkshire</li>
              <li>Seven minutes from Leeds station</li>
              <li>Collection from 3pm, return by 11am</li>
            </ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li>{PHONE}</li>
              <li>{EMAIL}</li>
              <li><Link href="/contact">Send us a message</Link></li>
            </ul>
          </div>
          <div>
            <h3>Hiring with us</h3>
            <ul>
              <li><Link href="/campers">The fleet</Link></li>
              <li><Link href="/about">About us</Link></li>
              <li><Link href="/faq">FAQs</Link></li>
              <li><Link href="/documents">Upload documents</Link></li>
              <li><Link href="/pay">Pay your balance</Link></li>
              <li><Link href="/terms">Hire terms</Link></li>
            </ul>
          </div>
        </div>
        <div className="legal">
          <p>© 2026 The Camper Co. All rights reserved.</p>
          <p>Book online and you&apos;re confirmed straight away. Pay the hire online any time before pick-up.</p>
        </div>
      </div>
    </footer>
  );
}
