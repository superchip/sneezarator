# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # start dev server at http://localhost:3000
npm run build      # production build
npm run lint       # ESLint
npx tsc --noEmit   # type-check without building
npm run db:seed    # seed the Settings singleton row (safe to re-run)
npx prisma db push # apply schema changes to dev.db
npx prisma generate # regenerate client after schema changes
```

**After any schema change:** run `npx prisma db push && npx prisma generate`. The generated client lands in `src/generated/prisma/` — do not edit those files.

**Cache gotcha:** if Turbopack caches a broken module state (symptom: `handler is not a function` on an API route), run `rm -rf .next` before `npm run dev`.

## Architecture

**Stack:** Next.js 16 App Router, TypeScript, Prisma 7 + SQLite, shadcn/ui v4 (Base UI), Tailwind v4.

### Data layer

- `src/lib/prisma.ts` — singleton `PrismaClient`. Prisma 7 requires a driver adapter; we use `PrismaBetterSqlite3({ url: "file:..." })` passed to `new PrismaClient({ adapter })`. The `url` must NOT appear in `schema.prisma` (Prisma 7 moved it to `prisma.config.ts`).
- `prisma/dev.db` — SQLite database. Path resolved at runtime via `process.cwd() + "/prisma/dev.db"`.
- `prisma.config.ts` — holds the datasource URL for CLI commands.

**Models:**
- `Person` — unique name, owns many `SneezeRecord`s (cascade delete).
- `SneezeRecord` — one row per `(personId, date)` pair. `date` is stored as `"YYYY-MM-DD"` string (SQLite has no native date type). `mood` is a nullable string; valid values are the `value` fields from `src/lib/moods.ts`.
- `Settings` — singleton row with `id = "singleton"`, holds `dailyThreshold`.

### API routes (`src/app/api/`)

All routes use App Router `export async function GET/POST/PUT/DELETE` conventions.

| Route | Methods | Notes |
|---|---|---|
| `/api/people` | GET, POST | List / create person |
| `/api/people/[id]` | DELETE | Cascades to records |
| `/api/sneeze-records` | GET, POST | GET supports `?personId`, `?date`, `?startDate`, `?endDate`. POST does `upsert` on `(personId, today())`, incrementing `sneezeCount`. |
| `/api/sneeze-records/[id]` | PUT, DELETE | Update individual record fields |
| `/api/settings` | GET, PUT | Singleton row; GET auto-creates it if missing |
| `/api/export` | GET | Streams CSV; triggers browser download |

### Pages

- `src/app/page.tsx` — main tracker. Fetches people, today's records, and settings in parallel via `Promise.all`. Auto-refetches every 30 s. Sneeze increment is optimistic (local state updated immediately, then POST fires).
- `src/app/dashboard/page.tsx` — CRUD table. Fetches people and records together in a single `Promise.all` so the person dropdown in `RecordFormDialog` is always populated when the table appears.

### UI quirks

**Base UI Select display:** `SelectValue` from shadcn's Base UI Select does not reflect the `value` prop at mount in controlled mode — it only updates after interactive selection. Anywhere a Select's initial value must be visible in the trigger (edit dialogs, filter dropdowns), manually render the label from the data array instead of using `<SelectValue />`. See `RecordFormDialog.tsx` and `dashboard/page.tsx` for the pattern.

### Shared utilities

- `src/lib/date.ts` — `today()` returns `"YYYY-MM-DD"` via `toLocaleDateString("en-CA")` in the user's local timezone.
- `src/lib/moods.ts` — `MOODS` constant array and `moodEmoji(value)` helper. Mood values are uppercase strings: `"VERY_HAPPY"`, `"HAPPY"`, `"NEUTRAL"`, `"SAD"`, `"VERY_SAD"`.
