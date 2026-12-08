import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { EMAIL, PHONE } from "@/lib/site";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Call, email or send a message to The Camper Co team in Leeds. We reply within one working day.",
};

export default function ContactPage() {
  return (
    <PageTransition>
      <main id="main" className="wrap">
        <header className="page-head">
          <h1>Talk to a real person.</h1>
          <p className="lead">Questions about a van, your dates or your booking? Call, email, pop in or send us a note. We&apos;re a small Leeds team and happy to help.</p>
        </header>

        <div className="ways">
          <div className="way sticker">
            <h2>Call us</h2>
            <p className="phone">{PHONE}</p>
            <p>The quickest way to get an answer.</p>
          </div>
          <div className="way sticker">
            <h2>Email us</h2>
            <p className="way-big">{EMAIL}</p>
            <p>We reply within one working day.</p>
          </div>
          <div className="way sticker">
            <h2>Our Leeds depot</h2>
            <p>About a seven-minute drive from Leeds train station. We send the exact address and directions with your confirmation.</p>
            <p className="way-times">Collection from 3pm · Return by 11am</p>
          </div>
        </div>

        <div className="split page-body">
          <section className="panel sticker" aria-labelledby="msg-title">
            <h2 id="msg-title">Send us a message</h2>
            <p>Not a fan of the phone? Write to us and we&apos;ll get back to you.</p>
            <div className="panel-form"><ContactForm /></div>
          </section>
          <div className="side side-stack">
            <section className="panel sticker" aria-labelledby="before-title">
              <h2 id="before-title">Before you set off</h2>
              <ul className="ticks">
                <li>Bring your driving licence and the card for your refundable deposit.</li>
                <li>Only drivers named on the agreement are insured. Extra drivers are £25 per hire.</li>
                <li>We&apos;ll show you round the van and talk you through the water, gas and electrics.</li>
                <li>There&apos;s secure CCTV parking at the depot if you&apos;re leaving a car, at your own risk.</li>
              </ul>
            </section>
            <section className="panel help-panel" aria-labelledby="booked-title">
              <h2 id="booked-title">Already booked?</h2>
              <p>Upload your photo ID and proof of address before collection, or look up your booking.</p>
              <div className="actions">
                <Link className="btn btn-primary btn-sm" href="/documents">Upload documents</Link>
                <Link className="btn btn-sm" href="/faq">Read the FAQs</Link>
              </div>
            </section>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
