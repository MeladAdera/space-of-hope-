# About page (`/about`): «عن المنصّة»

Built from the old mobile design ([about-mobile.png](design/about-mobile.png)) and widened for tablet and desktop.

Built: [desktop](design/about-built-desktop.png), [mobile](design/about-built-mobile.png).

---

## What the page shows (top to bottom)

| Part | What it is |
|---|---|
| The story | The logo, «عن المنصّة», the title «ليش زرعنا هالشجرة؟», and 3 paragraphs in the serif font. On desktop a photo sits beside it in a paper frame, with the question «شو بتتمنّى لمدينتك؟» pinned on it like a leaf |
| «كيف بتشتغل» | 3 steps: you write, we review, it goes up on your city's tree. The last icon is the same leaf drawing as on the trees |
| «قواعد الشجرة» | A card with the 5 rules |
| «خصوصيتك» | What we save and what we don't. It has `id="privacy"`, so the footer link «الخصوصية» lands here |
| «شو ما منوعد فيه» | The honest promise, as a quiet quote (centered on desktop) |
| The maker | «صمّمها وبرمجها», the name (a link to the personal website), the role, and Instagram and LinkedIn buttons |
| «ازرع ورقتك» | Goes to the plant chapter on the home page (`/#plant`) |

**Layout:**

| Size | Layout |
|---|---|
| Phone | One column, like the old design. Full-width buttons at the end |
| Tablet | Steps in a row of 3. Rules and privacy side by side (privacy in a light green card). The maker and the button side by side |
| Desktop | The same as tablet, plus the photo beside the story |

---

## The maker card

All of it lives in **one file**: `frontend/src/features/about/author.ts`.

```ts
export const AUTHOR = {
  name: "Melad Adera",
  photo: "/melad-laptop.jpg",       // a file in frontend/public (a 400×400 square crop); empty = the logo is shown
  role: "مهندس برمجيات من اللاذقية",
  website: "https://melad-adera.vercel.app/",   // the name links here
  instagram: "https://www.instagram.com/melad.dev",
  linkedin: "https://www.linkedin.com/in/melad-adera",
};
```

- A link left empty (`""`) is not shown.
- The Instagram and LinkedIn buttons show each logo drawn in the site colours: deep green tile, cream lines (`components/brand-icons.tsx`).
- Every outside link opens in a new tab. Screen readers hear «(بيفتح بصفحة جديدة)».
- The name is in Latin letters, so it is marked `dir="ltr"`.

---

## Files

```
frontend/src/
├─ app/about/page.tsx                    the route + page title «عن المنصّة · مساحة أمل»
└─ features/about/
   ├─ author.ts                          the maker card values (above)
   ├─ components/brand-icons.tsx         the Instagram and LinkedIn logos
   └─ components/about-page.tsx          the whole page
```

**Photo:** `frontend/public/melad-laptop.jpg` (400×400). When you change the photo, give the file a **new name**: Next caches images by name, so the same name keeps showing the old one.

**Texts:** `About.*` in `frontend/messages/ar/about.json`. The bold «مساحة أمل» in the last story paragraph uses `<b>` in the text and `t.rich`.

**Unique ids:** the section headings get their ids from `useId()`, like the City page (see [city.md](city.md)). Only `#privacy` is fixed, because the footer links to it.

---

## Bug fixed while building it: home page snapping followed you

**What happened:** after visiting the home page, every other page snapped as you scrolled. The «الخصوصية» link landed 43px too low on phones.

**Why:** Next keeps a page you left in the document, hidden, so that "back" is instant. The home snapping rule was `html:has([data-story])`, which was still true while home was hidden.

**Fix (`features/home/story.css`):** React hides the page with an inline `display: none` on `[data-story]` itself, so the rule is now `html:has([data-story]:not([style*="display: none"]))`. Tested: home snaps, About doesn't, and back on home it snaps again.
