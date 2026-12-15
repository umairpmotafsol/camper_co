import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    // Booking, confirmation, upload and payment pages are personal to one customer.
    rules: { userAgent: "*", allow: "/", disallow: ["/book/", "/booking/", "/documents", "/pay"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
