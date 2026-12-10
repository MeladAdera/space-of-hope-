# مساحة أمل · Masahat Amal

A calm place where every Syrian can write about their city: what they **wish** for, what it **needs**, and what is **getting better**.
Each post is a "leaf" on the city's tree.

| Part     | Tech                                                              |
| -------- | ----------------------------------------------------------------- |
| Frontend | Next.js 16 (App Router, Cache Components), shadcn/ui, next-intl   |
| Backend  | NestJS 12, plain SQL with `pg` (no ORM)                           |
| Database | PostgreSQL 16 in Docker                                           |

**Progress and next steps:** [docs/PROGRESS.md](docs/PROGRESS.md). **Checks:** [docs/CHECKS.md](docs/CHECKS.md). **Deploy:** [docs/DEPLOY.md](docs/DEPLOY.md). **Pages:** [home](docs/home.md), [city](docs/city.md), [about](docs/about.md), [admin](docs/admin.md), [header, footer and not found](docs/header.md), [free services](docs/services.md). **Design reference:** [docs/design/](docs/design/).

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
