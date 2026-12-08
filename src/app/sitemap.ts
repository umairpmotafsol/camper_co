import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";
import { VANS } from "@/lib/vans";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/campers", "/about", "/faq", "/contact", "/terms"];
  return [
    ...pages.map((p) => ({ url: SITE_URL + p, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.6 })),
    ...VANS.map((v) => ({ url: `${SITE_URL}/campers/${v.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
