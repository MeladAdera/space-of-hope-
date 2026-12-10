# Sharing one leaf («شارك ورقتك»)

Built on 10 Dec 2026, for the first Instagram reel.

---

## Why

The reel brings people to the site. Before this, a visit ended after planting a leaf: a leaf had no link of its own,
there was no image to share, and nothing asked the planter to share. Now each person who plants a leaf can post it
to their Story or send its link, and their friends come and plant too.

We chose this over the real Free services page («خدمات مجانية»). That page needs volunteers (doctors, teachers,
lawyers), a way to check them, and contact between strangers. On reel day it would be empty. `/services` stays the
"coming soon" page for now.

---

## What the visitor sees

| Where | What |
|---|---|
| The "planted" card, right after planting (home page and city page) | «شارك ورقتك», a short hint, and two buttons: **«صورة للستوري»** and **«شارك الرابط»**. «ازرع ورقة تانية» is now a quiet text button under them. |
| Every leaf's sheet on the city tree | The same two buttons, under the «أنا كمان» hint. |
| A leaf link: `/<city>?leaf=<id>` | The city page opens with that leaf's sheet already open. |
| A leaf link pasted in WhatsApp / Telegram | Title «ورقة من شجرة <city> · مساحة أمل», the leaf's words as the description, and a picture of its kind. |

**«صورة للستوري»** makes a 1080 × 1920 PNG named `masahat-amal-<city>.png`:
logo and «مساحة أمل» at the top, the leaf as a paper card in its kind's colour (drawing, kind, the words,
«name · city»), and at the bottom «وأنت، شو بتتمنّى لمدينتك؟» and a green pill «ازرع ورقتك على <site address>».

- On phones it opens the share window **with the image file**, so the visitor can pick Instagram → Story.
- Where files can't be shared (most desktops), it downloads the image and shows «حفظنا الصورة. نزّلها ستوري 🌿».
- While it is being drawn the button says «عم نجهّز الصورة…».

**«شارك الرابط»** opens the share window with the leaf's link. Where there is none, it copies the link and says so.

The city top bar's «شارك» now always shares the city's own link, even when a leaf is open.

---

## How it works

### API

`GET /api/leaves/:id` returns one **published** leaf with its city (the same shape as `GET /leaves/featured`).

| Request | Answer |
|---|---|
| A published leaf | 200 |
| Unknown, pending or rejected | 404 |
| Not a UUID | 400 |

- `leaves.repository.ts` → `findPublished(id)`, `leaves.service.ts` → `getOne(id)`, `leaves.controller.ts` → `@Get(':id')`.
- The route sits **after** `@Get('featured')`, so the word `featured` is not read as an id.
- No rate limit: it is a cheap read, like the other public GET routes.
- 2 new unit tests (found / not found). All 11 pass.

### The leaf link

- `features/leaves/leaf-link.ts`: `LEAF_PARAM` (`"leaf"`), `leafPath(city, id)`, and `leafPreviewImage(kind)`.
- `city-view.tsx` reads `?leaf=` with `useSearchParams()`. When that id is among the loaded leaves, its sheet is open.
  This is worked out during render (no effect).
- Closing the sheet calls `history.replaceState` to drop `?leaf=`, so the leaf does not open again. The sheet keeps the
  leaf while it slides away.
- An id that is not on this tree (wrong, hidden, or past the 200-leaf limit) is ignored: the page opens normally.

### The link preview (server)

- `app/[city]/page.tsx` → `generateMetadata` reads `searchParams.leaf` and calls `getLeaf(id)` (`features/leaves/data.ts`).
- If the leaf exists **and belongs to this city**, the title is `Metadata.leafTitle`, the description is the
  leaf's words, and the image is `public/og-leaf-<kind>.png` (a solved need uses the flower).
- Otherwise the city's own preview is used. `getLeaf` returns `null` on any error, so an API problem never breaks the page.
- `lib/page-metadata.ts` → `pageMetadata()` now takes an optional `image`.
- Reading `searchParams` in `generateMetadata` is allowed with `cacheComponents` because the city page already waits
  for request data inside its `<Suspense>`. The build shows `/[city]` as Partial Prerender, as before.

### The Story image (browser)

`features/leaves/story-image.ts` → `makeStoryImage(leaf, texts)` draws on a `<canvas>` and returns a PNG `Blob`.

- **Fonts:** the site's own, from the CSS variables `--font-naskh` and `--font-sans` that next/font sets on `<html>`.
  It waits for them with `document.fonts.load()` first.
- **Colours:** copies of the tokens in `globals.css`. The paper tints match `LEAF_SURFACE` in `leaf-look.ts`.
  **If you change those colours, change them here too.**
- **The drawings** copy `KindIcon` and `LeafVeins` (same paths).
- **The text size fits the text:** it tries 76px down to 40px until the words fit in the card. Lines break between
  words; a word wider than the card (a long link) is cut into pieces. The writer's own line breaks are kept.
- The card's height follows the text, and it is centred between the top and the bottom.

### Sharing helpers

`lib/share.ts`:
- `shareLink({ title, text, url })` → `"shared" | "copied" | "failed"`. Used by the leaf and by the city top bar.
- `shareOrDownloadFile(file)` → shares the file when `navigator.canShare({ files })` says yes, else downloads it.
  Closing the share window is not an error.

### Small moves

- `drawnKind()` moved from `features/city/tree-layout.ts` to `features/leaves/leaf-look.ts`, because the leaves
  feature now needs it too (a feature should not import from the city page).
- `LeafSheet` takes `city` (slug + name) in place of `cityName`.

---

## Decision: why not `next/og` for the images

The usual way to make share images in Next.js is `next/og` (Satori) on the server. We tested it with Arabic:

- Letters join correctly, but **the words come out left to right**.
- It measures each Arabic word **too wide**, so there are big gaps between words. We can't fix this from our side.
- A word that starts with «(» comes out **with its letters reversed**.
- Its Arabic fonts have no Latin letters, so it tries to download a fallback from Google at render time.

So it can't be trusted with text people type. Instead:

- **The Story image** is drawn in the visitor's browser, which handles Arabic perfectly.
- **The link previews** are 3 fixed images, made once with Chrome by `docs/design/logo/make-images.cjs`
  (see [identity.md](identity.md#leaf-link-previews)). The leaf's words travel in the description, which apps show as text.

Left out for now: a separate preview image per city (it would need the same fixed-image approach, 14 files).

---

## Files

```
backend/src/modules/leaves/
├─ leaves.controller.ts      GET /leaves/:id
├─ leaves.service.ts         getOne()
├─ leaves.repository.ts      findPublished()
└─ leaves.service.spec.ts    2 new tests

frontend/
├─ messages/ar/share-leaf.json            ShareLeaf.* texts (new)
├─ messages/ar/shared.json                Metadata.leafTitle, Metadata.leafImageAlt
├─ messages/ar/index.ts                   joins share-leaf.json
├─ public/og-leaf-{wish,need,better}.png  link previews (new)
└─ src/
   ├─ app/[city]/page.tsx                 leaf preview in generateMetadata
   ├─ lib/share.ts                        shareLink, shareOrDownloadFile (new)
   ├─ lib/page-metadata.ts                optional image
   └─ features/
      ├─ leaves/
      │  ├─ components/share-leaf.tsx     the two buttons (new)
      │  ├─ components/plant-leaf-form.tsx  share step on the "planted" card
      │  ├─ story-image.ts                the canvas drawing (new)
      │  ├─ leaf-link.ts                  links and preview paths (new)
      │  ├─ data.ts                       getLeaf() for the server (new)
      │  └─ leaf-look.ts                  + drawnKind()
      └─ city/components/
         ├─ city-view.tsx                 opens ?leaf=
         ├─ leaf-sheet.tsx                + ShareLeaf
         ├─ city-top-bar.tsx              uses shareLink
         └─ city-tree.tsx                 drawnKind import

docs/design/logo/make-images.cjs          + the 3 leaf previews
```

---

## Checked (10 Dec 2026)

- API: 11 unit tests pass. `curl`: a published leaf 200, unknown 404, bad id 400, `featured` still 200.
- Frontend: types, lint and production build pass.
- Link preview, fetched as WhatsApp: a leaf link gives the leaf's title, words and kind image. No `?leaf=` and a wrong
  `?leaf=` give the city's own preview.
- Browser, phone size (390 × 844), dev server:
  - the leaf link opens that leaf's sheet;
  - «صورة للستوري» downloads `masahat-amal-latakia.png` and the image reads correctly
    (tested with brackets, a comma, an English word and a number);
  - closing the sheet removes `?leaf=` and it stays closed;
  - planting a leaf shows «شارك ورقتك»; its Story image downloads; «شارك الرابط» copies `/latakia?leaf=<new id>`;
  - no console errors.
  - The test leaf was deleted afterwards.
- `make-images.cjs` rewrote the old icons and share image byte for byte the same, so only the 3 new files were added.

**Not tested here:** sharing the image file to Instagram. Headless Chrome can't share files, so test it on a real
phone (Android Chrome and iPhone Safari) after deploying: plant a leaf → «صورة للستوري» → Instagram → Story.

---

## How to review

1. `npm run dev:backend` and `npm run dev:frontend`.
2. Open a city, plant a leaf, and try both buttons.
3. Tap any leaf on the tree and try both buttons.
4. Open `http://localhost:3000/<city>?leaf=<id>` (copy one from «شارك الرابط»).
5. See the previews: `curl -s -A "WhatsApp/2" "http://localhost:3000/<city>?leaf=<id>" | grep og:`.
6. To remake the preview images: see [identity.md](identity.md#remake-the-images).

## Ideas for later

- A preview image for each city (fixed images, one per city).
- Open the real Free services page once there are volunteers (start with an "offer a service" sign-up form).
