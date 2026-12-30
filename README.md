# Veyron

**One place to learn, build and keep track of things.**

Veyron is my personal platform. I built it to learn by making something I use myself, and to keep my projects, practice and daily tracking together instead of spread across different apps. It's in active development, and I'm its only user.

Live app: [algoarena.co.in](https://algoarena.co.in) (sign-in needed)

## What's inside

### Fitness
Where I track my diet and workouts.
- Meal plans built around calorie, protein, carb and fat targets, food preferences and allergies
- Log any food, even if it isn't in the plan. If it isn't in the food list, AI estimates its nutrition.
- Workouts, progress tracking and an AI coach

### Design
A whiteboard for the high-level design (HLD) and low-level design (LLD) of my projects, so I can see how each one fits together.
- Building blocks such as services, databases, queues, caches and classes, with numbered steps to show the flow
- Designs autosave to my account in the cloud, so I can open them from any device

### Code
Where I practise coding for learning and interview preparation.
- Problems, roadmaps and progress tracking
- An editor that runs Python in the browser and checks it against test cases
- Saved submissions, so I can look back at earlier attempts

### Career
Helps me run my job search.
- Finds jobs from company job boards and Gmail alerts, and scores each match using fixed rules and an LLM
- Drafts outreach emails. Nothing is sent without my approval, and I submit applications myself.
- A [Chrome extension](extensions/veyron-job-ingest/README.md) that saves a job from the page I'm viewing

### Todo
A simple list of things to do.

## How it fits together

```mermaid
flowchart LR
  Browser --> Web["Web app (this repo)<br/>Next.js"]
  Web -->|"/api/auth"| Auth["auth-service"]
  Web -->|"other /api routes"| API["services<br/>NestJS API and worker"]
  API --> Data[("PostgreSQL, MongoDB, Redis")]
  API --> LLM["LLM providers<br/>with fallback"]
```

| Repository | What it does |
|---|---|
| `thinktank_desktop` (this one) | Web app. It passes most `/api/*` requests to the services below. |
| [`services`](https://github.com/memohit18/services) | Main API and background jobs |
| [`auth-service`](https://github.com/memohit18/auth-service) | Sign-up, sign-in and tokens |

The repository still has the project's earlier name, ThinkTank.

**Built with:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Redux Toolkit (RTK Query), React Flow, Monaco Editor and Pyodide.

## Run it locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Settings go in `.env.local`:

| Variable | What it's for |
|---|---|
| `AUTH_API_URL` | Address of auth-service |
| `SERVICE_API_URL` | Address of the main API |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google sign-in |

If the two addresses aren't set, the app uses the **live** services, so set them when you want to work with local data.

## Checks

```bash
npm run lint
npm test
npm run build
npm run test:mobile   # Playwright, needs a build first
```

A push to `main` deploys the web app through GitHub Actions.

## How I build it

I build Veyron with AI coding tools, mainly Claude Code, along with Cursor and Grok Build. The rules they follow are in [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md).
