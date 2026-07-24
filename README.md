# Lumina CMS

Production-minded Content Management System that powers a public Next.js website through an Express API. Administrators authenticate, compose pages from typed content blocks, and publish rich documentation (lists, nested lists, tables, math) without redeploying hardcoded copy.

> **Note on Figma:** The assignment referenced a Figma link, but no design file was attached in this workspace. The public UI is an original composition (**Lumina**) designed to demonstrate CMS-driven content, responsive admin UX, and thoughtful rich-text engineering.

---

## Quick start (local)

### Prerequisites

- Node.js 20+ (tested on 22)
- npm 10+

Docker is optional. Local development uses **SQLite** so you can run without installing Postgres or Docker.

### 1. Install dependencies

```bash
npm run install:all
```

Or separately:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

Backend defaults live in `backend/.env` (copied from `.env.example`):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Prisma connection (`file:./dev.db` for SQLite) |
| `JWT_SECRET` | Admin token signing secret |
| `CORS_ORIGINS` | Allowed frontend origins |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin credentials |

Frontend: `frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 3. Database migrate + seed

```bash
cd backend
npx prisma migrate dev
npx prisma db seed
```

### 4. Run API + web (two terminals)

```bash
# Terminal A
cd backend && npm run dev

# Terminal B
cd frontend && npm run dev
```

- Public site: http://localhost:3000  
- Admin panel: http://localhost:3000/admin/login  
- API health: http://localhost:4000/api/health  

**Default admin**

- Email: `admin@lumina.dev`
- Password: `Admin@12345`

---

## Docker

```bash
docker compose up --build
```

Services:

| Service | Port |
|---|---|
| `web` (Next.js) | 3000 |
| `api` (Express) | 4000 |

The compose file mounts a volume for the SQLite database file used by the API container.

---

## Technology choices

| Layer | Choice | Why |
|---|---|---|
| Public + Admin UI | **Next.js 15 (App Router)** | Preferred stack; shared React codebase for site + CMS |
| Client state | **Redux Toolkit** | Auth session, navigation, settings, admin lists |
| Local UI state | React `useState` | Forms, TipTap documents, transient messages |
| API | **Express + TypeScript** | Clear modular routes/services; easy to containerize |
| Validation | **Zod** | Request contracts at the boundary |
| Auth | **JWT + bcrypt** | Stateless admin sessions; logout clears client token |
| ORM / DB | **Prisma + SQLite** | Fast local setup; schema ready to point at Postgres later |
| Rich text | **TipTap JSON + KaTeX** | Structured docs, tables, nested lists, math — evolvable |
| Packaging | **Docker Compose** | Reproducible full-stack demo |

---

## Architecture overview

```
┌─────────────────┐     REST/JSON      ┌──────────────────┐
│  Next.js Web    │ ─────────────────► │  Express API     │
│  /              │   public content   │  /api/content/*  │
│  /docs /about   │                    │  /api/settings/* │
│  /admin/*       │ ── Bearer JWT ───► │  /api/auth/*     │
└────────┬────────┘                    └────────┬─────────┘
         │ Redux Toolkit                        │ Prisma
         │ (auth, nav, pages)                   ▼
         │                               SQLite / Postgres
         ▼
   TipTap editor (admin)
   TipTap renderer (public)
```

### Content model

- **Page** — slug, SEO, publish status, nav visibility  
- **Block** — ordered unit on a page (`hero`, `richtext`, `features`, `cta`, `stats`, `faq`)  
- **Setting** — global brand/footer keys  
- **User** — admin accounts  

Rich text blocks store **TipTap/ProseMirror JSON** (not HTML). That preserves structure for future versioning, i18n, or collaborative editing, and keeps custom nodes (math) first-class.

### API surface (high level)

**Public**

- `GET /api/content/nav`
- `GET /api/content/pages/:slug`
- `GET /api/settings/public`
- `GET /api/health`

**Admin (Bearer token)**

- `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me`
- `CRUD /api/content/admin/pages`
- `CRUD /api/content/admin/blocks`
- `GET /api/content/admin/dashboard`
- `GET/PUT /api/settings`

---

## Redux vs local state

**In Redux**

- Auth user + JWT
- Public nav + site settings
- Admin page lists / dashboard stats / currently loaded page

**Local component state**

- Login/form field values
- TipTap editor document while editing
- Ephemeral success/error toasts on admin screens

This keeps Redux for cross-route shared domain state and avoids serializing large editor trees into the store on every keystroke.

---

## Assumptions

1. No Figma asset was available — UI/branding decisions were made intentionally for this submission.  
2. Only administrators authenticate; the public site is read-only via APIs.  
3. Self-registration is out of scope; an admin is seeded.  
4. SQLite is the default for local/demo; production can switch Prisma `provider` to `postgresql` and update `DATABASE_URL`.  
5. JWT is stored in `localStorage` for the admin SPA experience (acceptable for this demo; httpOnly cookies would be preferred for hardened production).  
6. Media uploads are not implemented; focus is on structured + rich textual content.  
7. Extending the CMS means adding a block type on the API enum, an admin editor, and a public renderer — the block architecture is the extension point.

---

## Project structure

```
cms/
├── backend/                 Express API + Prisma
│   ├── prisma/              Schema, migrations, seed
│   └── src/
│       ├── routes/          HTTP layer
│       ├── services/        Business logic
│       ├── middleware/      Auth, validation, errors
│       └── validators/      Zod schemas
├── frontend/                Next.js public site + admin
│   └── src/
│       ├── app/             Routes (public + /admin)
│       ├── components/      Layout, blocks, TipTap
│       ├── store/           Redux Toolkit
│       └── lib/             API client, math nodes
├── docker-compose.yml
└── README.md
```

---

## Verification checklist

1. API health returns `{ status: "ok" }`  
2. Home / Docs / About render from API seed data  
3. Admin login works with seeded credentials  
4. Editing a hero headline or docs rich text updates the public page after save + refresh  
5. Docs page shows nested lists, a table, and KaTeX equations  
6. Logout clears the session and redirects to login  

---

## License

Prepared as a take-home / portfolio submission. Adapt freely for your organization.
