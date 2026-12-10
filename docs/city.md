# The City page (`/<city>`)

Each city has its own tree. Every published leaf hangs on it as its drawing, and opens when tapped.
Example: `/latakia` (7 example leaves of all 3 kinds), `/damascus` (empty tree).

Screenshots of what is built: [desktop](design/city-built-desktop.png), [mobile](design/city-built-mobile.png), [leaf sheet](design/city-leaf-sheet-mobile.png). The first design mockups: [city-mobile.png](design/city-mobile.png), [city-leaf-open-mobile.png](design/city-leaf-open-mobile.png).

## What is on the page, top to bottom

| # | Part | File | What it does |
|---|---|---|---|
| 1 | Top bar | `city-top-bar.tsx` | Back home (arrow) · the city name as a menu to jump to another city · «شارك» |
| 2 | Title | `city-view.tsx` | «شجرة المدينة», «شو بيتمنّى أهل <city>؟», and «اكبس على أي ورقة لتقراها.» once there are leaves |
| 3 | The tree | `city-tree.tsx` | Trunk, branches and a soft crown. Each leaf is a button with its drawing |
| 4 | Legend + filter | `city-view.tsx` | One chip per kind: drawing, name, count. Tapping one filters **both** the tree and the cards |
| 5 | «ازرع ورقتك» | `city-view.tsx` | Opens the plant form in a sheet, set to this city (the visitor can pick another one in it) |
| 6 | «كل الأوراق» | `city-view.tsx` | Every leaf as a card (`LeafCard`), with the count. 1 column on phones, 2 on tablet, 3 on desktop |

## Files

```
frontend/src/
├── app/[city]/page.tsx              Server: loads the city and the city list, names in the page language
├── components/ui/sheet.tsx          Shared sheet (Base UI Dialog): bottom sheet on phones, centered card from md
└── features/city/
    ├── tree-layout.ts               Where each leaf sits on the crown (pure math, no React)
    ├── city.css                     The sway animation
    └── components/
        ├── city-view.tsx            The page (client): state for filter, open leaf, plant sheet
        ├── city-tree.tsx            The tree drawing and the leaf buttons
        ├── city-top-bar.tsx         Back, city menu (Base UI Menu), share
        └── leaf-sheet.tsx           One leaf in a sheet, with «أنا كمان»
```

## The tree

- **Grid:** drawn on 600 × 520 (`TREE`). The box keeps that ratio and scales; leaves are placed in **%**, so they move with it.
- **Where leaves go:** a sunflower spiral inside the crown oval (`treeSpot(i, n)`). Each leaf gets its own spot, none overlap, and the order is the API's order (newest first), so a leaf keeps its place between visits. With few leaves (under 14) they stay near the middle instead of spreading to the edge.
- **Up to 48 leaves** on the tree (`MAX_TREE_LEAVES`). More than that: the list says «عالشجرة أحدث 48», and all leaves are still in the cards.
- **Which drawing:** wish → leaf, need → bud, better → flower. A **need that got solved** (`resolved`) opens into a flower (`drawnKind`).
- **Size:** a leaf grows 3% per «أنا كمان», up to +30% (`leafScale`).
- **Filter:** leaves of other kinds fade to 25% and shrink a little. They can still be tapped.
- **Open leaf:** gets a white circle and a green ring while its sheet is open.
- **Empty city:** the bare tree with a small card «لسّا الشجرة فاضية. كون أول واحد بيزرع فيها ورقة.»
- **Loading:** the crown pulses softly.
- **Tap size:** 48px on phones, 56px on tablet, 64px on desktop (the drawing is 78% of that).
- **Size on screen:** `min(100%, 46rem, (100svh − 23rem) × 1.15)`, so on desktop the title, tree, chips and button fit in the first screen.

## The sheets

`components/ui/sheet.tsx`, used twice:

| Sheet | Opens from | Shows |
|---|---|---|
| Leaf | A leaf on the tree | Big drawing, kind, «انحلّت» / «مثال» badges, the text in Naskh, name · city, «أنا كمان», and a line explaining «أنا كمان» |
| Plant | «ازرع ورقتك» | `PlantLeafForm` with `variant="plain"` (no leaf card inside the sheet) |

- **Phone:** slides up from the bottom, rounded top, a grab bar, up to 88% of the screen, scrolls inside.
- **Tablet / desktop:** a centered card, 34rem wide, fades and rises in.
- Focus stays inside, **Escape** or a tap on the dark backdrop closes it, and focus goes back to the leaf.
- The leaf sheet keeps showing its leaf while it slides away (`lastLeafId`), so it never goes blank.

## «أنا كمان»: one state for the whole page

`MeTooButton` is now **controlled**: it gets `on` and `count` from its owner and calls `onChange`. The leaves live in
`useCityLeaves`, which has `updateLeaf(id, patch)`. So pressing «أنا كمان» in the sheet updates the card, and the
leaf's size on the tree, at once. If the server says no, the old value comes back and a toast shows.

## Top bar

- **Back:** an arrow to `/`, read aloud as «رجوع للرئيسية».
- **City menu:** the city name with a pin and a chevron (read aloud «غيّر المدينة، هلّق <city>»). Opens a list of all cities; the current one is bold with a check. Each item is a real link (`Menu.LinkItem`).
- **Share:** uses the phone's share window when there is one. Otherwise it copies the link and says «نسخنا الرابط».

## Sharing one leaf

Full details, decisions and checks: [share-leaf.md](share-leaf.md).

Every leaf has its own link: `/<city>?leaf=<id>` (`features/leaves/leaf-link.ts`). Opening it opens that leaf's sheet
once the leaves load. Closing the sheet removes `?leaf=` from the address, so it does not open again.

`ShareLeaf` (`features/leaves/components/share-leaf.tsx`) shows two buttons: in the leaf sheet, and on the
"planted" card right after planting:

- **«صورة للستوري»**: a 1080 × 1920 image of the leaf (`features/leaves/story-image.ts`). On phones it opens the share
  window with the image, so it can go straight to Instagram Stories. Where files can't be shared, it downloads.
- **«شارك الرابط»**: the share window with the leaf's link. Where there is none (most desktops), it copies the link.

**Why the Story image is drawn in the browser (canvas) and not on the server (`next/og`):** we tested `next/og`
with Arabic. It joins the letters, but it puts the words in left-to-right order, measures each word too wide
(big gaps), and reverses a word that starts with «(». The browser gets all of this right. The colours in
`story-image.ts` copy the tokens in `globals.css`, and the fonts are the site's own (read from `--font-naskh` and `--font-sans`).

**The link preview** (WhatsApp, Telegram): `generateMetadata` in `app/[city]/page.tsx` reads `?leaf=`, asks the API
for the leaf (`GET /leaves/:id`, published leaves only), and uses the leaf's words as the description, with
one fixed image per kind (`public/og-leaf-{wish,need,better}.png`, see [identity.md](identity.md)). A wrong or
hidden leaf id falls back to the city's own preview.

## Motion

| What | Where | Duration | Delay |
|---|---|---|---|
| Leaves pop in (fade + grow) | `city-tree.tsx` | 0.7s | 200ms + 45ms per leaf |
| Leaves sway ±6° | `city.css` | 3.4s, back and forth, forever | each leaf at its own point |
| Sheet in / out | `sheet.tsx` | 0.3s | – |
| Menu in / out | `city-top-bar.tsx` | 0.2s | – |

With **reduced motion**: no pop-in, no sway, sheets appear without sliding.

## Text

All in `messages/ar/city.json` under `City` (new: `barLabel`, `changeCityOf`, `share*`, `tapHint`, `emptyTree`,
`treeLabel`, `leafButton`, `leafSheetTitle`, `meTooHint`, `allLeaves`, `treeCap`).
Sharing a leaf: `ShareLeaf` in `messages/ar/share-leaf.json`, and `Metadata.leafTitle` / `leafImageAlt` in `shared.json`.

## Unique ids

The headings use `useId()`, not fixed ids. Next keeps the last city page hidden in the document after moving to
another city, so a fixed id like `city-heading` would appear twice.

## Checked

See [CHECKS.md](CHECKS.md): 54 of 54 checks pass on desktop, tablet and mobile (production build), with no console errors.
