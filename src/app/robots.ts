import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    // Booking, confirmation and upload pages are personal to one customer.
    rules: { userAgent: "*", allow: "/", disallow: ["/book/", "/booking/", "/documents"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
