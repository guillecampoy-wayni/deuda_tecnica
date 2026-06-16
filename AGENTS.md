# AGENTS.md — Deuda Técnica (Wayni)

## Truth & generated files

- **Source of truth**: SQLite database (`backend/data/deuda.db`). The API serves data from here.
- **READMEs** in `NN-name/` directories are **exports** from the database, not source of truth. Use the UI or `/api/export` to regenerate them.
- **`build.js`**, **`new-area.js`**, **`migrate-dates.js`** are legacy scripts kept for compatibility. Do not use them in the new workflow.
- `Hoja de cálculo sin título - Hoja 1.csv` is legacy import data. Not the source of truth.

## Commands

```bash
cd backend && npm install        # install dependencies (first time)
cd backend && npm run seed       # import existing READMEs into SQLite
cd backend && npm run dev        # start dev server at http://localhost:3000
cd backend && npm run build      # compile TypeScript
docker compose up --build        # run with Docker
```

## Key files

| File | Purpose |
|------|---------|
| `backend/src/index.ts` | Express server, route mounting, auto-seed on empty DB |
| `backend/src/db.ts` | SQLite schema + connection (WAL mode, foreign keys ON) |
| `backend/src/routes/areas.ts` | CRUD for areas |
| `backend/src/routes/items.ts` | CRUD for items (including `jira_key` field) |
| `backend/src/routes/decisions.ts` | CRUD for decisions (checklist) |
| `backend/src/routes/export.ts` | Export database → README files |
| `backend/src/routes/stats.ts` | Aggregated stats for dashboard |
| `backend/src/seed.ts` | Parse existing READMEs → SQLite |
| `public/index.html` | Vanilla JS SPA (no frameworks) |
| `public/app.js` | State management, API calls, rendering |
| `public/style.css` | Dark purple theme matching original design |

## Database schema (auto-created)

Tables: `areas`, `items`, `decisions`, `history_entries`. Foreign keys cascade on delete. `better-sqlite3` (synchronous API).

Items have a `jira_key` column (e.g. `PROJ-123`) for handoff tracking.

## API convention

All routes prefixed with `/api`. All bodies JSON. Errors return `{ error: string }` with appropriate HTTP status.

## Frontend architecture

- **Single page**, two views: dashboard (grid of area cards) and area detail (inline CRUD).
- State object in `app.js` with `areas`, `currentAreaId`, `filter`.
- API calls via `fetch`, rendered with vanilla DOM manipulation.
- No build step, no bundler, no framework. Served as static files from Express.

## Seed / first run

On first start, if the DB is empty, the server automatically runs `seed()` to import all existing READMEs. You can also run it manually:

```bash
cd backend && npx tsx src/seed.ts
```

## Export

Export produces `README.md` files matching the original format for git compatibility. Both single-area and bulk export are available.

## Docker

- Single container with SQLite (no Postgres needed for this scale).
- Volume mounts: `deuda-data` (DB), `public/` (static files), and all `NN-*/` dirs (for export).
- If concurrency grows, swap SQLite → Postgres in `db.ts` and `docker-compose.yml`.

## Gotchas

- `build.js` only reads directories matching `/^\d{2}-/`. New areas created via the API use `NN-` prefix too — re-export after creating.
- The `seed.ts` parser handles both emoji-prefixed and plain-text statuses, and 7-column tables. Same parsing logic as the original `build.js`.
- Area 17 (17-Otro) has non-standard headings (`## Estado actual`, `## Ítems preliminares`) — the seed parser handles it.
- If editing READMEs directly, re-run `seed` or use the UI import. But the preferred workflow is UI → export → git.
- `migrate-dates.js` was one-time. Do not re-run.
