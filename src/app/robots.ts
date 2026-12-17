import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    // Booking, confirmation, upload, payment and extension pages are personal to one customer.
    rules: { userAgent: "*", allow: "/", disallow: ["/book/", "/booking/", "/documents", "/pay", "/extend"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
