# Checks: is everything working?

The list we run before calling a page done, and the last results.
Run it again after any big change. Every line was checked in a real browser (Chrome, driven by Playwright).

## Last full check: 2026-12-09

**Result: 54 of 54 pass** on the production build (`next build` + `next start`), on desktop (1440×900),
tablet (820×1180) and mobile (390×844).

| Area | Status |
|---|---|
| Types (`tsc --noEmit`) | ✅ |
| Lint (`eslint src`) | ✅ |
| Production build (`next build`) | ✅ |
| Browser checks (below), production build | ✅ 54 / 54 |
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
| Hero | Desktop: the photo collage (3 photos + 2 paper leaves). Tablet and phone: the photo frame |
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
| «ازرع ورقتك» in the header | Goes to `/#plant` |
| 360px and 375px phones | Logo, the plant button and ☰ fit, no sideways scroll |
| `/nowhere-city` | The Not found page with 14 city pills; a pill opens its city |

---

## Notes from this check

- **Fixed:** after moving between cities with the menu, Next keeps the previous city page hidden in the document
  (so "back" is instant). The city headings had fixed ids, so two elements had the same id, and a screen reader
  could read the old city's name. The ids now come from `useId()` and are unique.
- **Dev-only console error:** in `next dev` an error sometimes appears:
  `Failed to execute 'measure' on 'Performance': '​CityPageContent [Prerender]' cannot have a negative time stamp.`
  It comes from React's timing tools in dev mode, not from our code. It does not happen in the production build
  (0 errors over the full check). Ignore it.
- **Missing city returns status 200, not 404.** The page streams (Suspense), so the status is sent before we know the
  city is missing. The user still sees the "not found" page. Search engines read the `noindex` that Next adds. This
  is how Next 16 works with streaming; fine for a local project.
- **The sheet closes in 0.3s.** Focus goes back to the leaf after the animation, not at once.

## How the browser check was run

The production build was started on a free port (`npx next start -p 3100`), so the dev servers on 3000 and 4000
keep running. The API only allows the origin `http://localhost:3000`, so the test browser added the CORS header for
:3100 to the API's answers. The API itself was not changed.
