# Home page

How the home page works: its parts, its layout on each screen, its CSS, its animations, and the names used in the code.

Code: [`frontend/src/features/home/`](../frontend/src/features/home/) · Page: [`frontend/src/app/page.tsx`](../frontend/src/app/page.tsx)
Design reference: [desktop](design/home-desktop.png) · [tablet](design/home-tablet.png) · [mobile](design/home-mobile-chapters.png)

---

## 1. The idea in one paragraph

The home page tells one story in **5 chapters**. Each chapter fills the screen. **Every scroll moves one whole chapter**, on desktop, tablet, and mobile. There are no "next" buttons. When a chapter arrives, its parts **rise in** one after another, and a **vine** grows down into it. At the end the vine reaches the ground, a **tree blooms**, and **roots** spread above the footer.

---

## 2. The chapters

| # | Name (`data-chapter`) | Component | What it shows |
|---|---|---|---|
| 1 | `hero` | `hero.tsx` | The photo collage, title, question, the "اسحب، والحكاية بتكمل" hint |
| 2 | `intro` | `intro-chapter.tsx` | "أهل المدينة أدرى بشعابها.", a small light line under it («ورقة صغيرة منك، بتكبّر شجرة مدينتك.», IBM Plex weight 300), 3 short paragraphs, and the 3 leaf kinds with their drawings (leaf, bud, flower). **The vine starts here.** |
| 3 | `plant` | `plant-chapter.tsx` | **Dot map of Syria** and the **leaf form** (tablet and desktop: beside the map; phone: a small paper leaf «ازرع ورقتك» with a button «اكتب ورقتك» opens it in a bottom sheet, and tapping a city opens it set to that city). The map and the form's «مدينتك» field pick the same city |
| 4 | `featured` | `featured-chapter.tsx` | «من كل مدينة ورقة.» + a lead line, then 3 example leaves (from the API) as **paper leaves** (the plant form's look: leaf corners, veins, the kind's colour). Each shows the kind, the words, the name if any, the «أنا كمان» count, and a pill «شجرة <city>» |
| 5 | `finale` | `finale-chapter.tsx` | Dark ending: title, text, button, the tree, the roots |

While the cities load, a skeleton chapter (`data-chapter="loading"`) takes the place of chapters 3 and 4, so nothing jumps.

---

## 3. Files

```
features/home/
├── components/
│   ├── home-story.tsx       The wrapper: runs the chapters, draws the vine, shares the story state
│   ├── chapter.tsx          <ChapterColumns>, <ChapterHeading>, rise() (+ re-exports <Chapter>)
│   ├── chapter-section.tsx  <Chapter> (client: reads the story state to set data-in)
│   ├── hero.tsx             Chapter 1
│   ├── hero-collage.tsx     Chapter 1 on desktop: the photo collage
│   ├── intro-chapter.tsx    Chapter 2
│   ├── plant-chapter.tsx    Chapter 3
│   ├── city-map.tsx         The dot map inside chapter 3 (every size)
│   ├── featured-chapter.tsx Chapter 4 (server component: fetches the examples)
│   ├── finale-chapter.tsx   Chapter 5
│   ├── bloom-tree.tsx       The tree drawing and its bloom timeline
│   └── story-vine.tsx       Measures the page and draws the vine (SVG)
├── vine.ts                  The vine's shape: pure functions, positions in → paths out
├── syria-map.ts             The dot map's geometry: projection, the dots, city points (pure)
├── use-chapters.ts          Which chapter is on screen + one wheel gesture = one chapter
├── story-context.tsx        Shared state: planted city, finale reached
├── story.css                Snapping, rise-in, vine reveal
├── data.ts                  getFeaturedLeaves() (cached)
└── images/                  Hero photos (temporary)

Used from other features:
features/cities/places.ts             Where each city is (lon/lat), and which names sit on the right
features/cities/syria-outline.ts      The outline of Syria + the Golan (Natural Earth, public domain)
features/leaves/components/kind-icon.tsx  The leaf / bud / flower drawings (also for the city tree later)
```

How they fit together:

```
page.tsx
└── <HomeStory>                         data-story, holds the state
    ├── <Hero/>                         data-chapter="hero"
    ├── <IntroChapter/>                 data-chapter="intro"
    ├── <Suspense> <PlantChapter/>      data-chapter="plant"
    │              <FeaturedChapter/>   data-chapter="featured"
    ├── <FinaleChapter/>                data-chapter="finale"
    └── <StoryVine/>                    one SVG over everything (decorative)
```

---

## 4. Layout on each screen

The breakpoint is Tailwind's `md` (**768px**). The same value is used for the vine (`WIDE_QUERY` in `story-vine.tsx`).

| | Phone (< 768px) | Tablet and desktop (≥ 768px) |
|---|---|---|
| Columns | One column | Two columns with a wide middle gap: `md:gap-x-24`, `lg:gap-x-40` |
| Vine | Down the **side gutter** (the end side: left in Arabic) | Down the **middle**, between the two columns |
| Room for the vine | `pe-14` (56px end padding) on every chapter | The middle gap |
| Hero | The photo collage on top, text under it, hint at the bottom | **Tablet (md):** text on the start side, the photo collage on the end side, in the wider column (`1fr 1.2fr`), up to 760px / 80% of the screen height. **Desktop (lg):** the **photo collage** on the start side (`1.4fr 1fr`), the text beside it. No vine here, so the gap is narrow |
| Plant | Title → dot map → a small paper leaf (the form's look: sprout, «ازرع ورقتك» or «ازرع ورقة بـحمص», a short line, the button «اكتب ورقتك»). The form opens in a bottom sheet, from the button or from a tap on the map (nearest city), so the chapter fits one screen | The **form** alone on the start side (the vine's bud reaches it); the **title over the dot map** on the end side. On desktop (`lg`) the map grows out toward the page edge (`-me-24`, `xl:-me-32`), its width capped by the screen height, and the form gets tighter (kind tiles in one row, 3-line text box, «اسمك» and the send button in one row). So the whole chapter **fits one screen** (checked at 1440×720 up to 1920×1080) and the wheel moves a full chapter |
| Featured | Title → cards | Title, then 3 cards in a row under it |
| Finale text | Start-aligned | Centered, with the vine wrapping around it |

Page width: `max-w-6xl` (1152px), with `px-8` on tablet and desktop.

`<ChapterColumns>` in `chapter.tsx` holds these rules in one place. Use it for any new chapter.

### The hero collage (every size)

`hero-collage.tsx`. 5 pinned tiles, like photos and notes on a board. Each tile has **two places**: `small` (phones and
tablets: a narrow, tall box) and `large` (desktop, `lg`). They go in as CSS variables, and the `PLACE` classes pick
one set by screen width.

| Tile | Phone / tablet (start / top / width, % of the box) | Desktop | Tilt |
|---|---|---|---|
| Big photo: **قوس النصر · اللاذقية** (`latakia-arch.jpg`) | 2 / 5 / 58, 54% high | 0 / 12 / 46, 64% high | 2° |
| Small photo: the lantern, «تفصيل من الحارة» (`detail.jpg`) | 57 / 0 / 40, 33% high | 45 / 2 / 31, 38% high | −3° |
| Middle photo: «الطريق للأموي» (`wide.jpg`) | 47 / 36 / 50, 33% high | 41 / 50 / 37, 32% high | −1.5° |
| Wish note (leaf «بتمنّى») | 4 / 64 / 45 | 78 / 20 / 22 | 4–5° |
| Flower note («عم يتحسّن») | 51 / 74 / 45 | 6 / 70 / 27 | −4° |

- **Box:** phone `min(470px, 58svh)` high with 24px side margins (`w-auto`, so the margins do not push it off screen);
  tablet `min(760px, 80svh)`; desktop `min(700px, 78svh)`. `start` is the reading side (right in Arabic).
- **Photo tiles:** a paper mat (card, border, soft green shadow) with a small name label at the top start. Smaller
  padding, corners and labels on phones.
- **Photo rights:** only photos we may use. The arch is "Latakia Tetraporticus 4036" by Dosseman (CC BY-SA 4.0,
  Wikimedia Commons), resized and cropped. The site shows no credit for it (removed on 2026-12-10 at the owner's
  request). The license asks for the author's name, the license and a note of the changes.
- **Before (until 2026-12-09):** phones and tablets had a single photo frame with a slideshow. It was replaced by the
  collage, so every size tells the same story.
- **Notes:** small paper leaves with the kind drawing (`KindIcon`), the kind name in its colour, a short line in Naskh, and the city. They show what people plant on a city tree. They are **examples**, written in `Home.hero.notes.<wish|better>.{text, city}`, not real leaves.
- **Motion:** each tile drops in once on load (fade + small zoom + move up, 1s), one after another (`ORDER`, 180ms apart, from 300ms). Under the mouse a tile straightens, grows 3% and comes to the front. Reduced motion: no drop-in.

### The city map (chapter 3, tablet and desktop)

A **dot map of Syria**: the country drawn with ~2,300 small dots, and the cities as darker dots with their names.

- **Shape:** `features/cities/syria-outline.ts`, from Natural Earth 1:50m (public domain).
  - Natural Earth leaves the **Golan** out of Syria by default. We add it back and draw it as part of Syria (the UN position).
  - Hatay/Iskenderun is not included, as on most maps.
  - **Ask the project owner before changing either.**
- **Geometry:** `syria-map.ts` (pure, computed once):
  - `project(lon, lat)`: longitude/latitude → map position. Longitude is scaled by cos(34.8°), so the shape isn't stretched.
  - `DOTS`: a honeycomb grid (`DOT_STEP = 8.5`, `DOT_R = 2.4`), keeping only the dots inside the outline.
  - `CITY_POINTS`: each city from `features/cities/places.ts`.
- **Colors:**
  - Country dots: `color-mix(primary 32%, background)`. They're dark enough to see, but quieter than the cities.
  - The wave: `color-mix(leaf 75%, primary)`.
  - Cities: `primary`.
- **Picking a city:**
  - Each city is a real `<button>` (32px hit area, `aria-pressed`).
  - Clicking one turns the dots within `WAVE_RADIUS = 90` green, nearest first (the **wave**).
  - The city's dot gets bigger with a soft ring, and its name turns bold. The form gets the city's name.
- **Tap anywhere (phones):** on a phone, cities like Hama, Homs and Idlib are ~16px apart, too close for a button each. So on phones the buttons let taps through (`max-md:pointer-events-none`), and a tap anywhere on the map picks the **nearest city** within `TAP_RADIUS = 70` map units (~40px). See `nearestCity()` in `syria-map.ts`. On desktop a click that misses every button does the same. Keyboard users still have the buttons.
- **Labels:** every city's name shows on every size (11px on phones, 13px from `sm`, 15px from `md`). To the left of the dot, or to the right for the cities in `LABEL_ON_RIGHT`. `pl-10` (phone) and `pl-16` (tablet) leave room for the coastal names.
- **New city:** add it to `CITY_PLACES`. A city missing from there still shows, as a chip under the map.
- **Wide screens:** from `xl` (1280px) the chapters are up to 1280px wide (`ChapterColumns`, `xl:max-w-7xl`) instead of 1152px. The vine stays in the middle.
- **The form and the map share one city.** `PlantChapter` keeps it; the map sets it with a tap, the form's «مدينتك» field (a native `<select>`, so phones get their own picker) sets it too, and each one shows the other's choice. The form has no `key`, so picking another city keeps what was already written.
- **The form before a city:** the title is «ازرع ورقتك» and the send button is **on**. Sending without a city marks the «مدينتك» field red, says «اختار مدينتك أوّل…» under it, and moves focus there. Text shorter than 10 letters does the same for the text box. Nothing is sent until both are right.
- **The leaf look** (`plant-leaf-form.tsx`): the card has leaf corners (`rounded-[3.5rem_1rem]`: two round, two tight, on a diagonal), faint veins drawn behind the fields (`LeafVeins`), and it takes the colour of the chosen kind: soft green «بتمنّى», warm sand «ناقصها», light cream «عم يتحسّن». The kind is picked with 3 tiles (the same leaf / bud / flower drawings as the tree). After planting: «انزرعت ورقتك 🌱» with «ازرع ورقة تانية» and «شوف شجرة {city}».
- **Reading a city's leaves:** through the city tree pills in the featured chapter, and the city page (`/<slug>`).

---

## 5. Scrolling: one chapter per scroll

Two pieces work together.

**1. CSS scroll snap** (`story.css`). Handles the keyboard, touch swipes, and the scrollbar.

| Rule | Why |
|---|---|
| `html:has([data-story]) { scroll-snap-type: y mandatory }` | Snap only on the home page (the only page with `data-story`) |
| `[data-chapter] { scroll-snap-align: start; scroll-snap-stop: always }` | Each chapter is a stop. A fast swipe can't skip one |
| `[data-chapter="hero"] { scroll-margin-top: 4rem }` | The hero snaps with the site header above it (4rem = `h-16`) |
| `[data-site-footer] { scroll-snap-align: end }` (home only) | The bottom of the page is the last stop, so the footer can be reached |

**2. The wheel script** (`use-chapters.ts`). The browser alone snaps a small wheel notch back to the same chapter, and a trackpad swipe can skip several chapters. So the script turns **one wheel gesture into one step**:

- It calls `preventDefault()` on the wheel event and scrolls to the next or previous chapter (`scrollIntoView`, smooth).
- It locks for `STEP_LOCK_MS = 900` ms. While trackpad events keep coming, the lock is extended by `GESTURE_GAP_MS = 180` ms each time. This stops trackpad momentum from moving two chapters.
- **Tall chapters** (taller than the screen, like the plant chapter on a phone once the form is open) **scroll normally** until their edge shows. Then the next wheel step moves on.
- The script does **not** handle: Ctrl+wheel (zoom), sideways scrolling, scrolling inside a `textarea`, scrolling up from the first chapter, or scrolling down from the last chapter (toward the footer).

**Which chapter is "active"?** The last chapter whose top has passed **50% of the screen height** (`ACTIVE_LINE = 0.5`).

---

## 6. Animations

All timings in one table:

| Name | What moves | Where | Duration | Delay | Easing |
|---|---|---|---|---|---|
| **Snap scroll** | The page moves one chapter | browser + `use-chapters.ts` | browser smooth scroll (~0.5–0.8s) | – | browser |
| **Rise-in** | Parts of a chapter: fade in + move up 28px | `story.css`, `[data-rise]` | opacity 0.7s, move 0.9s | `--rise × 120ms + 150ms` | `ease` / `cubic-bezier(.2,.7,.2,1)` |
| **Vine reveal** | The vine grows down to the active chapter | `story.css`, `.story-vine-reveal` | 1.4s | – | `cubic-bezier(.3,.6,.2,1)` |
| **Hero entrance** | Hero text fades and slides up once, on load | `hero.tsx` (tw-animate-css) | 1.4s | 1s | ease |
| **Hero collage** (desktop) | The 5 tiles drop in one after another; a tile straightens under the mouse | `hero-collage.tsx` | 1s; hover 0.5s | 300ms + 180ms per tile | ease-out |
| **Scroll hint** | The small arrow bounces | `hero.tsx` (`animate-bounce`) | 1s, forever | – | Tailwind bounce |
| **Tree: trunk** | Draws itself upward | `bloom-tree.tsx` | 1s | 1.2s | ease-out |
| **Tree: branches** | Draw themselves | `bloom-tree.tsx` | 0.8s | 2s | ease-out |
| **Tree: crown** | 13 leaves pop in, one by one | `bloom-tree.tsx` | 0.7s each | 2.3s + 0.09s × leaf | springy `cubic-bezier(.2,.9,.3,1.35)` |
| **Tree: flower** | Opens with a small turn | `bloom-tree.tsx` | 1.3s | 3.1s | springy `cubic-bezier(.2,.9,.3,1.2)` |
| **"Your leaf" note** | Fades in under the tree (only after planting) | `finale-chapter.tsx` | 1s | 4.1s | ease |
| **Map sweep** | The map's dots appear from east to west when the chapter arrives | `story.css`, `.map-dot` | 0.6s each | 0.2s + up to 0.6s (`--sweep`) | ease |
| **Map wave** | Picking a city turns the dots around it green, nearest first | `story.css`, `.map-dot[data-lit]` | 0.4s each | 6ms per unit of distance (`--wave`) | ease |
| **Leaf colour** | The form card's colour changes with the chosen kind | `plant-leaf-form.tsx` | 0.5s | – | ease |

The tree delays all live in `BLOOM_TIMING` (`bloom-tree.tsx`). They start when the finale arrives (`finaleReached`). The vine needs ~1.4s to reach the ground first, so the trunk waits 1.2s.

### How rise-in works

- Mark a part with `{...rise(n)}` (from `chapter.tsx`). It adds `data-rise` and `--rise: n`.
- `n` is the order: 0 comes first, then 1, 2… (120ms apart).
- CSS hides a part only when **both** are true: the story is ready (`[data-story][data-ready]`) and its chapter has not arrived (`[data-chapter]:not([data-in])`).
- `use-chapters.ts` works out which chapters have arrived (the active one and every one before it). `<Chapter>` reads that from the story state and **React** sets `data-in`. Once in, a chapter stays in.
- `data-ready` is set by React once the script runs, so **without JavaScript nothing is hidden**.
- `<Chapter>` adds `data-in` only after it has hydrated (`useHydrated()` in `lib/use-hydrated.ts`), because a chapter that streams in late may already count as arrived.
- The script never changes the DOM itself. That keeps React's hydration clean: the plant and featured chapters stream in later, and React would complain about attributes it did not set.
- The hero does not use rise-in. It is on screen at load, so it has its own CSS entrance.

Orders used now:

| Chapter | Order |
|---|---|
| intro | title `0`, paragraphs `2`, the 3 kinds `3`, `4`, `5` |
| plant | title `0`, map `1`, form card `2` |
| featured | title `0`, cards `1`, `2`, `3` |
| finale | text block `0` (then the tree blooms on its own timeline) |

---

## 7. The vine

One SVG (`story-vine.tsx`) covers the whole story. It is decorative (`aria-hidden`), sits on top (`z-10`), and never blocks clicks (`pointer-events-none`).

### Anchors: where the vine goes

The vine reads the real position of these elements. **To move the vine, move the element.** The vine follows on the next resize.

| `data-vine` | Element | The vine… |
|---|---|---|
| `intro` | Intro title | starts 40px above it (24px on phones) with two small leaves, and sends a leaf to it |
| `form` | Plant form card | sends a branch with a bud to it |
| `card` (×3) | Featured leaf cards | forks above them: one branch to the top of each card (phone: a small leaf next to each) |
| `ending` | Dark part of the finale | changes from dark green to light green just before it |
| `ending-text` | Finale text block | wraps around it with two arches (tablet and desktop) |
| `ground` | Space under the text | ends at its bottom middle. The tree stands there |
| `roots` | Dark soil strip | spreads 8 roots across the full width |

### Shape

`vine.ts` holds the shape as **pure functions**: positions in, paths out. No DOM and no React, so it's easy to read and change.

- `buildVine(input)` → `wideVine()` (tablet and desktop) or `narrowVine()` (phone).
- Phone gutter: `GUTTER = 27` px from the end edge. It matches `pe-14`.
- Tones:

| Tone | Color | Used for |
|---|---|---|
| `ink` | `var(--primary)` #124b31 | the stem on the cream page |
| `light` | `var(--leaf)` #9dc27a | the stem on the dark ending, light leaves |
| `root` | #3e7a57 | roots |

- Leaf shape: `LEAF` path, 21px. Bud: `BUD` path, cream (#e6d9a8) with a green outline.

### Growing

- A `<clipPath>` rectangle (`.story-vine-reveal`) hides the vine below a "tip".
- Tip = bottom of the active chapter − 40px (`TIP_GAP`). In the last chapter, or with reduced motion: the whole vine.
- When the tip changes, CSS animates the rectangle's height over **1.4s**. That is the "growing" you see.

### When it redraws

On any size change of the story (`ResizeObserver`): fonts load, the cards arrive, the form changes height (an error line, the success message), the window resizes.

---

## 8. Shared state (`story-context.tsx`)

| Field | Set by | Used by |
|---|---|---|
| `plantedCity` | `PlantChapter` after a leaf is saved | `FinaleChapter`: one crown leaf turns cream, and a note "الورقة الفاتحة إلك، من …" appears |
| `finaleReached` | `HomeStory` (active chapter = last) | `BloomTree`: starts the bloom |

---

## 9. Accessibility and "reduce motion"

- With **reduce motion** turned on in the OS:
  - no snapping (normal scroll)
  - no wheel script
  - no rise-in (everything shows at once)
  - the whole vine is drawn at once
  - the tree is already bloomed
  - the hero photos stop changing
- Keyboard: arrows, Page Up/Down, and Space move chapter by chapter (CSS snap). Tab moves focus normally, and the page follows it.
- Without JavaScript, all content is visible (see rise-in).
- Every chapter is a `<section>` with `aria-labelledby` pointing to its title.
- The vine, the dome, and the tree are `aria-hidden`.

---

## 10. Names: quick reference

| Name | Kind | Meaning |
|---|---|---|
| `data-story` | attribute | The story wrapper. Turns on snapping for the page |
| `data-ready` | attribute (set by React) | The script runs, so rise-in may hide parts |
| `data-chapter="…"` | attribute | A chapter and its name |
| `data-in` | attribute (set by React, from `reached`) | This chapter has arrived |
| `data-rise` + `--rise` | attribute + CSS variable | A part that rises in, and its order |
| `data-vine="…"` | attribute | An anchor the vine follows |
| `data-site-footer` | attribute | The footer (the last snap stop on the home page) |
| `.story-vine-reveal` | class | The clip rectangle that grows the vine |
| `.map-dot`, `data-lit`, `--wave`, `--sweep` | class, attribute, CSS variables | A dot of the map, lit by the wave, and its two delays |
| `PLANT_CHAPTER_ID` | constant (`"plant"`) | The plant chapter's id. The finale button links to `#plant` |
| `ACTIVE_LINE`, `STEP_LOCK_MS`, `GESTURE_GAP_MS` | constants | `use-chapters.ts` |
| `WIDE_QUERY`, `TIP_GAP` | constants | `story-vine.tsx` |
| `GUTTER` | constant | `vine.ts` |
| `BLOOM_TIMING`, `PLANTED_LEAF` | constants | `bloom-tree.tsx` |

---

## 11. How to…

**Add a chapter**
1. Make a component that returns `<Chapter name="my-name" aria-labelledby="…">`, with `<ChapterColumns>` inside.
2. Add `{...rise(n)}` to the parts that should rise in.
3. Put it in `page.tsx` in the right order. Nothing else is needed: snapping, rise-in, and the active chapter all find it by `data-chapter`.

**Make the animations faster or slower**
- Rise-in: `story.css` (0.7s / 0.9s, 120ms step).
- Vine: `.story-vine-reveal` in `story.css` (1.4s). If you change it, move `BLOOM_TIMING.trunk` too, so the tree starts after the vine arrives.
- Tree: `BLOOM_TIMING` in `bloom-tree.tsx`.

**Change how the wheel feels:** `STEP_LOCK_MS` and `GESTURE_GAP_MS` in `use-chapters.ts`.

**Make the vine visit a new element:** add `data-vine="name"` to it, read it in `measure()` (`story-vine.tsx`), add it to `VineInput`, and draw it in `vine.ts`.

---

## 12. Checks before a change is done

- [ ] Desktop (1440×900): each wheel scroll moves one chapter, up and down. The last one reaches the footer.
- [ ] Tablet (820×1180): the same, with the vine in the middle.
- [ ] Phone (390×844): one swipe moves one chapter. After picking a city, the plant chapter scrolls normally inside.
- [ ] The vine doesn't cross any text, and it ends under the tree.
- [ ] Reduce motion: no snapping, everything visible, the vine drawn at once.
- [ ] `npm run lint`, `npx tsc --noEmit`, and `npx next build` (in `frontend`) pass. The build needs the API running.

---

## Snapping only while home is on screen

Next keeps a page you left in the document (hidden), so "back" is instant. The snapping rule is therefore `html:has([data-story]:not([style*="display: none"]))`: React hides the page with an inline `display: none` on `[data-story]`, and the `:not()` turns the snapping off on every other page. Details: [about.md](about.md#bug-fixed-while-building-it-home-page-snapping-followed-you).
