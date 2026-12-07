@AGENTS.md

# thinktank_desktop

Primarily a Next.js 16 (App Router) + React 19 + TypeScript frontend acting as a
backend-for-frontend proxy. Most `/api/*` requests are rewritten by `src/proxy.ts` to
external services listed in `src/lib/proxy/config.ts`. Some local route handlers also
exist under `src/app/api/` (`code/session`, `problems/*`).

## Commands
- Dev: `npm run dev` (`npm run dev:clean` clears `.next`)
- Lint: `npm run lint`
- Build: `npm run build`
- Type check: no script exists. `npx tsc --noEmit` is a candidate but has not been run.
- No test framework was found during discovery.

## Where things live
- Pages: `src/app/(protected)/<module>/**/page.tsx`; UI: `src/components/<module>/`
- API calls: `src/lib/services/<x>.service.ts` (request builders) + `<x>Api.ts`
  (RTK Query endpoints injected into `apiSlice.ts`); hooks in `src/hooks/`
- New proxied `/api/<prefix>`: add to `proxyRoutes` (`src/lib/proxy/config.ts`)
  and `config.matcher` (`src/proxy.ts`)
- Protected route changes: inspect both `src/lib/auth/routeGuard.ts` (`protectedRoutes`)
  and `src/proxy.ts` (`config.matcher`), and verify the actual authentication behaviour.
  The server-side redirect only applies to paths in both lists; `src/app/(protected)/layout.tsx`
  adds a separate client-side session check.

## Security
- Never read or quote `.env*` files (`.cursor/rules/no-env-access.mdc`).
- `src/lib/auth/token.ts` decodes JWTs and checks `exp` only. Frontend JWT decoding is not
  signature verification and must never be treated as authorization. Authorization
  decisions belong to the trusted backend.

## Other
- `extensions/veyron-job-ingest/` is a separate Chrome MV3 extension.

## Project knowledge
Project context: `docs/ai-context/KNOWLEDGE_INDEX.md`. Shared personal rules and templates,
when present: `../_shared-ai/KNOWLEDGE_INDEX.md`. Open only what the task needs.
