# Basic Form Demo - NextJS

** basic-form**

Two-page Next.js 16 App Router demo: a contact sign-up form that writes to a local SQLite database, and an admin panel to manage all entries.

## Pages

**`/`** — Contact form collecting `first_name`, `last_name`, `email_address` (required) and optionally `phone_number`, `date_of_birth`, `country`, `terms_agreed`. Validated client-side with `react-hook-form` + Zod: names 2–128 chars; email valid format; phone E.164 regex if provided; DOB ISO date 1900-01-01–today if provided; country ISO 3166-1 alpha-2 dropdown if provided. On success the form hides and displays "You signed up!" with a "Sign up again" button to reset.

**`/admin`** — Unstyled CRUD table showing all entries. Columns: ID, first name, last name, email, phone, date of birth, country, terms, created at, updated at, actions. Features:
- Total entry count in the header
- Paginated at 25 rows per page
- Add new entry via toggle form
- Edit any row inline (cells become inputs; Save / Cancel)
- Delete any row

No authentication — demo scope only.

## Stack

- Next.js 16.2.9, App Router, TypeScript
- React 19
- `react-hook-form` + `@hookform/resolvers` + Zod 4
- `better-sqlite3`

## Requirements

- Node.js 20+
- npm

## Install & Run

```bash
npm install
npm run dev
```

If it is your first time starting up the application, I recommend running the `npm run build` command to create and seed the database.

- Sign-up form: [http://localhost:3000](http://localhost:3000)
- Admin panel: [http://localhost:3000/admin](http://localhost:3000/admin)

## Build

```bash
npm run build
npm start
```

---

## API Routes

| Method | Route | Response |
|---|---|---|
| `GET` | `/api/entries?page=N` | `200 {rows, total}` |
| `POST` | `/api/entries` | `201 {id}` \| `422 {errors}` |
| `PUT` | `/api/entries/[id]` | `200 {ok}` \| `422 {errors}` |
| `DELETE` | `/api/entries/[id]` | `200 {ok}` |

All write ops validated server-side with Zod before any DB write.

## Database

Local SQLite file at `db/data.sqlite`. Created automatically on first run with 5 seeded entries. Schema:

```sql
entries (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name    TEXT NOT NULL,
  last_name     TEXT NOT NULL,
  email_address TEXT NOT NULL,
  phone_number  TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,
  country       TEXT NOT NULL,  -- ISO 3166-1 alpha-2 code
  terms_agreed  INTEGER NOT NULL, -- 0 or 1
  created_at    TEXT NOT NULL,  -- ISO 8601 UTC
  updated_at    TEXT NOT NULL   -- ISO 8601 UTC
)
```

If `db/data.sqlite` exists with an old schema, it is automatically dropped and recreated on next server start.
