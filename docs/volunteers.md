# Free services: volunteers and help requests

Built 11 Dec 2026, in 6 steps (one commit each). This is the full write-up for review.

---

## The idea

Some Syrians have skills and time: doctors, teachers, lawyers, engineers, translators. Others need that help and
can't pay for it. The Free services page («خدمات مجانية», `/services`) connects them, for free.

There are three kinds of people in it:

| Who | What they do |
|---|---|
| **Volunteer** | Offers one or more services on `/services`. |
| **Person in need** | Asks for one service on `/services`. |
| **Admin (us)** | Checks each volunteer, then connects each request to a checked volunteer, by hand. |

**What is not in this version (phase 3, later):** volunteer accounts, a public list of volunteers, automatic
matching, feedback after the help, and linking a help to a «ناقصها» leaf.

**Why matching by hand:** a public list of volunteers with phone numbers would be spammed, fake "doctors" could
list themselves, and people might post private details in public. Matching by hand needs no accounts, is safe,
and is enough while there are few volunteers.

---

## The workflow

```
Volunteer ── form ──▶ [pending] ── admin checks ──▶ [approved] ──(busy)──▶ [paused]
                                               └──▶ [rejected]

Person ───── form ──▶ [new] ── admin picks an approved volunteer ──▶ [matched] ──▶ [done]
                         └──────────────── admin closes it ─────────────────────▶ [closed]
```

1. **A volunteer signs up** (form «أريد أن أساعد»): services, name, city and/or online, contact, experience, time
   (optional), consent. They see «وصلنا عرضك». Nothing becomes public.
2. **The admin checks them** (admin → «المتطوعين» → «بانتظار التأكّد»): calls or messages them using the contact
   links, then «اقبله» or «ارفضه». Later: «وقّفه مؤقتاً» when they are busy.
3. **A person asks for help** (form «أحتاج مساعدة»): one service, city, what they need, contact, consent.
   They see «وصلنا طلبك».
4. **The admin connects them** (admin → «الطلبات» → «جديدة» → «وصّل بمتطوّع»): a sheet lists the approved
   volunteers who offer that service, best first. One tap connects them; the request moves to «موصولة».
5. **The admin tells both sides.** On a matched request, each side has a **«واتساب مع رسالة جاهزة»** button:
   - to the volunteer: the request's city, service, text, and the person's contact;
   - to the person: the volunteer's name and contact, and "tell us if you haven't talked within two days".
   «انسخ الرسالة» copies the same message (for email, or if WhatsApp isn't there).
6. **Afterwards:** «تمّت المساعدة» (done), or «غيّر المتطوّع», or «ألغِ الوصل» (back to new). A request that
   can't be helped is «سكّر الطلب» (closed). Done and closed requests can be reopened.

Every change shows a toast with «تراجع» (undo). The admin can keep a private note on each volunteer and request.

---

## Rules (checked by the API, not only the page)

| Rule | Where |
|---|---|
| A volunteer offers at least 1 service and has a city, or online, or both. | DTO + service + database CHECK |
| Contact is a phone number (8–15 digits, may start with +) or an email. | `dto/contact.ts` (same pattern in the page) |
| Consent must be ticked. | `@Equals(true)` |
| Request text: 20–500 characters. Volunteer experience: 10–400. | DTO + database CHECK |
| 5 sends a minute per IP, and **3 a day per device for each form**. | `@Throttle`, `DAILY_FORM_LIMIT` |
| A filled honeypot field: answer "OK", save nothing. | service |
| Only an **approved** volunteer **who offers the service** can be matched. | `AdminServicesService.updateRequest` |
| A volunteer id alone moves a new request to "matched". | same |
| Back to "new" takes the volunteer off. "matched" always has a volunteer. | same + database CHECK |
| Deleting a volunteer sends their open (matched) requests back to "new". | `deleteVolunteer` SQL |

**Candidates order** (who shows first in «مين بيقدر يساعد؟»): same city as the request, then those who help online,
then those with fewer open requests, then the earliest to join.

---

## Privacy and safety

- **Contacts never appear on the site.** Only the admin page shows them, behind the admin token.
- The forms say who sees the contact and why. The About page privacy text now says so too.
- People can ask for their data to be deleted: the admin deletes the volunteer or the request (for good).
- The request form asks people not to write private details (ID numbers, exact medical details).
- Medical, mental-health and legal requests show «هذه نصيحة من متطوّع، وليست خدمة طوارئ…».
- The page has a «بأمان، وبخصوصية» section: we check every volunteer; this is not an emergency service.
- Device ids are stored only as a salted hash (for the daily limit), like leaves. No IPs are stored.

**Still to decide (not built):** how long we keep contacts after a request is done or closed. A simple rule for
later: clear the contact of done/closed requests after 90 days.

---

## Database (`db/migrations/003_services.sql`)

| Table | Main columns |
|---|---|
| `volunteers` | `services service_kind[]`, `name`, `city_id` (null = no city), `online`, `contact`, `experience`, `availability`, `status` (`pending/approved/paused/rejected`), `admin_note`, `author_hash`, `created_at`, `reviewed_at` |
| `help_requests` | `service`, `city_id`, `body`, `contact`, `status` (`new/matched/done/closed`), `volunteer_id` → volunteers (`ON DELETE SET NULL`), `admin_note`, `author_hash`, `created_at`, `matched_at`, `closed_at` |

`service_kind` has the same 8 keys as `frontend/src/features/services/data.ts`:
`health, mind, learn, legal, work, home, language, tech`.

Note: pg returns an array of a custom enum as one string (`"{health,mind}"`), so queries select
`services::text[]`.

**Deploying:** run `migrate` on Neon before the new API goes live (see [DEPLOY.md](DEPLOY.md#7-updating-the-live-site)).

---

## API

Public (`backend/src/modules/free-services/`, routes under `/api/services`):

| Route | What |
|---|---|
| `POST /services/volunteers` | A volunteer's offer → 201 `{ id }` |
| `POST /services/requests` | A help request → 201 `{ id }` |
| `GET /services/stats` | `{ volunteers }`: how many are approved (for «انضمّ N متطوّع») |

Both POSTs need the `X-Voter-Id` header (the page sends it), like planting a leaf.
Errors: 400 bad input, 404 unknown city, 429 too fast / daily limit.

Admin (`backend/src/modules/admin/admin-services.*`, behind `Authorization: Bearer <ADMIN_TOKEN>`):

| Route | What |
|---|---|
| `GET /admin/volunteers?status=&service=` | List (default `pending`), each with `activeRequests` |
| `GET /admin/volunteers/counts` | `{ pending, approved, paused, rejected }` |
| `PATCH /admin/volunteers/:id` | `{ status?, adminNote? }` (empty note clears it) |
| `DELETE /admin/volunteers/:id` | Delete for good |
| `GET /admin/requests?status=` | List (default `new`), with the matched volunteer's name and contact |
| `GET /admin/requests/counts` | `{ new, matched, done, closed }` |
| `GET /admin/requests/:id/candidates` | Approved volunteers for that service, best first |
| `PATCH /admin/requests/:id` | `{ status?, volunteerId?, adminNote? }` |
| `DELETE /admin/requests/:id` | Delete for good |

All SQL is in `free-services.repository.ts` (public part and admin part), like the leaves repository.

---

## Frontend

**`/services`** (`features/services/components/services-page.tsx`, a server component):
the turning planter (hero), «انضمّ N متطوّع» (hidden at 0), the two big buttons, the 8 services, the 3 steps,
safety and privacy, and «ازرع ورقتك». The page is static and refreshes every minute (the stats).

| File | What |
|---|---|
| `service-actions.tsx` | The two buttons; each opens its form in the shared `Sheet`. A fresh form each time. |
| `volunteer-form.tsx` | «أريد أن أساعد» |
| `help-request-form.tsx` | «أحتاج مساعدة» (with the safety note for health, mind, legal) |
| `form-parts.tsx` | Shared: `CitySelect`, `ServiceTiles`, `Checkbox`, `FieldError`, `Honeypot`, `FormSuccess`, `toServerError` |
| `contact.ts` | The contact check (same as the API) |
| `api.ts`, `stats.ts` | Browser calls, and the cached server call for the count |

The forms behave like the plant form: the send button is always on; sending checks every field and moves
focus to the first wrong one; errors clear as soon as the field is touched.

**Admin** (`features/admin/`):

| File | What |
|---|---|
| `components/admin-app.tsx` | The section switch «الأوراق \| المتطوعين \| الطلبات» with waiting counts |
| `components/status-tabs.tsx` | Status tabs with counts, shared by the 3 sections |
| `components/admin-volunteer-panel.tsx`, `admin-volunteer-card.tsx` | Volunteers |
| `components/admin-request-panel.tsx`, `admin-request-card.tsx`, `match-sheet.tsx` | Requests and matching |
| `components/contact-links.tsx`, `contact.ts` | WhatsApp / call / email / copy |
| `components/admin-note.tsx`, `service-chips.tsx`, `list-states.tsx` | Small shared parts |
| `use-admin-list.ts` | Loads one tab's list; 401 logs out |

**WhatsApp links** need an international number. We read it from numbers that start with `+` or `00`, and a
local Syrian mobile (`09…`, 10 digits) is read as `+963 9…`. Other local numbers get only "call" and "copy".

**Texts:** `messages/ar/services.json` (the page), `service-forms.json` (the forms), `admin.json`
(`Admin.sections`, `Admin.volunteers`, `Admin.requests`, `Admin.contact`, notes), `about.json` (privacy).
The services page is written in formal Arabic, like before; the admin page in dialect, like before.

---

## Checked (11 Dec 2026)

- **API:** 40 unit tests pass (18 for the public forms and the contact check, 11 for the admin rules).
  `curl`: good offers and requests 201; no city and not online, bad contact, no consent, unknown service, short
  text → 400; unknown city 404; honeypot saves nothing; the 4th request in a day from one device → 429 "Daily limit
  reached"; no `X-Voter-Id` → 400; every admin route → 401 without the token or with a wrong one.
  Matching: unapproved volunteer → 400, wrong service → 400, match, undo, match again, delete the volunteer
  → the request is back to "new".
- **Database:** the 3 CHECKs refuse bad rows.
- **Frontend:** types, lint and production build pass.
- **Browser, `/services`** (phone 390px): an empty offer shows 6 errors and focuses the first service; a bad contact
  is caught; offer sent; the ask form is fresh; the safety note shows for legal, not for translation; request sent;
  no visible «قريباً»; no sideways scroll at 360, 768, 1440px; no console errors.
- **Browser, admin** (desktop 1440px + phone): the section switch shows counts; a local 09 number gets a +963
  WhatsApp link; accept → toast, card leaves; the lawyer is a candidate and a health-only volunteer is not; match →
  toast, moves to «موصولة»; the volunteer's WhatsApp message has the request and the person's contact; the person's
  email gets an email link; «انسخ الرسالة» copies the right message; note saved; done → undo brings it back with
  the same volunteer; no sideways scroll on a phone; no console errors.
- All test volunteers and requests were deleted afterwards.

---

## How to review

1. `npm run db:migrate` (once), then `npm run dev:backend` and `npm run dev:frontend`.
2. Open `/services`. Send an offer (any service) and a request (the same service, a city).
3. Open `/admin` → «المتطوعين» → accept the volunteer.
4. «الطلبات» → «وصّل بمتطوّع» → pick them → open «موصولة» and look at the two ready messages.
5. Try «تمّت المساعدة», then «تراجع» in the toast.
6. Delete your test rows from admin.

## Ideas for later (phase 3)

- Clear contacts of finished requests after 90 days.
- Ask the person "did it help?" a few days after matching.
- When a help solves a «ناقصها» leaf, let the admin turn that leaf into a flower from the request card.
- Volunteer accounts and automatic matching, when there are many volunteers.
