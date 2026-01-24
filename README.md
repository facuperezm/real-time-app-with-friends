# Empanadas App

**Real-time collaborative ordering for groups — no sign-up required.**

[![CI](https://github.com/facuperezm/real-time-app-with-friends/actions/workflows/ci.yml/badge.svg)](https://github.com/facuperezm/real-time-app-with-friends/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-Realtime-3FCF8E?logo=supabase&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-Runtime-f9f1e1?logo=bun&logoColor=black)

<br />

Ever tried coordinating a group food order over WhatsApp? Messages flying everywhere, someone always gets forgotten, and you end up with a mess of screenshots trying to tally it all up.

**Empanadas App** solves this. Create a room, share a 5-character code with friends, and everyone adds their order in real-time. No accounts, no passwords — just instant collaboration.

<br />

## Features

- **Instant Room Creation** — Generate a shareable 5-character code in one click
- **Real-time Sync** — See everyone's orders update live via WebSockets
- **Zero Authentication** — Join with just a code and your name
- **Custom Items** — Add room-specific options on the fly
- **Order Summary** — One-click copy of aggregated totals
- **Mobile-First** — Responsive design that works on any device

<br />

## Tech Stack

| Layer        | Technology                           | Why                                                     |
| ------------ | ------------------------------------ | ------------------------------------------------------- |
| **Frontend** | React 19, TypeScript, Tailwind CSS 4 | Modern React with type safety and utility-first styling |
| **Routing**  | TanStack Router                      | File-based, fully type-safe routes                      |
| **Backend**  | Supabase (PostgreSQL + Realtime)     | Managed database with built-in WebSocket subscriptions  |
| **Security** | Edge Functions + Row-Level Security  | Secure order updates without exposing direct DB access  |
| **Build**    | Vite 7                               | Sub-second HMR, optimized production builds             |
| **Testing**  | Playwright + Vitest                  | E2E browser tests + unit tests                          |
| **CI/CD**    | GitHub Actions                       | Automated lint, type-check, test, build pipeline        |
| **Lint**     | oxlint                               | Rust-based linter, 100x faster than ESLint              |

<br />

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (React SPA)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ TanStack    │  │ useRealtime │  │ Optimistic Updates +    │  │
│  │ Router      │  │ Hook        │  │ 500ms Debounce          │  │
│  └─────────────┘  └──────┬──────┘  └─────────────────────────┘  │
└──────────────────────────┼──────────────────────────────────────┘
                           │
              WebSocket    │    REST
           (Subscriptions) │  (Mutations)
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Supabase                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ Realtime    │  │ Edge        │  │ PostgreSQL + RLS        │  │
│  │ (WebSocket) │  │ Functions   │  │ (Row-Level Security)    │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

**Key patterns:**

- **Optimistic UI** — Updates appear instantly, then sync with server
- **Debounced mutations** — Batches rapid changes to reduce API calls
- **Server-side filtering** — Realtime subscriptions filter by `room_id` at the database level
- **Edge Function validation** — Order updates go through a secure function that verifies ownership

<br />

## Database Schema

```sql
rooms
├── id: UUID (PK)
├── code: VARCHAR(5) UNIQUE  -- e.g., "A3X7K"
├── created_at: TIMESTAMP
└── is_active: BOOLEAN

participants
├── id: UUID (PK)
├── room_id: UUID (FK → rooms)
├── name: VARCHAR(50)
├── is_creator: BOOLEAN
├── orders: JSONB           -- {"Carne": 2, "Pollo": 1}
└── created_at: TIMESTAMP

empanada_types
├── id: UUID (PK)
├── room_id: UUID (FK → rooms)
├── name: VARCHAR(50)
├── is_default: BOOLEAN
└── created_at: TIMESTAMP
```

<br />

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (latest)
- Supabase account (free tier works)

### Setup

```bash
# Clone the repository
git clone https://github.com/facuperezm/real-time-app-with-friends.git
cd real-time-app-with-friends

# Install dependencies
bun install

# Configure environment
cp .env.example .env
# Add your Supabase URL and anon key to .env

# Start development server
bun dev
```

### Environment Variables

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

<br />

## Testing

```bash
# Unit tests
bun test:unit

# E2E tests (requires built app)
bun run build && bun test:e2e

# E2E with UI
bun test:e2e:ui
```

### Test Coverage

| Suite                     | Scope                              |
| ------------------------- | ---------------------------------- |
| `room-creation.spec.ts`   | Create room flow, default items    |
| `join-room.spec.ts`       | Join with code, error handling     |
| `realtime-sync.spec.ts`   | Multi-browser simultaneous updates |
| `custom-empanada.spec.ts` | Adding custom item types           |
| `utils.test.ts`           | Code generation, utilities         |

<br />

## CI/CD Pipeline

```
Push/PR to main
     │
     ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    Lint     │ ──► │    Unit     │ ──► │    Build    │ ──► │    E2E      │
│  TypeCheck  │     │   Tests     │     │   + Cache   │     │   Tests     │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
```

- **Concurrency control** — Cancels in-progress runs for same branch
- **Artifact caching** — Build output shared between jobs
- **Failure reports** — Playwright traces uploaded on test failures

<br />

## Project Structure

```
src/
├── routes/              # File-based routing (TanStack Router)
│   ├── index.tsx        # Landing page
│   ├── crear.tsx        # Create room
│   ├── unirse.tsx       # Join room
│   └── sala.$codigo.tsx # Room view (dynamic route)
├── components/          # React components
├── hooks/               # Custom hooks (useRoom, useRealtime)
└── lib/                 # Supabase client, utilities, types

tests/
├── e2e/                 # Playwright browser tests
└── unit/                # Vitest unit tests

supabase/
├── migrations/          # Database migrations
└── functions/           # Edge functions
```

<br />

## Why These Technologies?

| Decision                              | Rationale                                                                                    |
| ------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Supabase over custom WebSocket**    | Managed infrastructure, built-in auth patterns, free tier generous enough for hobby projects |
| **TanStack Router over React Router** | Full type safety from routes to params, file-based routing reduces boilerplate               |
| **Vite over Next.js**                 | No SSR needed for this SPA, faster development feedback loop                                 |
| **oxlint over ESLint**                | 100x faster, catches the same issues, simpler config                                         |
| **Playwright over Cypress**           | Better multi-browser support, auto-waiting, built-in tracing                                 |
| **JSONB for orders**                  | Flexible schema, easy aggregation, no joins needed for order display                         |
| **Bun over pnpm/npm**                 | Faster installs, built-in test runner compatible with Vitest, simpler toolchain             |
