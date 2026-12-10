/**
 * The site's public address, for full links (sitemap, robots, share cards).
 * NEXT_PUBLIC_SITE_URL wins; on Vercel the production domain is the fallback; locally, localhost.
 */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
