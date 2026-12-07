# Knowledge index: thinktank_desktop (Veyron, personal)

Project-specific knowledge for this repository. Read this first, then open only what the
task needs. Never load every file. Search by ID prefix (`F-`, `D-`, `L-`, `O-`) instead of
reading whole files.

Shared personal rules, learning policy and templates are not duplicated here. They live in
`../_shared-ai/` (path relative to the repository root), when present on this machine:
- Index: `../_shared-ai/KNOWLEDGE_INDEX.md`
- Policy for changing these files: `../_shared-ai/LEARNING_POLICY.md`
- Templates: `../_shared-ai/templates/`

## Files
| File | Holds | Read when |
|---|---|---|
| `PROJECT_FACTS.md` | Verified repository facts with evidence paths | Need detail beyond `CLAUDE.md` |
| `DECISIONS.md` | Decisions (`D-###`) | Changing architecture, auth, data flow or tooling |
| `OPEN_ITEMS.md` | Unresolved items (`O-###`) | Touching a listed area, or planning |
| `SESSION_HANDOFF.md` | Unfinished-session state | User asks to continue or resume |
| `LEARNING_LOG.md` | Approved repository lessons (`L-###`) | A similar problem recurs |

## Routing by task
- Frontend UI / state: `PROJECT_FACTS.md` § Frontend, § Data layer
- Auth, protected routes, security review: `PROJECT_FACTS.md` § Auth; `OPEN_ITEMS.md`
- New API path: `PROJECT_FACTS.md` § Proxy
- Testing / verification: `PROJECT_FACTS.md` § Tooling; `OPEN_ITEMS.md`
- Chrome extension: `PROJECT_FACTS.md` § Extension
