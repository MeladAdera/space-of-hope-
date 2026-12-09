# The header (navbar), the footer and the Not found page

Built: [header on desktop](design/header-desktop.png), [phone menu](design/header-phone-menu.png), [Not found desktop](design/not-found-built-desktop.png), [Not found mobile](design/not-found-built-mobile.png).

---

## Header

Calm on purpose: a few quiet text links and one green button.

| Size | What it shows |
|---|---|
| Tablet and desktop (from 768px) | Logo + «مساحة أمل» · «المدن ˅» (a menu with every city tree) · «خدمات مجانية •» (the dot = coming soon) · «عن المنصّة» · and at the end one green «ازرع ورقتك» button |
| Phone | Logo + name · a small outlined «تعرّف علينا» link (to `/about`; the plant chapter is already on the home page, and the menu keeps its big «ازرع ورقتك») · ☰. The ☰ opens a bottom sheet: الرئيسية, خدمات مجانية (with «قريباً»), عن المنصّة, the city pills, and a big «ازرع ورقتك» |

**Rules:**
- **Current page:** its link gets a thin green line under it (`aria-current="page"`). On a city page, «المدن» is underlined and the city is checked in the menu.
- **Sticky + frosted:** the header sticks to the top. Once you scroll, it gets a light blurred background and a thin line under it (`data-scrolled`, from `lib/use-scrolled.ts`).
- **Not on the home page:** there every chapter fills the screen and snaps, so a sticky header would cover the top of each one. On home it scrolls away like before (`features/home/story.css`).
- **Admin on phones:** the sticky tabs sit just under the header (`top-16`).
- **«ازرع ورقتك»** always goes to the plant chapter on the home page (`/#plant`).
- **The phone sheet** closes when you pick a link. Escape and the backdrop also close it.
- **Without the API** (the cities can't load), the header still works, just without the cities menu.

**Files:**

```
components/layout/
├─ site-header.tsx    server: loads the cities (cached), plus a simple placeholder while it loads
└─ header-bar.tsx     client: the links, the cities menu (Base UI Menu), the phone sheet (Sheet)
lib/use-scrolled.ts   true once the page is scrolled a little
```

**Why the placeholder:** the header reads the page address (`usePathname`) to underline the current link. With Cache Components, Next allows that only inside a `<Suspense>` boundary. The placeholder (logo + «ازرع ورقتك» on desktop, «تعرّف علينا» on phones) must not read the address, or the build fails on the city route.

**Texts:** `Common.nav.*`, plus `Common.services`, `Common.about`, `Common.soon` and `Common.mainNav`.

---

## Footer

Built: [desktop](design/footer-desktop.png), [mobile](design/footer-mobile.png).

Kept simple on purpose: one dark green band, in 3 parts.
- **Desktop and tablet:** the logo + «مساحة أمل» with «منصّة سورية مستقلة» under it (start) · **the maker pill in the middle**: a small rounded pill with a sprout, **melad.dev** and «2026» after a thin divider · the links خدمات مجانية · عن المنصّة · الخصوصية (end).
- **Phone:** the same three, centered and stacked: name, links, then the maker pill.
- The pill opens the Instagram in `features/about/author.ts` in a new tab. It is marked `dir="ltr"`, so it reads «melad.dev | 2026» and not backwards. On hover its border and background light up a little.
- On the home page it's the last snap point, so it can always be reached.

(A bigger 3-column footer was tried on 2026-12-09 and dropped: too busy for this site.)

**File:** `components/layout/site-footer.tsx`. **Texts:** `Common.services`, `Common.about`, `Common.privacy`, `Common.independent`, `Common.footerNav`.

---

## Not found page

| Part | What it is |
|---|---|
| Drawing | A patch of soil with a seed, and the dashed outline of a sprout that "isn't planted yet". The seed breathes and the outline glows softly; with reduced motion it stands still |
| Words | «هالصفحة لسّا ما زرعناها.» and «يمكن الرابط غلط، أو المدينة لسّا مش موجودة.» |
| Actions | A round green «رجوع للرئيسية», then «أو روح لشجرة مدينة:» with a pill for every city, so a wrong city link still leads somewhere |

- **Layout:** one centered column on every size.
- **Without the API,** the city pills are hidden and the rest still shows.

**Files:** `app/not-found.tsx`, `features/not-found/components/unplanted-patch.tsx`, `features/not-found/not-found.css`. **Texts:** `NotFound.*`.
