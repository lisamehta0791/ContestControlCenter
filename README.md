# CodeChef Contest Control Center

A responsive, real-time dashboard for organizing and monitoring a competitive programming contest. Built with React 19 + Next.js 15, entirely on mock data — no backend required.

## 🔗 Deployment Link

> _Add your Vercel URL here after deploying, e.g.: https://contest-control-center-black.vercel.app

---

## 📸 Screenshots

### Dashboard
![Dashboard](./public/screenshots/dashboard.png)

### Participants
![Participants](./public/screenshots/participants.png)

### Submissions
![Submissions](./public/screenshots/submissions.png)

### Leaderboard
![Leaderboard](./public/screenshots/leaderboard.png)

---

## 🛠 Tech Stack

| Tool | Purpose |
|------|---------|
| **React 19** | UI library |
| **Next.js 15** (App Router) | Framework + routing |
| **TypeScript** | Full type safety |
| **Tailwind CSS 4** | Utility-first styling |
| **@base-ui/react** | Headless accessible primitives (Select, etc.) |
| **class-variance-authority** | Component variant system |
| **tailwind-merge** | Safe Tailwind class merging |
| **lucide-react** | Icon library |
| **React Context API** | Global state management |

No backend. No database. All data is generated client-side via `lib/mock-data.ts`.

---

## ⚙️ Project Setup Instructions

### Prerequisites
- **Node.js 18+** — verify with `node -v`
- **npm** (ships with Node) — or `pnpm`/`yarn` if you prefer; a `pnpm-lock.yaml` is committed for that path

### Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME

# 2. Install dependencies
npm install
# or: pnpm install

# 3. Start the dev server
npm run dev
# or: pnpm dev

# 4. Open in browser
# http://localhost:3000
```

### Production Build

```bash
npm run build
npm start
```

---

## 📁 Folder Structure Explanation

```
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout (ThemeProvider + ContestProvider)
│   ├── page.tsx                  # Dashboard  →  /
│   ├── participants/page.tsx     # Participants  →  /participants
│   ├── submissions/page.tsx      # Submissions  →  /submissions
│   ├── leaderboard/page.tsx      # Leaderboard  →  /leaderboard
│   └── globals.css               # Tailwind base styles + design tokens
│
├── components/
│   ├── dashboard/                # Stats cards, progress bar, problems overview, activity feed
│   ├── participants/             # Participants table + multi-level filters
│   ├── submissions/              # Submissions table, filters, rejudge modal
│   ├── leaderboard/              # Podium, ranked table, freeze toggle
│   ├── header.tsx                # Top bar (contest name, countdown, theme toggle)
│   ├── sidebar.tsx               # Navigation sidebar
│   ├── page-layout.tsx           # Shared chrome (sidebar + header wrapper)
│   └── ui/                       # Reusable primitives: Button, Card, Badge, Input,
│                                 #   Select, Pagination, Skeleton
│
├── hooks/
│   ├── use-contest.ts            # useContest() — reads from ContestContext
│   └── use-theme.ts              # useTheme() — reads from ThemeContext
│
├── lib/
│   ├── types.ts                  # TypeScript domain models (Participant, Submission, etc.)
│   ├── mock-data.ts              # Mock data generator (120 participants, 10 problems)
│   ├── contest-context.tsx       # Global state provider — single source of truth
│   ├── theme-context.tsx         # Dark/light mode provider (localStorage persisted)
│   ├── utils-contest.ts          # Leaderboard calc, filtering, sorting, pagination
│   ├── csv-export.ts             # CSV download helpers
│   ├── constants.ts              # Institutions, countries, languages, contest times
│   └── utils.ts                  # cn() class merge utility
│
└── public/                       # Static assets (icons, screenshots)
```

Each route is a thin page component that renders a `*-content.tsx` — keeping `app/` free of business logic.

---

## 🧠 State Management Approach

**React Context API** — two providers mounted once in `app/layout.tsx`:

### ContestProvider (`lib/contest-context.tsx`)
The **single source of truth** for all contest data:
- `participants` — full list with ranks, scores, penalty times
- `submissions` — all submissions (grows live via `setInterval`)
- `problems` — the 10 contest problems
- `activities` — event feed (newest first, capped at 100)
- `contestMode` — freeze state + frozen leaderboard snapshot
- `rejudgeHistory` — stack of previous verdicts for undo

Every page reads from and writes to this one provider via `useContest()`. This is what keeps freeze state, rejudges, and the leaderboard in sync across all four pages without any prop drilling.

### ThemeProvider (`lib/theme-context.tsx`)
Dark/light mode toggle, read from and persisted to `localStorage`.

**Why Context over Redux/Zustand?** The state shape is small and mutations are few (new submission, rejudge, freeze/unfreeze). `useState` + `useCallback` inside one provider is less boilerplate and easier to trace than wiring up slices for the same effect.

---

## 🔄 Data Flow Explanation

```
getInitialData()
    │
    ▼
ContestProvider mounts
    ├── setProblems(10 problems)
    ├── setSubmissions(~2400 initial submissions)
    └── setParticipants(recalculateLeaderboard(...))
                │
                ▼
         Ranks derived from submissions
         (problems solved → penalty → points)

setInterval (every 2–5s)
    └── new Submission pushed to setSubmissions()
              │
              ▼
         useEffect([submissions]) fires
              └── recalculateLeaderboard(prev, submissions, problems)
                        └── setParticipants(sorted + re-ranked)
                                  │
                              All pages re-render via useContest()
```

**Freeze Mode:**
- Toggle ON → snapshot current `participants` into `contestMode.frozenLeaderboardSnapshot`
- Submissions keep flowing + recalculation keeps running internally
- Leaderboard page renders the snapshot, not live data
- Toggle OFF → clear snapshot → live ranking shown immediately

**Rejudge + Undo:**
- Select a submission → pick new verdict + points → `rejudgeSubmission()` called
- Updates that submission's verdict, saves original to `rejudgeHistory`
- `useEffect([submissions])` fires → leaderboard recalculated
- "Undo Rejudge" button (visible on Submissions page when history exists) pops the last entry and reverts the submission

**Filtering / Sorting / Pagination:**
- All local `useState` — narrows what's *displayed*, never mutates global state
- Multiple filters compose with AND logic (rank range + institution + search all apply together)
- Computed with `useMemo` so re-render only when source data or filters change

---

## ✅ Features Implemented

### Core Features (7 / 7)

| # | Feature | Details |
|---|---------|---------|
| 1 | **Contest Overview Dashboard** | Stats cards: total participants, problems, submissions, accepted, rejected; contest status badge; countdown timer; progress bar |
| 2 | **Recent Activities Feed** | Participant joins, submissions, rejudges, freeze/unfreeze — reverse chronological, capped at 100 |
| 3 | **Contest Progress Overview** | Time elapsed bar + submission verdict breakdown bar |
| 4 | **Participant Management** | Sortable, paginated table; search by name/institution/country; multi-level filters: rank range, problems-solved range, institution, country — all composable |
| 5 | **Submission Monitoring** | Full table with live updates; filter by verdict / problem / participant; search; verdict badges |
| 6 | **Dynamic Leaderboard** | Rank, name, institution, points, problems solved, penalty time, accuracy; podium for top 3; auto-recalculates every time submissions change |
| 7 | **Contest Freeze Mode** | Freeze button on Leaderboard page; submissions keep flowing; leaderboard locked to snapshot; unfreeze reveals updated ranking |
| 8 | **Rejudge System** | Rejudge button on each submission row; modal to pick new verdict + points; automatic score + rank recalculation; propagates to all pages |
| 9 | **Activity Feed** | All event types logged; displayed in reverse chronological order; capped at 100 entries |

### Bonus Features

| Feature | Status | Where |
|---------|--------|-------|
| Dark / Light Mode | ✅ | Header toggle (☀️/🌙), persisted to `localStorage` |
| Export Leaderboard as CSV | ✅ | Leaderboard page → Export CSV button |
| Export Participants as CSV | ✅ | Participants page → Export CSV button |
| Export Submissions as CSV | ✅ | Submissions page → Export CSV button |
| Undo Last Rejudge | ✅ | Submissions page → "Undo Rejudge" button (appears after any rejudge) |

---

## 📌 Assumptions Made

1. **No backend** — all participants, problems, submissions, and activities are generated client-side and held in memory for the session.
2. **"Real-time" = client-side interval** — a `setInterval` synthesizes new submissions every 2–5 seconds since there is no WebSocket or live API.
3. **ICPC-style penalty** — simplified model: 20 min per wrong attempt on a solved problem + minutes from contest start to accepted submission. Good enough to demonstrate dynamic ranking.
4. **Freeze only locks the Leaderboard view** — per the spec, the Submission Monitoring table always shows live submissions even during freeze.
5. **Page refresh resets contest data** — only theme preference is persisted (to `localStorage`). Contest state (submissions, participants, rejudges) is in-memory only.
6. **Contest is "always Live"** — start time is set to 90 minutes ago, end time to 90 minutes from now, computed at module load, so the demo always shows a running contest with a real countdown.