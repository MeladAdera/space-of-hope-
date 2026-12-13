# Checks: is everything working?

The list we run before calling a page done, and the last results.
Run it again after any big change. Every line was checked in a real browser (Chrome, driven by Playwright).

## Languages (2026-12-13)

On the production build, in Arabic and English, at 1440, 820, 375 and 360 wide: **76 checks, 0 problems**.

- `/`, `/latakia`, `/damascus`, `/about`, `/services`, `/admin`, `/a/b`, `/nowhere`: right `lang` and direction, a title, no sideways scroll, no console errors, every link keeps the language.
- Flows: header links, city menu, "me too" on and off, open a leaf, footer privacy link, plant button.
- Also checked by hand during the work: planting a leaf, the Story image in both languages, both service forms, the admin sections.
- Old addresses (`/aleppo?leaf=…`) answer 308 to `/ar/…`.

After changing any text: `npm run check:messages -w @masahat-amal/frontend`.

The sections below are the pre-launch list (Arabic). Their addresses now start with `/ar`.

## Last full check: 2026-12-09 (before launch)

**Result: 69 of 69 pass** (70 of 70 after the new leaf form, on the dev server) on the production build (`next build` + `next start`, API from `backend/dist`),
on desktop (1440×900), tablet (820×1180), phone (375×812) and a small phone (360×740).

| Area | Status |
|---|---|
| Types (`tsc --noEmit`, both parts) | ✅ |
| Lint (`npm run lint`) | ✅ |
| API tests (`npm test`) | ✅ 9 / 9 |
| Production builds (`nest build`, `next build`) | ✅ |
| Every page × 4 sizes: loads, no sideways scroll (sections 2–7) | ✅ 28 / 28 |
| Real flows, keyboard, refresh, slow network (section 8) | ✅ |
| Console errors, production build | ✅ none |

## 1. Code

```bash
cd frontend
npx tsc --noEmit -p .      # types
npx eslint src             # lint
npx next build             # production build
```

## 2. Home page (each size)

| Check | Expected |
|---|---|
| Hero | The photo collage (3 photos + 2 paper leaves) on every size; on phones it fits between the screen edges |
| City tree pills in «كل مدينة بتحكي» | 3 pills |
| A pill | Opens that city's page |
| Sideways scroll | None |
| Reduced motion | The collage is fully shown (nothing left hidden) |

The scroll chapters and the map were checked when the home page was finished (see [home.md](home.md)).

## 3. City page (each size)

Test cities: `/latakia` has 7 example leaves (2 wishes, 3 needs, 2 better), and `/damascus` has none.

| Check | Expected |
|---|---|
| Tree and cards | 7 leaves on the tree, 7 cards |
| Chips | الكل 7 · بتمنّى 2 · ناقصها 3 · عم يتحسّن 2 |
| First screen (desktop) | Title, tree, chips and «ازرع ورقتك» all fit without scrolling |
| Filter «بتمنّى» | 2 cards; the other leaves on the tree fade |
| Tap a leaf (keyboard: Tab + Enter) | The sheet opens with the leaf |
| Escape | The sheet closes and focus goes back to the same leaf |
| «أنا كمان» in the sheet | The card shows the same new count (undo it after the test) |
| «ازرع ورقتك» → text "قصير" → send | Refused with «اكتب شي أطول شوي (١٠ أحرف عالأقل).», **nothing sent** to the API |
| City menu → حلب | Goes to `/aleppo`, title «شو بيتمنّى أهل حلب؟» |
| «شارك» (no share window) | Copies the page link |
| Back arrow | Goes home |
| `/damascus` | Bare tree with «لسّا الشجرة فاضية…» |
| `/nowhere-city` | The "not found" page («ما لقينا هالصفحة») |
| Sideways scroll | None |
| Reduced motion | The leaves do not sway |

We do **not** send a real leaf during checks, because it would add a pending leaf to the database.

## 4. Free services page `/services` (each size)

Added 2026-12-09, checked on the dev server.

| Check | Expected |
|---|---|
| Header link «خدمات مجانية» (from home) | Goes to `/services`. The page title is «خدمات مجانية · مساحة أمل» |
| The 3D object | The planter turns, the sprout grows, 4 chips circle. A chip behind the planter is hidden by it |
| Chips | Always face you (icons never squashed or upside down) |
| Lists | 8 service cards, 3 steps, the «ازرع ورقتك» button goes to `/#plant` |
| Sideways scroll | None (checked 8 times over 16s on a phone, as the chips swing round) |
| Header | Logo, «خدمات مجانية» and «عن المنصّة» fit on one line at 375px |
| Reduced motion | The object stands still (no flicker) |
| Console errors | None |

---

## 5. About page `/about` (each size)

Added 2026-12-09, checked on the dev server.

| Check | Expected |
|---|---|
| Header «عن المنصّة» | Goes to `/about`, title «عن المنصّة · مساحة أمل» |
| Footer «الخصوصية» (from home) | Lands on «خصوصيتك», 24px from the top (on a phone too) |
| After home → About | The page does **not** snap (`scroll-snap-type: none`). Back on home it snaps again |
| Maker links | Name → melad-adera.vercel.app, Instagram, LinkedIn. All open in a new tab |
| Desktop | The photo with the pinned question beside the story |
| Sideways scroll | None |
| Console errors | None |

---

## 6. Admin page `/admin`

Added 2026-12-09, checked on the dev server. Uses its **own test leaf** (planted through the API with a made-up device id, deleted at the end), never the real waiting leaves.

| Check | Expected |
|---|---|
| Wrong password | «كلمة السر غلط.» (the browser also logs the 401: that one is expected) |
| Right password | The panel. The tab numbers match `GET /api/admin/leaves/counts`, and the waiting list has that many rows |
| Desktop: pick the test leaf, press `P` | Published. It leaves the list, the waiting count goes down 1, the published count up 1 |
| «تراجع» in the toast | Back to waiting, back in the list |
| «انشرها» button | Published |
| Published tab → «انحلّت: خلّيها زهرة» | Resolved, and the leaf is resolved on its city's tree (`GET /api/cities/homs/leaves`) |
| «رجّعها برعم» | Not resolved again |
| `R` | Rejected |
| Rejected tab → «احذف» → Escape | The sheet closes, the leaf stays |
| «احذف» → «إيه، احذفها» | Deleted; the counts are back to where they started |
| «خروج» | Back to the login |
| Tablet and phone | Cards (2 columns on tablet, 1 on phone), no sideways scroll |

---

## 7. Header and Not found (each size)

Added 2026-12-09, checked on the dev server.

| Check | Expected |
|---|---|
| Desktop header on `/about` | «عن المنصّة» underlined |
| «المدن» → حلب | Goes to `/aleppo`; «المدن» underlined, حلب checked in the menu |
| Scroll down on `/about` or a city | The header stays on top and gets the frosted background |
| Scroll down on home | The header scrolls away (the chapters stay uncovered) |
| Phone ☰ | The bottom sheet opens; a link goes there and closes the sheet |
| «ازرع ورقتك» in the header (tablet and desktop) | Goes to `/#plant` |
| «تعرّف علينا» in the header (phone) | Goes to `/about`; the plant button is hidden |
| 360px and 375px phones | Logo, «تعرّف علينا» and ☰ fit, no sideways scroll |
| `/nowhere-city` | The Not found page with 14 city pills; a pill opens its city |

---

## 8. Real flows before launch

Added 2026-12-09, checked on the production build. The test plants **one real leaf** (in Homs, signed «فاحص»),
and deletes it at the end. The real waiting leaves are never touched.

| Check | Expected |
|---|---|
| Home `#plant`, tablet and desktop | The leaf form shows beside the map from the start |
| Home `#plant`, phone | Title, map and a small paper leaf with «اكتب ورقتك». Tapping حمص on the map opens the form in a sheet, set to حمص; the leaf then says «ازرع ورقة بـحمص», and its button opens the form too |
| Send with no city | The «مدينتك» field turns red and gets the focus. Nothing sent |
| «مدينتك» → حلب | The map marks حلب too |
| Map → حمص | The «مدينتك» field shows حمص too |
| Text "قصير" → send | The text box turns red and gets the focus, **nothing sent** to the API |
| A real text + a name → send | The success message with «شوف شجرة حمص». The leaf is saved as **pending**, with the kind and the name |
| Before review | The leaf is **not** on the public Homs tree |
| Admin → the leaf → «انشرها» | The leaf is public, on the Homs tree, and has a card |
| «أنا كمان» on the card | On, count 1. **After a reload** still on, count 1 |
| «أنا كمان» again | Off, count gone |
| «أنا كمان» in the tree sheet | The card shows the same state |
| City page: filter «بتمنّى» | 2 cards |
| City page: «ازرع ورقتك» sheet | «مدينتك» starts on this city. "قصير" is refused, nothing sent. Escape closes the sheet |
| «شارك» | Copies the city link |
| **Keyboard only** (`/latakia`) | Every focused item shows a focus ring; Tab reaches the tree; Enter opens a leaf; Escape returns focus to it |
| Keyboard: header «المدن» | Enter opens the menu, arrow + Enter go to a city |
| Phone ☰ → حلب | Goes to `/aleppo`, the sheet closes |
| **Refresh** with a leaf sheet open | The page comes back clean (7 leaves, no sheet) |
| **API down** (in the browser) | «ما قدرنا نجيب…» with a retry button. After the API is back, retry loads the 7 leaves |
| **Slow 3G phone** (400 kb/s, 400 ms) | The city title shows in ~3 s, the leaves in ~13 s. Home loads in ~3.5 s |
| Reduced motion | No endless animation (`/services` stands still), no errors |

---

## Notes from this check

- **Fixed:** after moving between cities with the menu, Next keeps the previous city page hidden in the document
  (so "back" is instant). The city headings had fixed ids, so two elements had the same id, and a screen reader
  could read the old city's name. The ids now come from `useId()` and are unique.
- **Dev-only console error:** in `next dev` an error sometimes appears:
  `Failed to execute 'measure' on 'Performance': '​CityPageContent [Prerender]' cannot have a negative time stamp.`
  It comes from React's timing tools in dev mode, not from our code. It does not happen in the production build
  (0 errors over the full check). Ignore it.
- **Slow network:** on slow 3G the leaves come ~10 s after the title, because the browser fetches them after the page
  arrives. Fine for v1; sending the leaves with the page would make this faster.
- **Missing city returns status 200, not 404.** The page streams (Suspense), so the status is sent before we know the
  city is missing. The user still sees the "not found" page. Search engines read the `noindex` that Next adds. This
  is how Next 16 works with streaming; fine for a local project.
- **The sheet closes in 0.3s.** Focus goes back to the leaf after the animation, not at once.

## How the browser check was run

With the dev servers stopped: `npm run build`, then `node dist/main.js` in `backend/` (it reads `backend/.env`) and
`npx next start -p 3000` in `frontend/`. One Playwright script drives Chrome through every section above.
