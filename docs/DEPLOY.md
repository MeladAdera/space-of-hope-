# Deploy: Vercel + Neon

Version one runs on three services:

| Part | Where | Notes |
|---|---|---|
| Database | **Neon** (PostgreSQL), region `eu-central-1` (Frankfurt) | |
| API | **Vercel**, project with Root Directory `backend` | NestJS runs as one Vercel Function, region `fra1` |
| Site | **Vercel**, project with Root Directory `frontend` | Next.js, region `fra1` |

Both Vercel projects come from the same GitHub repo. The region is set in `backend/vercel.json` and `frontend/vercel.json` (`"regions": ["fra1"]`), next to Neon's Frankfurt, so each query stays close.

**Order matters:** database → API → site → connect the two. The site reads the city list from the API while it builds, so the API has to be live first.

---

## 0. Before you start

- Push the latest `main` to GitHub.
- Make new secrets **for production only**. Never reuse the local ones:
  ```bash
  openssl rand -hex 32   # ADMIN_TOKEN (the admin page password)
  openssl rand -hex 32   # VOTER_SALT
  ```
  Keep them in a password manager. If `VOTER_SALT` changes later, every visitor's «أنا كمان» and daily limit start from zero.
- The local admin password appeared in a chat, so change the local `ADMIN_TOKEN` in `backend/.env` too.

## 1. Neon: the database

1. Make a Neon account and a new project. Region: **AWS Europe Central 1 (Frankfurt)**. Postgres version: the latest.
2. On the project dashboard, open **Connect**. Copy two connection strings:
   - **Pooled** (the host has `-pooler` in it). The API on Vercel uses this one.
   - **Direct** (turn off "Connection pooling"). Use this one once, from your computer, to set up the tables.
   Both end in `?sslmode=require`. Keep that.
3. Set up the tables and the cities from this computer, with the **direct** string. The string stays in your shell; nothing is saved:
   ```bash
   cd backend
   DATABASE_URL='<direct string>' node scripts/db.ts migrate
   DATABASE_URL='<direct string>' node scripts/db.ts seed
   ```
   `migrate` prints `applied 001_init.sql`, `002_city_position.sql` and `003_services.sql`. `seed` adds the cities and the example leaves.
   `seed` is for a **new, empty** database only. On a live one it puts back example leaves you deleted and resets the cities' order. (`migrate` is safe to repeat: it skips what is applied.)
4. **Backups:** in Settings → Storage / Restore, check the restore window of your plan (the free plan's is short). Before risky changes, make a branch in Neon: it is an instant copy.

## 2. Vercel: the API (backend)

1. Vercel → **Add New → Project** → import the GitHub repo.
2. **Root Directory:** `backend`. Framework: Vercel detects **NestJS**. Leave the build and output settings as they are.
3. **Environment Variables** (Production):

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | Neon's **pooled** string |
   | `ADMIN_TOKEN` | the new production value |
   | `VOTER_SALT` | the new production value |
   | `WEB_ORIGIN` | for now `https://example.com`. Step 4 sets the real one. |

   `PORT` is not needed.
4. **Deploy.** When it is done, open `https://<api-project>.vercel.app/api/cities`. It should return the city list as JSON.
   If the function fails to start, open the deployment's **Logs**:
   - `Invalid environment` → a variable is missing or too short.
   - `Nest can't resolve dependencies` → the build lost the TypeScript decorator metadata. Tell Claude; the fix is to point Vercel at the `nest build` output.

## 3. Vercel: the site (frontend)

1. **Add New → Project** → the same repo again.
2. **Root Directory:** `frontend`. Framework: Next.js.
3. **Environment Variables** (Production):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://<api-project>.vercel.app/api` |
   | `NEXT_PUBLIC_SITE_URL` | optional: only when you add your own domain (step 5) |

   `NEXT_PUBLIC_*` values are baked in when the site builds: after changing one, **redeploy**.
4. **Deploy**, then open the site.

## 4. Connect the two

1. Copy the site's production address (`https://<site-project>.vercel.app`, no `/` at the end).
2. API project → Settings → Environment Variables → set `WEB_ORIGIN` to it.
3. API project → Deployments → the latest → **Redeploy**.

Without this the browser blocks planting a leaf and «أنا كمان» (CORS). Reading pages still works, because the site's server reads the API directly.

Preview deployments get other addresses, so their browser calls are blocked too. Test on production.

## 5. Your own domain (optional)

1. Site project → Settings → Domains → add the domain, then set the DNS records Vercel shows.
2. Site project: `NEXT_PUBLIC_SITE_URL=https://<domain>` → redeploy.
3. API project: `WEB_ORIGIN=https://<domain>` → redeploy.

## 6. Check after launch

- [ ] `/`, `/latakia`, `/about`, `/services` load on phone and desktop.
- [ ] `/nowhere-city` shows the not-found page.
- [ ] `/robots.txt` and `/sitemap.xml` show the real address, not `localhost`.
- [ ] Plant a test leaf → it waits in `/admin` → approve it → it shows on the tree → «أنا كمان» on and off → delete it from admin.
- [ ] Share a link on WhatsApp: the card shows the picture and the page's own title.
- [ ] The tab shows the favicon.

## 7. Updating the live site

When a change adds a file in `db/migrations/`, run migrate on Neon **before** the new API goes live
(the new code needs the new tables). With the **direct** string, from `backend/`:

```bash
DATABASE_URL='<direct string>' node scripts/db.ts migrate
```

It applies only the new files. Example: the free services feature (11 Dec 2026) needs `003_services.sql`.

### Releasing English (13 Dec 2026)

1. **Before** the new site deploys, add the English city names on Neon. In your own terminal, from the repo root (the hidden prompt keeps the **direct** string out of the chat and the shell history):
   ```bash
   read -rsp 'Neon direct string: ' NEON_URL; echo
   psql "$NEON_URL" -f db/release/add-english-city-names.sql
   unset NEON_URL
   ```
   It only adds `"en"` to `cities.name`. Expect `UPDATE 14` (`UPDATE 0` if run again). **Do not run the full seed.**
2. Push. When Vercel builds the site, redeploy **without the build cache** if city names show in Arabic on `/en` (the city list is cached).
3. Check: `/` goes to `/ar`, an old leaf link opens the same leaf, `/en/latakia` shows "Latakia".
4. Google Search Console: submit `/sitemap.xml` again. It now lists both languages.

## What the code does for Vercel

| Where | What | Why |
|---|---|---|
| `backend/src/main.ts` | `trust proxy` | Behind Vercel's proxy, without it the rate limit sees every visitor as one person. |
| `backend/src/main.ts` | a few fixed security headers (`nosniff`, `DENY` framing, `no-referrer`), no `X-Powered-By` | `helmet` failed to type-check in Vercel's build, and a JSON API needs only these. |
| `backend/src/database/database.service.ts` | pool `max: 3` on Vercel (10 locally), short idle and connect timeouts | Each function copy has its own pool; Neon limits connections. |
| `backend/src/common/throttle/throttle.ts` | our own small per-IP rate limit in place of `@nestjs/throttler` | That package is CommonJS and loads the ESM-only Nest 12 with `require()`, which crashes on Vercel (`ERR_REQUIRE_ESM`). Locally Node allows it, so test with `node --no-experimental-require-module dist/main.js`. |
| `*/vercel.json` | `regions: ["fra1"]` | Close to Neon Frankfurt. |
| `frontend/src/proxy.ts` | 308 from an address without a language to `/ar/…` | Old shared links and search results keep working. |
| `frontend/src/app/robots.ts`, `sitemap.ts` | robots and a sitemap with every city | So the city trees can be found. `/admin` is disallowed (and `noindex`). |
| `frontend/src/lib/site-url.ts` | the public address | `NEXT_PUBLIC_SITE_URL`, else Vercel's production domain. |

**Known limits of v1:**
- The per-minute rate limit is kept in memory, so on Vercel each function copy counts on its own. The limit that matters, 5 leaves a day per device, is in the database and holds.
- A missing city page answers with status 200, not 404: the page streams, so the status is sent before the city is checked. Next adds `<meta name="robots" content="noindex">` to it, so search engines do not index it.
