import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE_URL } from "@/lib/site-url";
import "@/styles/base.css";
import "@/styles/site.css";
import "@/styles/home.css";
import "@/styles/van.css";
import "@/styles/pages.css";

const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--font-fraunces", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Motorhome & Campervan Hire Leeds | The Camper Co", template: "%s | The Camper Co" },
  description: "Campervan and motorhome hire from our Leeds depot. Ten vans, one small team. Browse every van inside and out, check dates and send a booking request.",
  icons: { icon: "/logo.webp" },
  openGraph: { type: "website", siteName: "The Camper Co", locale: "en_GB", images: [{ url: "/vans/lottie-1.webp", alt: "Lottie, one of The Camper Co's campervans" }] },
};

export const viewport: Viewport = { themeColor: "#fff8f2" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${fraunces.variable} ${figtree.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
