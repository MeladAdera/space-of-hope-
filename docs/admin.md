# Admin page (`/admin`): «لوحة المراجعة»

**Since 2026-12-10 new leaves are published at once** (the owner's decision for launch): they go straight to the «منشورة» tab and the tree, and this page is for removing what breaks the rules afterwards (reject or delete). The «بانتظار المراجعة» tab stays for leaves sent back with «تراجع». To go back to review-first, drop `status, reviewed_at` and `'published', now()` from `create()` in `backend/src/modules/leaves/leaves.repository.ts`.

Before that, every new leaf waited here until someone reviewed it. The page is built so reviewing is fast on a phone, and quick with the keyboard on a desktop.

Built: [desktop](design/admin-built-desktop.png), [mobile](design/admin-built-mobile.png), [login](design/admin-login-built-mobile.png), [delete](design/admin-delete-desktop.png). Old reference: [admin-login-mobile.png](design/admin-login-mobile.png).

**Since 2026-12-11 the page has three sections**, switched at the top: **«الأوراق»** (everything below),
**«المتطوعين»** and **«الطلبات»** (free services: check volunteers and connect help requests to them). Each section
shows its waiting count and has its own status tabs (`components/status-tabs.tsx`). The two new sections are
described in [volunteers.md](volunteers.md#the-workflow).

---

## The parts

| Part | What it does |
|---|---|
| Login | A paper card: logo, title, a password field with a show/hide eye, and a round «دخول» button. A wrong password shows «كلمة السر غلط.» under the field. The token is kept in `sessionStorage`, so it is gone when the tab closes |
| Tabs with counts | «بانتظار المراجعة · منشورة · مرفوضة», each with its number. The waiting count is dark green when there is work to do. The counts update after every action. On phones the tabs stick to the top while you scroll |
| Leaf card | The kind (icon and name in its colour), the city, the time as relative time («قبل ساعتين»), the text in the serif font, the name and the «أنا كمان» count. Big round buttons |
| Buttons | Waiting: «انشرها» + «ارفضها». Published: «ارفضها», and for a need «انحلّت: خلّيها زهرة» / «رجّعها برعم». Rejected: «انشرها». «احذف» is a small red button at the bottom |
| «تراجع» (undo) | After publishing or rejecting, a toast says what happened and offers «تراجع» for a few seconds. It puts the leaf back in the tab it came from |
| Delete | Opens a sheet: «تحذفها نهائياً؟» with «إيه، احذفها» and «لا، خلّيها». Escape or the backdrop keeps the leaf. There is no undo for delete |
| Empty | Waiting tab: «ما في أوراق ناطرة. كل شي مراجَع. تسلم إيدك.» with the logo. Other tabs: «ما في شي هون.» |
| Load error | «ما قدرنا نجيب الأوراق.» with a «جرّب كمان مرّة» button |

**Layout:**

| Size | Layout |
|---|---|
| Phone | One column of cards, tabs sticky at the top |
| Tablet | Cards in 2 columns |
| Desktop | **List + reading pane**: compact rows on the start side (right), and the chosen leaf open big on the other side with its buttons. After an action the pane moves to the next leaf |

**Desktop shortcuts** (shown under the list):
- `↑` `↓` move through the list.
- `P` publishes, and `R` rejects.

They use the key's place (`event.code`), so they work with an Arabic keyboard too. They are off while typing, or while the delete sheet is open.

---

## API used

| Call | What for |
|---|---|
| `GET /api/admin/session` | Checks the password at login |
| `GET /api/admin/leaves?status=…` | The leaves of one tab |
| `GET /api/admin/leaves/counts` | **New.** `{ pending, published, rejected }` for the tab numbers. One SQL query (`GROUP BY status`); a status with no leaves comes back as 0 |
| `PATCH /api/admin/leaves/:id` | `{ status }` and/or `{ resolved }`. **New:** `status: "pending"` is allowed now, so «تراجع» can send a leaf back to review. Its review time is cleared |
| `DELETE /api/admin/leaves/:id` | Delete for good |

All of them need the token (`Authorization: Bearer …`) and are rate limited.

---

## Files

```
backend/src/modules/
├─ admin/admin.controller.ts        + GET leaves/counts
├─ admin/admin.service.ts           + counts() (fills missing statuses with 0)
├─ admin/admin.service.spec.ts      new: 2 tests for counts()
├─ admin/dto/admin-leaves.dto.ts    status may be "pending" now
└─ leaves/leaves.repository.ts      + countByStatus(); setStatus clears reviewed_at for "pending"

frontend/src/
├─ app/admin/page.tsx                         the route (noindex)
├─ lib/use-media-query.ts                     new: true while a CSS media query matches
└─ features/admin/
   ├─ api.ts                                  + counts()
   ├─ time-ago.ts                             new: «قبل ساعتين», «أمس» (Intl.RelativeTimeFormat)
   ├─ use-admin-token.ts                      unchanged
   └─ components/
      ├─ admin-app.tsx                        login or panel; tabs with counts
      ├─ admin-login.tsx                      the login card
      ├─ admin-leaf-panel.tsx                 one tab: loading, actions, undo, shortcuts, the 2 layouts
      ├─ admin-leaf-card.tsx                  a leaf with its buttons ("card" or the big "pane")
      ├─ admin-leaf-row.tsx                   desktop: a compact row in the list
      └─ delete-confirm.tsx                   the «تحذفها نهائياً؟» sheet
```

**Texts:** `Admin.*` in `frontend/messages/ar/admin.json`.

**Why the layout is picked in JavaScript (`useMediaQuery`) and not with CSS only:** the phone cards and the desktop list + pane are different trees. Drawing both and hiding one with CSS would put every button on the page twice.
