/**
 * WebSite structured data for Google: tells it the site's official name and its other names.
 * Rendered by the home page only, because Google reads the site name from the home page.
 */
const WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "مساحة أمل",
  alternateName: ["Hope Space", "hope-space"],
  url: "https://hope-space.vercel.app/",
  inLanguage: ["ar", "en"],
};

export function WebsiteJsonLd() {
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so the text can never close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE).replace(/</g, "\\u003c") }}
    />
  );
}
