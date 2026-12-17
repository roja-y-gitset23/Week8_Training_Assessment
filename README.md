# Week 8 Assessment: React and API Integration

Four standalone tasks around an order operations dashboard. Each runs on its own.

| Task | Topic | Folder |
|---|---|---|
| 1 | Modular UI, state and custom hooks | `task1-modular-ui-hooks` |
| 2 | API service layer, server state and performance | `task2-api-state-performance` |
| 3 | Backend integration, auth, uploads and real-time | `task3-backend-realtime` |
| 4 | API resilience, testing and production build | `task4-resilience-testing` |

## Prerequisites

- Node.js 22 LTS or newer, with npm
- Chrome with the React Developer Tools extension (Task 2)

Run one task at a time, because the tasks share ports 5173 (client) and 4000 (server).

## Folder Structure

```
week8_Assessment_Enterprise Integrations/
├── README.md
├── task1-modular-ui-hooks/
│   ├── mock/api.js
│   ├── screenshots/
│   └── src/
│       ├── components/   Header, Footer, Card, Badge, Spinner,
│       │                 OrderList, OrderSummary, OrderTracker
│       └── hooks/        useFetch, useDebounce, useLocalStorage
├── task2-api-state-performance/
│   ├── mock/api.js
│   ├── screenshots/
│   └── src/
│       ├── services/api.js
│       ├── query/        queryClient.js, orders.js
│       └── components/   ErrorBoundary, CrashWidget, OrderStats,
│                         OrderPanel, PerfTable, VirtualList, Modal
├── task3-backend-realtime/
│   ├── server/           server.js
│   ├── screenshots/
│   └── client/src/
│       ├── services/api.js
│       ├── hooks/useLiveOrders.js
│       └── components/   HealthBanner, AuthForm, ItemsTable, Uploader
└── task4-resilience-testing/
    ├── docs/             api-contract.md, retrospective.md
    ├── server/           server.js
    ├── screenshots/
    └── client/src/
        ├── api.js, errors.js, App.jsx, Orders.jsx
        ├── mocks/handlers.js
        └── test/app.test.jsx
```

## Task 1: Modular UI and Custom Hooks

**Features:** reusable components with CSS Modules, Order Triage Tracker with filters and validation, debounced search, request abort, `useRef`, and three custom hooks.

```powershell
cd task1-modular-ui-hooks
npm install
npm run dev
```

**Expected output**
- `GET /orders?q=delay -> 200 OK (debounced 400ms | previous request aborted)`
- 8 order cards: total 8, active 5, completed 3

## Task 2: API Layer, State and Performance

**Features:** Axios service with error interceptors, TanStack Query, optimistic update with rollback, 1,000-row table with memoization, ErrorBoundary, portal modal, 5,000-item virtualized list.

```powershell
cd task2-api-state-performance
npm install
npm run dev
```

**Expected output**
- `PATCH /orders/5 (500) -> Optimistic change rolled back`
- Profiler: rows re-render before memoization and not after (timings vary by machine)
- A widget crash is isolated and the list scrolls smoothly

## Task 3: Backend Integration and Real-Time

**Features:** register, login and logout, 401 refresh queue, server-side pagination, file upload with progress and cancel, live updates over WebSocket (socket.io).

Before the first run, create `server/.env` with `ACCESS_SECRET`, `REFRESH_SECRET` and `CLIENT_ORIGIN=http://localhost:5173`.

```powershell
# Terminal 1
cd task3-backend-realtime/server
npm install
npm start
# Terminal 2
cd task3-backend-realtime/client
npm install
npm run dev
```

**Expected output**
- `GET /api/health -> 200 OK { status: 'ok', db: 'connected' }`
- Expired token (401), then refresh and retry of queued requests
- Valid file uploads to 100% and `.exe` is blocked before any request
- Live order events merge with 0 duplicates

## Task 4: Resilience, Testing and Production

**Features:** backoff retries for 502/503, 429 cooldown, idempotent POSTs, unified error messages, MSW and Vitest tests, HTTPS preview build.

Before the first run, copy `server/.env.example` to `server/.env` and set `JWT_SECRET`, `ALLOWED_ORIGINS=http://localhost:5173,https://localhost:4173` and `DEMO_FAILURES=true`.

```powershell
# Terminal 1
cd task4-resilience-testing/server
npm install
npm start
# Terminal 2
cd task4-resilience-testing/client
npm install
npm test
npm run dev
```

Production check: `npm run build`, then `npm run preview` and open https://localhost:4173.

Demo login: `demo@test.com` / `password123`

**Expected output**
- `GET /api/orders (503) -> Retried 2x -> 200 OK`
- `POST (429) -> Cooldown 30s`
- A double-click on Pay sends one request with one `Idempotency-Key`
- All tests pass without a running server

## Key Concepts

| Topic | Summary |
|---|---|
| CORS vs proxy | CORS is enforced by the browser; the dev proxy makes calls same-origin |
| JWT storage | Access token in memory, refresh token in an httpOnly cookie |
| Optimistic UI | Update first, roll back if the request fails |
| WebSocket cleanup | Remove listeners and disconnect on unmount |
| 401 queue | Parallel requests wait for one refresh, then retry |

## Known Limitations

- Data is mock or in-memory and resets when the server restarts.
- The Task 4 preview uses a self-signed certificate and the Vite proxy.

## Screenshots

Each task keeps its evidence in its own `screenshots/` folder.