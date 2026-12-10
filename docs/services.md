# Free services page (`/services`): «خدمات مجانية»

**Open since 11 Dec 2026.** Volunteers offer help, people ask for it, and the admin connects them.
The workflow, rules, API, admin screens and checks are in **[volunteers.md](volunteers.md)**. This page covers the
page's layout and the 3D planter.

Old "coming soon" screenshots: [desktop](design/services-built-desktop.png), [mobile](design/services-built-mobile.png).

---

## What the page shows

| Part | What it is |
|---|---|
| The 3D object | A paper planter that turns slowly. A sprout grows out of its soil. Four services are written on its sides, and four more circle around it on a ring. Under it: «البذرة انزرعت… وعم تكبر.» |
| Words | «انضمّ N متطوّع» (only when N > 0), the eyebrow, the title, and one paragraph about the idea |
| Two big buttons | **«أريد أن أساعد»** (green) and **«أحتاج مساعدة»**. Each opens its form in a sheet (see [volunteers.md](volunteers.md)) |
| «الخدمات» | The 8 services as cards (icon, name, one line) |
| «كيف تعمل» | 3 steps: someone offers a service → we check it → it reaches who needs it |
| «بأمان، وبخصوصية» | We check every volunteer; it is not an emergency service; contacts are never shown on the site |
| Meanwhile | A green card: «والشجرة بانتظارك أيضاً.» and a «ازرع ورقتك» button to the plant chapter on the home page (`/#plant`) |

**Layout:**

| Size | Layout |
|---|---|
| Phone | The object first (the "wow"), then the words, then 1 column of cards |
| Tablet | The same order, with 2 columns of cards |
| Desktop | Words on the start side (right) and the object on the end side (left), then 4 columns of cards and 3 steps in a row |

**Header and footer:** both link to the page. The "soon" dot and label were removed when the page opened.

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
├─ app/services/page.tsx                      the route: loads the cities and the volunteer count, then ServicesPage
└─ features/services/
   ├─ data.ts                                 the 8 services (key + icon), the planter and ring sets, the 3 steps,
   │                                          SERVICE_ICON, SENSITIVE_SERVICES (health, mind, legal)
   ├─ services.css                            the 3D object (see above)
   ├─ api.ts, stats.ts, contact.ts            the form calls, the cached count, the contact check
   └─ components/
      ├─ seed-planter.tsx                     the 3D object + the sprout drawing
      ├─ services-page.tsx                    the whole page
      ├─ service-actions.tsx                  the two big buttons and their sheet
      ├─ volunteer-form.tsx, help-request-form.tsx, form-parts.tsx   the forms
```

**Texts:** `Services.*` in `frontend/messages/ar/services.json`, the forms in `service-forms.json`, plus `Common.services` and `Common.mainNav` in `shared.json`.

**To add or change a service:**
1. Add the key and icon in `data.ts`, and the key in `SERVICE_KINDS` (`lib/api/types.ts`).
2. Add `Services.items.<key>.name` and `.body` in `messages/ar/services.json`.
3. Add the key to the API (`free-services.types.ts`) and to the database enum with a new migration
   (`ALTER TYPE service_kind ADD VALUE '<key>'`).

The planter has exactly 4 sides, so `CUBE_SERVICES` must stay at 4. The ring can take any number: the chips spread out evenly.
