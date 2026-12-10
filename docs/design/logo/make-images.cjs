/**
 * Makes the PNG icons and the share image from the SVGs in this folder.
 * Needs Playwright and the web dev server on :3000 (for the site fonts).
 *   PLAYWRIGHT=/path/to/node_modules/playwright node docs/design/logo/make-images.cjs
 * Writes: frontend/src/app/apple-icon.png, favicon.ico, and frontend/public/og-image.png
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");

const here = __dirname;
const app = path.join(here, "../../../frontend/src/app");
const svg = (name) => fs.readFileSync(path.join(here, name), "utf8");
const TAGLINE = "ورقة صغيرة منك، بتكبّر شجرة مدينتك.";

/** A .ico file that holds PNG images (supported by every current browser). */
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, e); head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.data)]);
}

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  /** Icons need no fonts: a blank page with a see-through background. */
  const icon = async (size, html) => {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<body style="margin:0;background:transparent;overflow:hidden">${html}</body>`);
    const png = await page.screenshot({ omitBackground: true });
    await page.close();
    return png;
  };
  /** The share image uses the site fonts, so it is drawn over a site page. */
  const withSiteFonts = async (w, h, html) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto("http://localhost:3000/services", { waitUntil: "networkidle" });
    await page.evaluate((html) => {
      document.querySelectorAll("nextjs-portal").forEach((n) => n.remove());
      const o = document.createElement("div");
      o.style.cssText = "position:fixed;inset:0;z-index:99999";
      o.innerHTML = html;
      document.documentElement.appendChild(o);
    }, html);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot();
    await page.close();
    return png;
  };
  const fill = (s) => s.replace("<svg ", '<svg width="100%" height="100%" style="display:block" ');

  fs.writeFileSync(path.join(app, "apple-icon.png"), await icon(180, fill(svg("app-icon.svg"))));
  const sizes = [16, 32, 48];
  const pngs = [];
  for (const size of sizes) pngs.push({ size, data: await icon(size, fill(svg("logo-dark.svg"))) });
  
  const og = `
<div dir="rtl" style="width:1200px;height:630px;background:#fbf5eb;position:relative;overflow:hidden;display:flex;align-items:center;gap:64px;padding:0 110px;box-sizing:border-box;font-family:var(--font-sans),sans-serif">
  <div style="width:300px;height:300px;flex:none">${fill(svg("logo.svg"))}</div>
  <div>
    <div style="font-family:var(--font-naskh),serif;font-size:112px;font-weight:500;color:#124b31;line-height:1.25">مساحة أمل</div>
    <div style="font-size:44px;font-weight:400;color:#4a5a4f;margin-top:14px;white-space:nowrap">${TAGLINE}</div>
  </div>
  <div style="position:absolute;left:-70px;bottom:-170px;width:440px;height:440px;opacity:.07">${fill(svg("logo.svg").replace(/fill="#e7f5ce"/, 'fill="none"').replace(/#9dc27a/g, "#124b31"))}</div>
</div>`;
  fs.writeFileSync(path.join(app, "../../public/og-image.png"), await withSiteFonts(1200, 630, og));
  // Last: a broken favicon would break the dev page used above.
  fs.writeFileSync(path.join(app, "favicon.ico"), ico(pngs));
  await browser.close();
  console.log("done");
})();
