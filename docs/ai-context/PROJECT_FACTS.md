# Project facts: thinktank_desktop

Verified 2026-12-07 at commit `9d10894` by read-only discovery, unless an entry says otherwise.
Facts only. Assumptions and recommendations belong in `OPEN_ITEMS.md` or `DECISIONS.md`.
When a file cited as evidence changes, re-check the facts that cite it.

## Stack
| ID | Fact | Evidence |
|---|---|---|
| F-001 | Next.js 16.2.9; React and react-dom 19.2.4 | `package.json` |
| F-002 | TypeScript with `strict`; import alias `@/*` → `src/*` | `tsconfig.json` |
| F-003 | Tailwind CSS 4 via `@tailwindcss/postcss` | `package.json`, `postcss.config.mjs` |
| F-004 | Redux Toolkit with react-redux; zod 4; react-hook-form | `package.json` |
| F-005 | npm, with a committed lockfile | `package-lock.json` |

## Proxy
| ID | Fact | Evidence |
|---|---|---|
| F-010 | `proxy.ts` rewrites matched `/api/*` requests to targets in `proxyRoutes`, adding a `Bearer` token from the cookie when no `Authorization` header is present | `src/proxy.ts`, `src/lib/proxy/config.ts` |
| F-011 | The proxy runs only on paths listed in `config.matcher` | `src/proxy.ts` |
| F-012 | Local route handlers exist: `code/session`, `problems/[slug]`, `problems/[slug]/solution`, `problems/mappings` | `src/app/api/` |
| F-013 | `src/app/api/auth/[...path]` is an empty folder (local working tree; git does not track empty folders) | folder listing |

## Auth
| ID | Fact | Evidence |
|---|---|---|
| F-020 | Server-side redirect to login happens when a path is in `protectedRoutes`, matched by `config.matcher`, and has no valid session | `src/lib/auth/routeGuard.ts`, `src/proxy.ts` |
| F-021 | A client-side session check, with one refresh retry, wraps protected pages | `src/app/(protected)/layout.tsx` |
| F-022 | JWTs are decoded and only `exp` is checked (5 s skew); a refresh token without a decodable `exp` is treated as present | `src/lib/auth/token.ts` |
| F-023 | `code/session` reads the user from decoded, unverified token claims and returns mostly static data | `src/app/api/code/session/route.ts`, `src/lib/auth/requestAuth.ts` |

## Data layer
| ID | Fact | Evidence |
|---|---|---|
| F-030 | RTK Query `apiSlice` uses `baseUrl: '/api'` and refreshes tokens in its base query | `src/lib/services/apiSlice.ts` |
| F-031 | `*.service.ts` files build requests; `*Api.ts` files define endpoints; 26 of 27 `*Api.ts` files call `injectEndpoints` | `src/lib/services/` |

## Frontend
| ID | Fact | Evidence |
|---|---|---|
| F-040 | Pages live in `src/app/(protected)/<module>/`; UI in `src/components/<module>/` | `src/` tree |
| F-041 | COOP header `same-origin-allow-popups`; HEIC packages are server-external; one remote image host is allowlisted | `next.config.ts` |

## Tooling
| ID | Fact | Evidence |
|---|---|---|
| F-050 | npm scripts: `dev`, `dev:clean`, `build`, `start`, `lint` | `package.json` |
| F-051 | ESLint 9 flat config extending core-web-vitals and typescript | `eslint.config.mjs` |
| F-052 | No test framework or test files were found during discovery | `package.json`, `node_modules/.bin` (local install), file search |
| F-053 | No CI or Prettier configuration was found at the repository root | root listing |
| F-054 | Version-matched Next.js docs are bundled with the installed package | `node_modules/next/dist/docs/` (local install), `AGENTS.md` |

## Extension
| ID | Fact | Evidence |
|---|---|---|
| F-060 | A Chrome MV3 extension lives in this repository; its README describes pasting an access token manually | `extensions/veyron-job-ingest/manifest.json`, `extensions/veyron-job-ingest/README.md` |

## Repo
| ID | Fact | Evidence |
|---|---|---|
| F-070 | `README.md` is the create-next-app boilerplate | `README.md` |
| F-071 | A Cursor rule forbids reading `.env*` files | `.cursor/rules/no-env-access.mdc` |
