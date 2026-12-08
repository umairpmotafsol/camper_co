/**
 * The site's public address, for canonical links, the sitemap and social previews.
 * Set NEXT_PUBLIC_SITE_URL once the real domain is live; on Vercel it otherwise uses
 * the project's production domain.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");
