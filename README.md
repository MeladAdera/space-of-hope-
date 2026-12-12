<div align="center">

<img src="docs/design/logo/logo.svg" alt="Masahat Amal logo" width="120" />

# مساحة أمل · Masahat Amal

**A calm, independent place where every Syrian can write about their city: what they wish for, what it needs, and what is getting better.**

[Live site](https://hope-space.vercel.app/) · [Progress](docs/PROGRESS.md) · [Deploy notes](docs/DEPLOY.md)

</div>

![Home page on desktop](docs/design/home-desktop.png)

## The idea

Each city has a **tree**. Every post is a **leaf** on it:

| Kind | Arabic | Meaning | Drawn as |
| ---- | ------ | ------- | -------- |
| Wish | أتمنّى | What I hope for my city | a leaf |
| Need | ناقصها | What my city is missing | a bud |
| Better | تحسّنت | What got better | a flower |

Anyone can plant a leaf (no account, name optional). The admin reads it first, then publishes it. Others tap **«أنا كمان»** ("me too") to say they feel the same, and the leaf grows. A **Free services** feature connects volunteers (doctors, teachers, lawyers, translators) with people who need their help, for free.

| Home | City tree | Free services |
| ---- | --------- | ------------- |
| ![Home](docs/design/home-mobile-chapters.png) | ![City](docs/design/city-built-mobile.png) | ![Services](docs/design/services-built-mobile.png) |

## Case study

### The problem
Syrian voices about daily life are scattered across social media, mixed with politics and noise. I wanted one quiet, safe place that is about **cities and small, real things**, where people are never ranked, scored, or tracked.

### My role
Product, design, and full-stack development, alone. Built in about 3 days (9–11 Dec 2026) and put online as version one.

### Key decisions

- **Rebuilt from scratch instead of fixing the old code.** The first version used Prisma and was never run. Next.js 16 and NestJS 12 had changed a lot, so a clean start was cheaper. I kept the idea, tables, Arabic text, colours and fonts.
- **Plain SQL instead of an ORM.** The data model is 3 small tables. SQL lives only in repositories (`controller → service → repository`), so it is easy to read and test.
- **Privacy by design.** No IP addresses are stored. The browser keeps a random id, and the API stores only a salted HMAC hash of it. It is used to limit posts (5 a day) and votes (1 per leaf).
- **Moderation before publishing.** Every leaf starts as `pending`. The admin screen has keyboard shortcuts, undo, and a confirm step before delete.
- **Matching volunteers by hand.** A public list with phone numbers would be spammed and could list fake "doctors". Manual matching needs no accounts and is safe at this size. Automatic matching is left for later.
- **Mobile first, then tablet and desktop.** The old design was phone only. For larger screens I made several options for each page and chose one.
- **Arabic first, ready for more languages.** Right-to-left layout, logical CSS (`ms-*`, `ps-*`), city names stored as JSON per language, and all text in message files.

### Interesting problems I solved

- **Arabic text in generated images.** `next/og` (Satori) breaks Arabic free text: wrong word order and strange gaps. I draw the shareable Story image (1080 × 1920) in the browser with canvas instead.
- **Page snapping that followed users.** Next.js keeps a page you left in the document, hidden. My home page scroll-snap rule stayed active on every other page. I fixed it by checking the inline `display: none` that React sets (details in [docs/about.md](docs/about.md)).
- **A scrolling story on the home page.** Five full-screen chapters, a vine that grows between them, a dot map of Syria as the city picker, and a tree that blooms at the end. It respects "reduce motion" and works without JavaScript.
- **Growth without ads.** Every leaf has its own link and a share card, so people who plant one can bring others. Links show the leaf text and a picture in WhatsApp and Telegram.

### Result
Version one is live with 14 cities, a moderated leaf flow, sharing, a volunteer and help-request flow, and an admin area. Types, lint, production build and API unit tests pass, and I checked each page in a real browser at phone, tablet and desktop sizes ([checks](docs/CHECKS.md)).

### What I would do next
Volunteer accounts, automatic matching, feedback after help, more languages, and real admin accounts instead of a single token.

## Tech stack

| Part     | Tech                                                              |
| -------- | ----------------------------------------------------------------- |
| Frontend | Next.js 16 (App Router, Cache Components), React, shadcn/ui, Tailwind, next-intl |
| Backend  | NestJS 12, plain SQL with `pg` (no ORM), Vitest                   |
| Database | PostgreSQL 16 (Docker locally, Neon in production)                |
| Hosting  | Vercel (site and API as two projects), Neon                       |

**Docs:** [home](docs/home.md) · [city](docs/city.md) · [about](docs/about.md) · [admin](docs/admin.md) · [header, footer, not found](docs/header.md) · [free services](docs/services.md) · [volunteers](docs/volunteers.md) · [share a leaf](docs/share-leaf.md) · [design reference](docs/design/)

## Run it locally

You need **Node.js 22+** and **Docker**.

```bash
# 1. Install packages (from the project root)
npm install

# 2. Create the env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
#    In backend/.env, set ADMIN_TOKEN and VOTER_SALT to long random values:
#    openssl rand -hex 32

# 3. Start the database, create the tables, add the cities
npm run db:up
npm run db:migrate
npm run db:seed

# 4. Start the API and the website (one terminal each)
npm run dev:backend    # http://localhost:4000/api
npm run dev:frontend   # http://localhost:3000
```

**Admin page:** open http://localhost:3000/admin and enter your `ADMIN_TOKEN`.
New leaves wait there as "pending" and are not public until you publish them.

## Commands

| Command              | What it does                                   |
| -------------------- | ---------------------------------------------- |
| `npm run db:up`      | Start PostgreSQL in Docker                     |
| `npm run db:down`    | Stop it (your data is kept in a Docker volume) |
| `npm run db:migrate` | Run new files from `db/migrations`, once each  |
| `npm run db:seed`    | Run every file in `db/seeds` (safe to repeat)  |
| `npm run lint`       | Lint both apps                                 |
| `npm test`           | API unit tests                                 |
| `npm run build`      | Production build (the API must be running: the home page is prerendered with the city list) |

## Folder structure

```
A Space of Hope/          (the repo root)
├─ db/
│  ├─ migrations/         001_init.sql … one file per schema change, never edited after it runs
│  └─ seeds/              cities + example leaves (idempotent)
├─ backend/               NestJS (the API)
│  ├─ scripts/db.ts       runs migrations and seeds
│  └─ src/
│     ├─ config/          env validation (the app will not start with a bad .env)
│     ├─ database/        pg pool
│     ├─ common/          admin guard, anonymous voter id
│     └─ modules/         cities · leaves · admin
│                         controller → service → repository (SQL lives only in repositories)
├─ frontend/              Next.js (the website)
│  ├─ messages/ar/        every piece of UI text, one file per page (+ shared.json, plant-form.json)
│  └─ src/
│     ├─ app/             pages: /  ·  /[city]  ·  /about  ·  /services  ·  /admin
│     ├─ features/        home · cities · leaves · about · services · admin · not-found
│     ├─ components/      ui/ (shadcn) and layout/ (header, footer)
│     ├─ i18n/            language config
│     └─ lib/             API client, shared types, small hooks
└─ docker-compose.yml
```

## API

| Method | Path                              | Notes                                   |
| ------ | --------------------------------- | --------------------------------------- |
| GET    | `/api/cities`                     | Alphabetical, never ranked              |
| GET    | `/api/cities/:slug`               |                                         |
| GET    | `/api/cities/:slug/leaves`        | Published only. `?kind=wish\|need\|better` |
| GET    | `/api/leaves/featured`            | 3 examples for the home page            |
| POST   | `/api/leaves`                     | Needs `X-Voter-Id`. Starts as `pending` |
| POST   | `/api/leaves/:id/me-too`          | Once per device                         |
| DELETE | `/api/leaves/:id/me-too`          |                                         |
| GET    | `/api/admin/leaves?status=…`      | `Authorization: Bearer <ADMIN_TOKEN>`   |
| PATCH  | `/api/admin/leaves/:id`           | `{ status?: "published"\|"rejected", resolved?: boolean }` |
| DELETE | `/api/admin/leaves/:id`           |                                         |

## Privacy and safety

- The name is optional. We never store IP addresses.
- The browser keeps a random id. The API stores only a salted hash of it (HMAC-SHA256), used to limit posts (5 a day) and votes (1 per leaf).
- Every input is validated and unknown fields are refused. Requests are rate limited.
- A hidden "honeypot" field catches simple bots.
- The admin token is compared in constant time.

## Add a language later

1. Add the code to `locales` in `frontend/src/i18n/config.ts`.
2. Add `frontend/messages/<code>/` (copy the `ar/` folder and translate it), and load it in `src/i18n/request.ts`.
3. Add city names: `UPDATE cities SET name = name || '{"en": "Aleppo"}' WHERE slug = 'aleppo';` (in a new migration or seed).
4. Switch next-intl to its "routing" setup so the locale comes from the URL (`/en/...`).

Layout already uses logical CSS (`ms-*`, `ps-*`, `start-*`), so left-to-right languages work without CSS changes.
