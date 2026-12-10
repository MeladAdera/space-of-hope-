# Progress

Where the project is, what we did, and what is left.

Last update: 11 Dec 2026

---

## The plan

We build in this order and finish each part before the next:

1. Database
2. Backend (API)
3. Frontend: first make it work, then apply the design **page by page**, for **mobile, tablet, and desktop**.

---

## ✅ Done

### 1. Setup
- The old code was kept in `masahat-amal-old/` while we rebuilt. Once everything was ported (2026-12-09) it was zipped to `masahat-amal-old.zip` in the project folder (git-ignored) and the folder was deleted.
- Created a new project with two parts: `backend/` (NestJS 12) and `frontend/` (Next.js 16).
- Started git. Each finished step is a commit.

**Why we rewrote the code:**
- We moved from Prisma to plain SQL. Prisma is used in every database call, so the backend had to be rewritten anyway.
- The old code was never installed or run.
- Next.js 16 and NestJS 12 changed a lot, so a fresh start was cleaner.
- We kept the idea, the tables, the Arabic text, the colors, and the fonts.

### 2. Database
- PostgreSQL 16 runs in Docker.
- 3 tables: `cities`, `leaves`, `me_too`.
- SQL files: `db/migrations/` (tables) and `db/seeds/` (14 cities + 9 example leaves).
- City names are stored as JSON (`{"ar": "حلب"}`), so we can add more languages later.
- City order: دمشق, اللاذقية, إدلب, حلب are pinned first (`position` 1–4, migration `002_city_position.sql`); the rest follow alphabetically. To change it, edit `position` in `db/seeds/001_cities.sql` and run `npm run db:seed`.

### 3. Backend (API)
- 3 modules: `cities`, `leaves`, `admin`.
- Each module has: controller (HTTP) → service (logic) → repository (SQL only).
- Security: input validation, rate limits, 5 leaves a day per device, a bot trap (honeypot), and a safe admin token check.
- Privacy: no IP addresses are stored, only a hashed device id.
- New: `GET /api/leaves/featured` returns 3 example leaves for the home page (one of each kind, from different cities).
- Tests: 7 unit tests + 24 manual API checks. All pass.

### 4. Frontend (works, but without the design)
- Pages: home, city, admin, not found.
- Arabic, right to left, and all text in `frontend/messages/ar/`: one file per page (`home.json`, `city.json`, `about.json`, `services.json`, `admin.json`, `not-found.json`), plus `shared.json` (page titles, header, footer, leaf kinds) and `plant-form.json` (the form on Home and City). `index.ts` joins them, so keys stay `Home.…`, `City.…`.
- Uses shadcn/ui components.
- Tested in a real browser: plant a leaf → admin publishes it → it shows on the site → "me too" works.

---

## 🟡 In progress: apply the design

The design reference is the old version. Screenshots are in [`docs/design/`](design/):

| Page | Reference | Status |
|---|---|---|
| Home | [desktop](design/home-desktop.png), [tablet](design/home-tablet.png), [mobile](design/home-mobile-chapters.png) (old mobile: [home-mobile.png](design/home-mobile.png)) | ✅ Done |
| City | [city-mobile.png](design/city-mobile.png), [city-leaf-open-mobile.png](design/city-leaf-open-mobile.png) · built: [desktop](design/city-built-desktop.png), [mobile](design/city-built-mobile.png) | ✅ Done |
| Free services («خدمات مجانية») | new page, no old design · built: [desktop](design/services-built-desktop.png), [mobile](design/services-built-mobile.png) | ✅ Coming soon page |
| About | [about-mobile.png](design/about-mobile.png) · built: [desktop](design/about-built-desktop.png), [mobile](design/about-built-mobile.png) | ✅ Done |
| Admin | [admin-login-mobile.png](design/admin-login-mobile.png) · built: [desktop](design/admin-built-desktop.png), [mobile](design/admin-built-mobile.png) | ✅ Done |
| Not found | [not-found-mobile.png](design/not-found-mobile.png) · built: [desktop](design/not-found-built-desktop.png), [mobile](design/not-found-built-mobile.png) | ✅ Done |
| Header (navbar) | new · built: [desktop](design/header-desktop.png), [phone menu](design/header-phone-menu.png) | ✅ Done |
| Footer | simple, + © 2026 melad.dev · built: [desktop](design/footer-desktop.png), [mobile](design/footer-mobile.png) | ✅ Done |

The old design was for **mobile only**. For tablet and desktop we design each page with options first, then pick one.

### Home page: done

Full details (layout, CSS, animations, names): **[docs/home.md](home.md)**.

- The page is **5 full-screen chapters**: hero → intro → plant → examples → ending.
- **Every scroll moves one chapter** (desktop, tablet and mobile). No buttons: CSS scroll snap + a small wheel script.
- When a chapter arrives, its parts **rise in** one after another.
- A **vine** grows down into each chapter: down the middle on tablet/desktop (with branches to the title, the form and the 3 cards), down the side on mobile.
- At the end the vine wraps around the text, reaches the ground, the **tree blooms**, and **roots** spread above the footer.
- Tablet/desktop use two columns with the vine in the gap. We chose this from 3 desktop options (the mockups were deleted after the choice).
- The hero shows the photos in a paper-style frame, with a slow zoom and crossfade (phone and tablet).
- On desktop the hero is a pinned **collage**: 3 photos and 2 paper leaves (a wish and a flower), each tilted, dropping in one after another.
- The intro explains the 3 leaf kinds, each with its own icon (leaf, bud, flower).
- The plant chapter has a **dot map of Syria**, the only city picker on the page. Tap a city (on phones, the nearest city to the tap) and the dots around it turn green. The plant form is shown from the start on desktop and tablet, and opens after the tap on phones.
- Each example card has a small «شجرة <city>» pill that opens that city's tree.
- Respects "reduce motion" (normal scroll, everything shown at once). Works without JavaScript.
- Last check: types, lint and production build pass. Scroll steps, the map, and the form work on desktop, tablet and mobile. No hydration errors over 9 loads. With reduced motion, nothing is hidden.
- Header and dark green footer are shared by every page.

### City page (`/<city>`): done ✅ (details in [city.md](city.md))
- Tree first: the city's tree fills the first screen. Every leaf hangs on it as a leaf, a bud (need) or a flower (better, or a need that got solved), and sways a little.
- Top bar: back, the city name as a menu to jump to another city, and «شارك».
- Chips under the tree are the legend and the filter at once (drawing, name, count). They filter the tree and the cards.
- Tap a leaf: a sheet (from the bottom on phones, centered on desktop) with the full text and «أنا كمان».
- «ازرع ورقتك» opens the form in the same kind of sheet. «كل الأوراق» lists every leaf as a card.
- «أنا كمان» is one state for the page: the sheet, the card and the leaf size all update together.
- Last check (2026-12-09): 54 of 54 browser checks pass for home and city on desktop, tablet and mobile, production build, no console errors. See [CHECKS.md](CHECKS.md).

### Free services page (`/services`): "coming soon" ✅ (details in [services.md](services.md))
- A new page, «خدمات مجانية», linked from the header (with a small green "soon" dot) and the footer.
- It is not open yet, so it shows an eye-catching "coming soon": a 3D paper planter (CSS only) that turns, with a sprout growing out of it, service icons on its sides and more circling around it.
- Below it: the 8 planned services, 3 steps of how it will work, and a «ازرع ورقتك» button for now.
- Last check (2026-12-09): types, lint and build pass. No sideways scroll and no console errors on desktop, tablet and mobile. With reduced motion it stands still.

### About page (`/about`): done ✅ (details in [about.md](about.md))
- Built from the old mobile design: the story, how it works, the 5 rules, privacy, the promise, the maker card, and «ازرع ورقتك».
- Tablet and desktop: steps in a row, rules and privacy side by side, and on desktop a photo beside the story with the question «شو بتتمنّى لمدينتك؟» pinned on it.
- The maker card: photo, Melad Adera (links to the website), Instagram and LinkedIn. The values are in `features/about/author.ts`.
- The footer link «الخصوصية» lands on the privacy section.
- Bug fixed: after visiting home, the home page snapping stayed on for every other page. Now it is on only while home is on screen.
- Last check (2026-12-09): types, lint and build pass. No sideways scroll and no console errors on desktop, tablet and mobile.

### Admin page (`/admin`): done ✅ (details in [admin.md](admin.md))
- A new login card (logo, show/hide password, a round «دخول» button).
- Tabs with counts (new API route `GET /admin/leaves/counts`). The waiting count is highlighted.
- New leaf cards: kind, city, «قبل ساعتين», the text in serif, big buttons.
- «تراجع» after publish or reject (the API now lets a leaf go back to "pending").
- Delete asks first, in a sheet.
- Phone: cards, with tabs that stick to the top. Tablet: 2 columns. Desktop: a list + a reading pane, with ↑ ↓, P and R shortcuts.
- Last check (2026-12-09): 20 browser checks pass with a test leaf (planted, published, undone, resolved, rejected, deleted; the database is left as it was). Types, lint, web and API builds pass, and the API tests pass (9).

### Header, footer and Not found page: done ✅ (details in [header.md](header.md))
- Header: logo, «المدن» menu, «خدمات مجانية», «عن المنصّة», and one green «ازرع ورقتك». On phones: a small «تعرّف علينا» link and ☰, which opens a bottom sheet. It sticks to the top with a frosted look, except on the home page.
- Footer: kept simple (name, 3 links, «منصّة سورية مستقلة») plus «© 2026 melad.dev», which links to the Instagram.
- Not found: a drawing of a seed that isn't planted yet, «هالصفحة لسّا ما زرعناها.», «رجوع للرئيسية», and a pill for every city.
- Last check (2026-12-09): build, types and lint pass. The menu, the phone sheet, the current link, the frosted look, the home exception, and no sideways scroll at 360/375/768/1440px. No console errors.

### Sharing one leaf: done ✅ (10 Dec 2026, full details for review: [share-leaf.md](share-leaf.md))
- For the first Instagram reel: people who plant a leaf can share it, so each visitor can bring others.
- Every leaf has a link (`/<city>?leaf=<id>`) that opens it. New API route: `GET /api/leaves/:id` (published only).
- «صورة للستوري»: a 1080 × 1920 Story image of the leaf, drawn in the browser (Arabic is right there; `next/og` is not).
- «شارك الرابط»: the share window, or the link is copied.
- Both buttons are on the "planted" card and in every leaf's sheet.
- A shared link shows the leaf's words and a picture of its kind in WhatsApp and Telegram.
- We chose this over the real Free services page for now: that page needs volunteers first, and on reel day it would be empty.
- Last check: API tests (11), types, lint and production build pass. Browser (phone size): the link opens the leaf,
  the Story image downloads and reads correctly, closing drops `?leaf=`, the copied link is right, no console errors.

### Free services: volunteers and help requests: done ✅ (11 Dec 2026, full details for review: [volunteers.md](volunteers.md))
- `/services` is open. «أريد أن أساعد»: a volunteer offers services. «أحتاج مساعدة»: someone asks for one service in their city.
- The admin page has 3 sections now: «الأوراق | المتطوعين | الطلبات». The admin checks each volunteer, then connects
  each request to an approved volunteer who offers that service («وصّل بمتطوّع», best fit first), and sends each side
  a ready WhatsApp message with the other's contact.
- Contacts are never shown on the site; only the admin sees them. Spam limits like leaves (3 a day per device for each form).
- New: migration `003_services.sql` (run it on Neon before deploying), API module `free-services`, admin routes.
- Not built yet (phase 3): volunteer accounts, automatic matching, feedback, clearing old contacts.
- Last check: 40 API tests; types, lint, build; browser checks for both forms and the whole admin flow, on phone and desktop.

---

## ⏳ Left to do

1. ~~Apply the design to every page~~ ✅
2. ~~Remove the old version~~ ✅, then ~~rename the folders to `frontend/` and `backend/`~~ ✅ (run with `npm run dev:backend` and `npm run dev:frontend`).
3. ~~Check every interaction again (production build)~~ ✅ 69 / 69, see [CHECKS.md](CHECKS.md). The project now sits directly in `A Space of Hope/` (no `masahat-amal/` folder).
4. ~~Real photos~~ ✅ (the Latakia arch). Identity: ~~logo, favicon, phone icon, share image~~ ✅, see [identity.md](identity.md). Every page has its own title, description and share card (`lib/page-metadata.ts`).
5. Deploy: frontend + backend on Vercel, the database on Neon. Code is ready; follow `docs/DEPLOY.md` step by step.
6. ~~Open the real Free services page~~ ✅ (phases 1 + 2, see [volunteers.md](volunteers.md)). Later: phase 3 of services; version 2: English, real admin accounts.

---

## How to run

See the [README](../README.md#run-it-locally).
