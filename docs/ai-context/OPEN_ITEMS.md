# Open items: thinktank_desktop

Unresolved questions, risks and recommendations found during discovery on 2026-12-07
(commit `9d10894`). These are not facts or decisions. Mark an item `resolved` with the date
instead of deleting it.

| ID | Status | Item | Decision needed | Evidence |
|---|---|---|---|---|
| O-001 | open | `src/app/(protected)/architecture`, `meal` and `workout` are empty, untracked folders with no `page.tsx`, and are not in `protectedRoutes` or `config.matcher` | Remove them, or keep as placeholders (pages added there would get only the client-side layout check unless server-side entries are added) | folder listing, `src/lib/auth/routeGuard.ts`, `src/proxy.ts` |
| O-002 | open | Type check, lint and build have not been run, so their pass/fail status is unknown | When to run them and whether to add a type-check script | none run |
| O-003 | open | No automated tests were found | Whether and how to introduce a test strategy | F-052 |
| O-004 | open | `code/session` trusts unverified JWT claims | Keep, remove, or move this logic to the trusted backend | F-023 |
| O-005 | open | `src/app/api/auth/[...path]` is an empty folder | Confirm it is a leftover and whether to remove it | F-013 |
| O-006 | open | This repository does not document where the proxied backend lives or how it is deployed | Where to record that information | `src/lib/proxy/config.ts` |
| O-007 | open | There is no project-specific README | Whether to write one | F-070 |
