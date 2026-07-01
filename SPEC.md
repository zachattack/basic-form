# SPEC

## §G GOAL
Two-page Next.js 16 App Router demo: `/` form captures contact → SQLite; `/admin` CRUD table manages all entries.

## §C CONSTRAINTS
- Next.js 16.2.9, App Router, TypeScript
- `react-hook-form` + `zod` + `@hookform/resolvers` for client-side form
- App Router Route Handlers (`app/api/*/route.ts`) for all data ops — no Server Actions
- `better-sqlite3` — local file `db/data.sqlite`
- No styling — unstyled HTML only
- Required fields: `first_name` & `last_name` string min 2 / max 128; `email_address` z.string().email()
- Optional fields: `phone_number` E.164 regex `^\+?[1-9]\d{7,14}$` if present; `date_of_birth` ISO date ∈ [1900-01-01, today] if present; `country` ∈ fixed ISO-3166-1 alpha-2 list if present; `terms_agreed` boolean (no required value)
- Seed ≥ 5 rows on DB init
- Admin table paginates @ 25 rows/page
- /admin ⊥ auth — demo scope only
- `next.config.ts` ! set `serverExternalPackages: ['better-sqlite3']`

## §I INTERFACES
- page: `GET /` → contact form (first_name, last_name, email_address)
- page: `GET /admin` → CRUD table, paginated, total count in header
- api: `POST /api/entries` → 201 `{id}` | 422 `{errors}`
- api: `GET /api/entries?page=N` → 200 `{rows: Entry[], total: number}`
- api: `PUT /api/entries/[id]` → 200 `{ok}` | 422 `{errors}`
- api: `DELETE /api/entries/[id]` → 200 `{ok}`
- file: `db/data.sqlite` — local SQLite
- schema: `entries(id INTEGER PK AUTOINCREMENT, first_name TEXT NOT NULL, last_name TEXT NOT NULL, email_address TEXT NOT NULL, phone_number TEXT NOT NULL, date_of_birth TEXT NOT NULL, country TEXT NOT NULL, terms_agreed INTEGER NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`
- file: `lib/countries.ts` — fixed country list const (ISO-3166-1 alpha-2 code+name), used by zod enum + `<select>` options

## §V INVARIANTS
V1: Zod validates ∀ write ops server-side (POST + PUT) before DB write
V2: first_name & last_name length ∈ [2,128]; email_address ! valid email format
V3: DB table created + seeded ≥ 5 rows at module load; if existing table col set ≠ expected, auto DROP+recreate+reseed (no manual step)
V4: /admin paginates @ 25 rows/page; total count shown in header
V5: updated_at refreshed on every PUT
V6: created_at & updated_at stored as ISO 8601 UTC strings
V7: / on success → form hidden; show "You signed up!" + "Sign up again" button; button → hide message, show form (reset)
V8: phone_number, if present + non-empty, matches E.164 regex `^\+?[1-9]\d{7,14}$`; else stored NULL
V9: date_of_birth, if present + non-empty, valid ISO 8601 date ∈ [1900-01-01, today]; else stored NULL
V10: country, if present + non-empty, ∈ fixed ISO-3166-1 alpha-2 list; else stored NULL
V11: terms_agreed optional boolean; stored as 1/0/NULL; no required value on POST or PUT

## §T TASKS
id|status|task|cites
T1|x|install deps: `better-sqlite3 zod react-hook-form @hookform/resolvers @types/better-sqlite3`|-
T2|x|`lib/db.ts` — init SQLite, CREATE TABLE IF NOT EXISTS, seed 5 entries|V3,I.file
T3|x|`app/api/entries/route.ts` — GET (paginated list) + POST (create)|V1,V2,V3,I.api
T4|x|`app/api/entries/[id]/route.ts` — PUT (update) + DELETE|V1,V2,V5,I.api
T5|x|`app/page.tsx` — client component, react-hook-form + zod resolver → fetch POST /api/entries; on success hide form show "You signed up!" + "Sign up again" button resets form; on error show field errors|V1,V2,V7,I.page
T6|x|`app/admin/page.tsx` — client component; fetch GET /api/entries?page=N; table columns: id, first_name, last_name, email_address, created_at, updated_at, Edit\|Delete; total count header; prev/next pagination|V4,I.page
T7|x|admin Create — "Add new entry" button toggles form above table; Cancel dismisses; Submit → POST /api/entries; refresh list|V1,V2
T8|x|admin Edit — click Edit → row cells become `<input>` fields in-place; Save/Cancel replace Edit\|Delete → PUT /api/entries/[id]; refresh list|V1,V2,V5
T9|x|admin Delete — DELETE /api/entries/[id]; remove row from list|V1
T10|x|`lib/countries.ts` — export fixed country list (code+name)|V10
T11|x|`lib/db.ts` — extend schema: add phone_number, date_of_birth, country, terms_agreed cols; reseed w/ new fields; auto DROP+recreate via `PRAGMA table_info` col-set check|V3,V8,V9,V10,V11,I.file,I.schema
T12|x|`app/api/entries/route.ts` + `[id]/route.ts` — extend zod schema, validate 4 new fields on POST+PUT|V1,V8,V9,V10,V11
T13|x|`app/page.tsx` — add phone_number input, date_of_birth date input, country `<select>`, terms_agreed checkbox; wire react-hook-form+zod|V1,V8,V9,V10,V11,I.page
T14|x|`app/admin/page.tsx` — add 4 new table cols; phone/dob/country editable in-place; terms_agreed editable checkbox (no server-side restriction on PUT)|V1,V8,V9,V10,I.page

## §B BUGS
id|date|cause|fix
