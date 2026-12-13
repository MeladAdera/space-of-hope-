import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const handleLocale = createMiddleware(routing);

/** Sends an address without a language to Arabic: /aleppo?leaf=1 → /ar/aleppo?leaf=1. */
export default function proxy(request: NextRequest) {
  const response = handleLocale(request);
  const location = response.headers.get("location");
  // Permanent (308, not 307), so search engines move the old addresses to the new ones.
  return location ? NextResponse.redirect(location, 308) : response;
}

export const config = {
  // Every page. Not Next's own files, and not files with a dot (icons, images, sitemap.xml, robots.txt).
  matcher: "/((?!_next|_vercel|.*\\..*).*)",
};
