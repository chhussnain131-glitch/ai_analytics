# AI Analytic Report

A real-time AI customer analytics dashboard that uses webcam face detection to identify customer age and gender, logs every detection to a database, and shows live retail footfall analytics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/analytics run dev` — run the frontend (port 19193)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS v4, shadcn/ui, Recharts, face-api.js (@vladmandic/face-api)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/db/src/schema/footfall.ts` — DB schema for footfall_logs table
- `artifacts/api-server/src/routes/footfall.ts` — API route handlers for footfall endpoints
- `artifacts/analytics/src/hooks/useFaceDetection.ts` — face-api.js camera + detection hook
- `artifacts/analytics/src/pages/` — Dashboard, Analytics, Logs pages
- `artifacts/analytics/public/models/` — face-api.js model files (age_gender + tiny_face_detector)

## Architecture decisions

- Face detection runs entirely in the browser using face-api.js — no server-side vision processing
- TensorFlow.js backend: tries WebGL first, falls back to CPU for environments without GPU
- Each new face appearance triggers a POST to `/api/footfall/logs` (debounced to 3s to avoid double-counting)
- Seeded 30 sample detections so analytics charts have data on first load
- Analytics summary auto-refreshes every 5 seconds via React Query `refetchInterval`

## Product

- **Live Dashboard**: Camera feed with real-time face detection, status badge (NO FACE / ACTIVE TARGET), demographic stats (total footfall, gender split, average age)
- **Analytics**: 24-hour timeline chart, age group bar chart, gender donut chart
- **Logs**: Scrollable table of all detection events

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Camera access requires HTTPS or localhost — won't work in the Replit preview iframe (expected)
- AI model files must be present in `artifacts/analytics/public/models/` — they are not committed (binary)
- After schema changes, run `pnpm run typecheck:libs` before leaf artifact typechecks to refresh declarations
- The `dark` class must be applied to `document.documentElement` in `main.tsx` for the dark theme to activate

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
