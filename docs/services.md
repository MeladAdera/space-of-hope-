# Free services page (`/services`): «خدمات مجانية»

The page is **not open yet**. Until it is, `/services` is a "coming soon" page that is worth looking at, not just the word «قريباً».

Built: [desktop](design/services-built-desktop.png), [mobile](design/services-built-mobile.png).

---

## What the page shows

| Part | What it is |
|---|---|
| The 3D object | A paper planter that turns slowly. A sprout grows out of its soil. Four services are written on its sides, and four more circle around it on a ring. Under it: «البذرة انزرعت… وعم تكبر.» |
| Words | A «قريباً» badge with a soft pulsing dot, the eyebrow, the title «خدمات مجانية», and one paragraph about the idea |
| «شو رح تلاقي فيها» | The 8 planned services as cards (icon, name, one line). Dashed borders say "not ready yet" |
| «كيف رح تشتغل» | 3 steps: someone offers a service → we check it → it reaches who needs it |
| Meanwhile | A green card: «لهلّق، الشجرة ناطرتك.» and a «ازرع ورقتك» button to the plant chapter on the home page (`/#plant`) |

**Layout:**

| Size | Layout |
|---|---|
| Phone | The object first (the "wow"), then the words, then 1 column of cards |
| Tablet | The same order, with 2 columns of cards |
| Desktop | Words on the start side (right) and the object on the end side (left), then 4 columns of cards and 3 steps in a row |

**Header and footer:** both have a «خدمات مجانية» link. In the header the link has a small green dot, and screen readers hear «(قريباً)».

---

## The 3D object: how it works

It is **CSS 3D only**. There is no library and no JavaScript (it is a server component).

```
.svc-scene        perspective: the "camera"; its size sets everything (300px phone, 360px tablet, 420px desktop)
├─ .svc-shadow    a flat soft shadow on the ground (it breathes)
└─ .svc-stage     tilted a little (--look: -14deg) so we look down at it
   ├─ .svc-cube   the planter: 4 sides (.svc-face) + soil on top (.svc-soil); turns once every 20s
   │  └─ .svc-sprout ×2   two crossed flat drawings of the sprout, so it looks round from every side
   └─ .svc-orbit  the ring, laid almost flat (--tilt: 72deg)
      └─ .svc-spin       turns the ring once every 28s
         └─ .svc-sat     one place on the ring (--a = its angle)
            └─ .svc-chip the round icon; it turns back by the same angles, so it always faces us
```

**Sizes come from one number.** `--size` is the scene size. The planter (`--s`), the ring radius (`--r`) and the chip size (`--c`) are parts of it, so the whole object scales together.

**Why the chips always face us:** the chip's parent turns by the ring tilt, the ring spin and its own place. The chip undoes all of these, in the reverse order: `rotateZ(-(a + spin)) rotateX(-(look + tilt))`. Its keyframes undo the spin while the ring turns.

**Depth is real.** Everything is in one 3D space (`transform-style: preserve-3d` down the whole tree), so a chip passing behind the planter is hidden by it. Do **not** add `opacity`, `filter` or `overflow` to `.svc-stage` or anything inside it: those flatten the 3D. The fade-in is on the outer `.svc-scene`, which is safe.

**No sideways scroll:** up close, the perspective makes the front chips bigger. The ring radius is kept at 43% of the scene so the chips stay inside, and the `<figure>` has `overflow-x: clip` as a safety net.

**Reduce motion:** the turning, the ring and the shadow are switched off with `animation: none`, and the object stands still at a nice angle. They are not just made shorter: the global "reduce motion" rule makes animations 0.01ms long, and an endless animation that short would flicker. The sprout still appears, because its grow animation runs only once.

**Screen readers:** the object is decorative (`aria-hidden`). The same 8 services are in the list below it as normal text.

---

## Files

```
frontend/src/
├─ app/services/page.tsx                      the route + page title «خدمات مجانية · مساحة أمل»
└─ features/services/
   ├─ data.ts                                 the 8 services (key + icon), which 4 go on the planter, which 4 on the ring, the 3 steps
   ├─ services.css                            the 3D object (see above)
   └─ components/
      ├─ seed-planter.tsx                     the 3D object + the sprout drawing
      └─ services-coming-soon.tsx             the whole page
```

**Texts:** `Services.*` in `frontend/messages/ar/services.json`, plus `Common.services`, `Common.soon` and `Common.mainNav` in `shared.json`.

**To add or change a service:**
1. Add the key and icon in `data.ts`.
2. Add `Services.items.<key>.name` and `.body` in `messages/ar/services.json`.

The planter has exactly 4 sides, so `CUBE_SERVICES` must stay at 4. The ring can take any number: the chips spread out evenly.

---

## When the real page is ready

Replace `ServicesComingSoon` in `app/services/page.tsx` with the real page. In the header, remove the green dot and the «(قريباً)» text (`components/layout/site-header.tsx`). `SeedPlanter` can stay as the hero of the real page.
