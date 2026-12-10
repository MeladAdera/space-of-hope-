/**
 * Makes the PNG icons and the share image from the SVGs in this folder.
 * Needs Playwright and the web dev server on :3000 (for the site fonts).
 *   PLAYWRIGHT=/path/to/node_modules/playwright node docs/design/logo/make-images.cjs
 * Writes: frontend/src/app/apple-icon.png, favicon.ico, frontend/public/og-image.png,
 * and frontend/public/og-leaf-{wish,need,better}.png (the preview of a shared leaf link, one per kind)
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");

const here = __dirname;
const app = path.join(here, "../../../frontend/src/app");
const svg = (name) => fs.readFileSync(path.join(here, name), "utf8");
const TAGLINE = "ورقة صغيرة منك، بتكبّر شجرة مدينتك.";

/**
 * A shared leaf link's preview. Its words are in the link's title and description,
 * so the image only says which kind of leaf it is. Drawings and colours copy KindIcon and LEAF_SURFACE.
 */
const LEAF_PREVIEWS = {
  wish: {
    ink: "#124b31", paper: "#eff3e2", line: "أمنية لمدينة سورية",
    icon: '<path d="M0 12C-10 2-8-12 0-16 8-12 10 2 0 12z" fill="#124b31"/><path d="M0 10V-12" stroke="#fbf5eb" stroke-width="1" opacity=".6"/>',
  },
  need: {
    ink: "#8a5a12", paper: "#f6efda", line: "شي لسّا ناقص بمدينة سورية",
    icon: '<path d="M0-13C7-6 8 4 0 9-8 4-7-6 0-13z" fill="#e6d9a8" stroke="#124b31" stroke-width="1.6"/><path d="M-5 9C-2 13 2 13 5 9" stroke="#124b31" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  },
  better: {
    ink: "#2f6b3f", paper: "#fafaf1", line: "شي عم يتحسّن بمدينة سورية",
    icon: '<g fill="#fffdf8" stroke="#124b31" stroke-width="1.4">' +
      [0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-8" rx="5" ry="8" transform="rotate(${r})"/>`).join("") +
      '</g><circle r="3.5" fill="#9dc27a"/>',
  },
};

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

  for (const [kind, look] of Object.entries(LEAF_PREVIEWS)) {
    const html = `
<div dir="rtl" style="width:1200px;height:630px;background:#fbf5eb;position:relative;overflow:hidden;display:flex;align-items:center;gap:80px;padding:0 120px;box-sizing:border-box;font-family:var(--font-sans),sans-serif">
  <div style="width:320px;height:400px;flex:none;box-sizing:border-box;border-radius:120px 32px;border:3px solid #e2d9cb;background:${look.paper};box-shadow:0 18px 40px rgba(18,75,49,.12);display:flex;align-items:center;justify-content:center">
    <svg viewBox="-20 -20 40 40" width="230" height="230">${look.icon}</svg>
  </div>
  <div>
    <div style="font-size:42px;font-weight:600;color:${look.ink}">${look.line}</div>
    <div style="font-family:var(--font-naskh),serif;font-size:92px;font-weight:500;color:#124b31;line-height:1.3;margin-top:12px">ورقة على الشجرة</div>
    <div style="display:flex;align-items:center;gap:18px;margin-top:40px">
      <div style="width:72px;height:72px">${fill(svg("logo.svg"))}</div>
      <div style="font-family:var(--font-naskh),serif;font-size:46px;font-weight:500;color:#124b31">مساحة أمل</div>
    </div>
  </div>
</div>`;
    fs.writeFileSync(path.join(app, `../../public/og-leaf-${kind}.png`), await withSiteFonts(1200, 630, html));
  }
  // Last: a broken favicon would break the dev page used above.
  fs.writeFileSync(path.join(app, "favicon.ico"), ico(pngs));
  await browser.close();
  console.log("done");
})();
