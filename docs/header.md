# The header (navbar), the footer and the Not found page

Built: [header on desktop](design/header-desktop.png), [phone menu](design/header-phone-menu.png), [Not found desktop](design/not-found-built-desktop.png), [Not found mobile](design/not-found-built-mobile.png).

---

## Header

Calm on purpose: a few quiet text links and one green button.

| Size | What it shows |
|---|---|
| Tablet and desktop (from 768px) | Logo + «مساحة أمل» · «المدن ˅» (a menu with every city tree) · «خدمات مجانية •» (the dot = coming soon) · «عن المنصّة» · and at the end one green «ازرع ورقتك» button |
| Phone | Logo + name · a small «ازرع ورقتك» · ☰. The ☰ opens a bottom sheet: الرئيسية, خدمات مجانية (with «قريباً»), عن المنصّة, the city pills, and a big «ازرع ورقتك» |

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

**Why the placeholder:** the header reads the page address (`usePathname`) to underline the current link. With Cache Components, Next allows that only inside a `<Suspense>` boundary. The placeholder (logo + «ازرع ورقتك») must not read the address, or the build fails on the city route.

**Texts:** `Common.nav.*`, plus `Common.services`, `Common.about`, `Common.soon` and `Common.mainNav`.

---

## Footer

Built: [desktop](design/footer-desktop.png), [mobile](design/footer-mobile.png).

| Part | What it shows |
|---|---|
| The brand | Logo + «مساحة أمل», «دع مدينتك تزهر» (serif), one line about the site, and an outline «ازرع ورقتك» button |
| «المنصّة» | الرئيسية · عن المنصّة · الخصوصية (lands on `/about#privacy`) · خدمات مجانية «قريباً» |
| «المدن» | The first 6 cities, in the site's order (the 4 pinned ones first). Hidden if the API can't load |
| Bottom line | «منصّة سورية مستقلة» and the signature: 🌱 «انزرعت بمحبّة من اللاذقية · Melad Adera» (the name links to the website in `features/about/author.ts`) |

- **Desktop and tablet:** 3 columns (brand, platform, cities).
- **Phone:** the brand on top, then the platform and cities columns side by side.
- **Type:** the headings use the serif font, links are 15px at 80% cream, and the tagline is 2xl serif. These are readable on the dark green.
- **On the home page** the footer is still the last snap point, so it can always be reached.

**File:** `components/layout/site-footer.tsx` (server). **Texts:** `Common.footer.*`.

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
