# React Chart NestJS — Product Catalog Dashboard

![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?logo=redux&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-0.3-FE0803)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/live-demo-2ea44f)](https://chart-nest-demo.vercel.app)

🔗 **Live demo:** https://chart-nest-demo.vercel.app

![Product catalog dashboard with KPI cards and charts](docs/assets/demo.jpg)

Full-stack TypeScript product-catalog dashboard combining a **React 18 + Redux Toolkit + Chart.js** frontend with a **NestJS 12 (ESM) + TypeORM 0.3 + PostgreSQL** REST API, structured to deploy as a single **Vercel** project (static SPA + single Node.js serverless function backed by Neon Postgres).

> **Project history:** Originally scaffolded in May 2022 as a NestJS + CRA learning starter; completed in 2026 with PostgreSQL persistence, SQL analytics, deterministic seeding, public-demo guardrails, interactive Chart.js views, and single-project Vercel deployment, then upgraded on the backend to NestJS 12 native ESM, TypeORM 0.3 with locked migrations, and Vitest.

## Features

- **Interactive catalog dashboard (`frontend/`)**:
  - KPI summary cards for total products, total units in stock, and total stock value.
  - **Products by brand** bar chart and **Stock value by category** doughnut chart powered by `chart.js` and `react-chartjs-2`.
  - Validated **Add product** form and responsive product table where visitor-created rows can be deleted and seed rows are marked read-only.
  - Redux Toolkit async thunks using native `fetch`, cold-start loading indicator, error handling, and mobile-friendly layout down to `375px`.
- **NestJS 12 ESM REST API (`backend/`)**:
  - PostgreSQL persistence via `pg` and TypeORM 0.3 (`brand`, `category`, and `product` tables) configured solely via `DATABASE_URL` with strict SSL on remote hosts.
  - Idempotent baseline migration (`InitialCatalogSchema`) executed automatically at startup inside a PostgreSQL transaction advisory lock before seeding (`DB_MIGRATE` defaults to enabled; `DB_SYNC` defaults to off and is only enabled when set to `true`).
  - Full CRUD endpoints under `/api` with `ParseIntPipe`, global `ValidationPipe` (`whitelist: true`, no implicit type conversion), and proper HTTP status codes (`400`, `403`, `404`, `409`).
  - SQL-aggregated `GET /api/stats` endpoint including brands and categories with zero products.
  - Deterministic startup seeding (6 fictional brands, 5 categories, 40 products) protected by a PostgreSQL transaction advisory lock for safe concurrent cold starts.
  - Read-only protection on seed records (`PATCH`/`DELETE` return `403`) and optional `DEMO_MODE=true` safeguards (automatic TTL expiry of visitor rows, `MAX_PRODUCTS` eviction of oldest visitor products, and a cap of 20 visitor brands and 20 visitor categories).
  - Swagger UI served at `/api/docs` during local development and omitted in the serverless entrypoint.
  - Tested with Vitest 5 (`unplugin-swc`) and linted with ESLint 10 flat config.
- **Single-project Vercel deployment (`api/index.js` + `vercel.json`)**:
  - Serves the static Vite build from `frontend/build` and rewrites `/api/(.*)` to the single CommonJS serverless handler `api/index.js`, which dynamically imports the compiled ESM `backend/dist/serverless.js` bundle and caches the initialized NestJS instance across warm invocations.

## Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (Vite · React 18 · Redux Toolkit · Chart.js)"]
        UI["Dashboard UI<br/>KPIs · Charts · Form · Table"]
        STORE["Redux Store<br/>catalogSlice + async thunks"]
        UI <--> STORE
    end

    subgraph Serverless["Vercel Project Root"]
        ENTRY["api/index.js<br/>(rewrites /api/*)"]
        NEST["NestJS 12 ESM App<br/>backend/dist/serverless.js"]
        ENTRY --> NEST
    end

    subgraph DB["PostgreSQL (Neon / Local Docker)"]
        PG[("brand · category · product")]
    end

    STORE -->|"/api/*"| ENTRY
    NEST -->|"TypeORM 0.3 + pg (pool max 3)"| PG
```

## API endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Health check (`{ "status": "ok" }`) |
| `GET` | `/api/stats` | SQL-computed `productsByBrand`, `stockValueByCategory`, and `totals` |
| `POST` | `/api/brand` | Create a brand (`201`; `409` on duplicate or demo cap) |
| `GET` | `/api/brand` | List all brands |
| `GET` | `/api/brand/:id` | Get a brand by ID |
| `PATCH` | `/api/brand/:id` | Update a visitor brand (`403` on seed rows) |
| `DELETE` | `/api/brand/:id` | Delete a visitor brand (`403` on seed rows, `409` if referenced by products) |
| `POST` | `/api/category` | Create a category (`201`; `409` on duplicate or demo cap) |
| `GET` | `/api/category` | List all categories |
| `GET` | `/api/category/:id` | Get a category by ID |
| `PATCH` | `/api/category/:id` | Update a visitor category (`403` on seed rows) |
| `DELETE` | `/api/category/:id` | Delete a visitor category (`403` on seed rows, `409` if referenced by products) |
| `POST` | `/api/product` | Create a product (`brandId`, `categoryId`, `name`, `price`, `stock`) |
| `GET` | `/api/product` | List all products with nested `brand`, `category`, and `readOnly` |
| `GET` | `/api/product/:id` | Get a product by ID |
| `PATCH` | `/api/product/:id` | Update a visitor product (`403` on seed rows) |
| `DELETE` | `/api/product/:id` | Delete a visitor product (`403` on seed rows) |
| `GET` | `/api/docs` | Swagger UI (local `npm run start:dev` / `start:prod` only) |

## Getting started (local development)

### Prerequisites

- Node.js 22.12+ and npm
- Docker and Docker Compose (for local PostgreSQL 17)

### 1. Start PostgreSQL with Docker Compose

Set `POSTGRES_PASSWORD` in your shell or a root `.env` file (see `.env.example`), then start PostgreSQL:

```bash
export POSTGRES_PASSWORD=your_local_password
docker compose up -d
```

### 2. Configure environment variables

Copy `.env.example` to `backend/.env` (or export variables in your shell) and point `DATABASE_URL` at your local Postgres container:

```env
DATABASE_URL=postgresql://chartapp:your_local_password@localhost:5432/chartapp
DB_SYNC=false
DB_MIGRATE=true
DEMO_MODE=true
MAX_PRODUCTS=100
DEMO_TTL_HOURS=24
```

- `DB_SYNC`: off by default; only `DB_SYNC=true` enables TypeORM `synchronize`.
- `DB_MIGRATE`: on by default; set `DB_MIGRATE=false` to skip running pending migrations on startup.

### 3. Install and run the backend

```bash
npm ci --prefix backend
npm run start:dev --prefix backend
```

The API listens on `http://localhost:3000/api` and Swagger UI is available at `http://localhost:3000/api/docs`.

### 4. Install and run the frontend

Run the Vite dev server on port `3001` (`frontend/vite.config.ts` proxies `/api` requests to `http://localhost:3000`):

```bash
npm ci --prefix frontend
npm run dev --prefix frontend
```

`npm start --prefix frontend` is an alias for `npm run dev`. To point the frontend at a different API base URL, set `REACT_APP_API_URL` (it defaults to `/api`; Vite is configured to expose both `VITE_` and `REACT_APP_` environment variables).

## Deploying to Vercel

1. Provision a PostgreSQL database (for example on [Neon](https://neon.tech/)).
2. Import this repository as a **single Vercel project** using the repository root (Vercel reads `vercel.json` automatically).
3. Configure the following environment variables in Vercel Project Settings:
   - `DATABASE_URL`: PostgreSQL connection string with SSL enabled (e.g. `postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require`)
   - `DB_MIGRATE`: optional, default `true` (runs idempotent startup migrations inside an advisory lock; set `false` to disable)
   - `DB_SYNC`: optional, default `false` (only `true` enables TypeORM `synchronize`; keep unset or `false` in production)
   - `DEMO_MODE`: `true` (optional; enables public-demo TTL cleanup and caps)
   - `MAX_PRODUCTS`: `100` (optional; default `100`)
   - `DEMO_TTL_HOURS`: `24` (optional; default `24`)
4. Deploy. `vercel.json` runs `npm ci` in both packages, builds `backend` then `frontend`, serves `frontend/build`, and routes `/api/*` to `api/index.js`.

## Testing and builds

```bash
# Backend typecheck, lint, and unit tests (no database required)
npm run typecheck --prefix backend
npm run lint --prefix backend
npm test --prefix backend

# Backend production build
npm run build --prefix backend

# Backend e2e tests (WARNING: drops and recreates the public schema!
# Always use a separate throwaway local database, NEVER your dev database.)
# once: create the throwaway database in the docker compose container
docker exec react-chart-nestjs-db createdb -U chartapp catalog_test
TEST_DATABASE_URL=postgresql://chartapp:$POSTGRES_PASSWORD@localhost:5432/catalog_test npm run test:e2e --prefix backend

# Backend serverless smoke test (after building)
TEST_DATABASE_URL=postgresql://chartapp:$POSTGRES_PASSWORD@localhost:5432/catalog_test node --no-experimental-require-module backend/test/serverless-smoke.mjs

# Frontend unit/component tests (Vitest)
npm test --prefix frontend

# Frontend typecheck and production build (Vite)
npm run build --prefix frontend
```

Continuous integration runs on pushes to `main` and pull requests via [`.github/workflows/ci.yml`](.github/workflows/ci.yml), running both the backend and frontend checks on Node 22.

## Project structure

```text
React_Chart_Nest_JS/
├── .github/workflows/ci.yml      # GitHub Actions CI for backend and frontend
├── api/
│   └── index.js                  # Vercel serverless CommonJS entrypoint (/api/* -> dynamic ESM import)
├── backend/                      # NestJS 12 (ESM) + TypeORM 0.3 + PostgreSQL REST API
│   └── src/
│       ├── app.factory.ts        # Shared NestJS app setup (prefix, ValidationPipe, optional Swagger)
│       ├── app.module.ts         # Root module with ConfigModule + TypeORM DataSource & locked migrations
│       ├── main.ts               # Local HTTP server (port 3000, Swagger at /api/docs)
│       ├── serverless.ts         # Cached Express ESM handler for Vercel serverless invocations
│       ├── database/             # DATABASE_URL, SSL, DB_SYNC & DB_MIGRATE configuration helper
│       ├── migrations/           # Idempotent InitialCatalogSchema baseline & advisory-locked runner
│       ├── demo/                 # DEMO_MODE TTL expiry and cap enforcement
│       ├── seed/                 # Deterministic 6-brand / 5-category / 40-product seed
│       ├── stats/                # SQL-aggregated /api/stats endpoint
│       ├── brand/                # Brand entity, DTOs, controller, service, Vitest specs
│       ├── category/             # Category entity, DTOs, controller, service, Vitest specs
│       └── product/              # Product entity, DTOs, controller, service, Vitest specs
├── frontend/                     # Vite + React 18 + Redux Toolkit + Chart.js dashboard
│   └── src/
│       ├── app/                  # Redux store and typed hooks
│       ├── components/           # DemoNotice, KpiCards, CatalogCharts, AddProductForm, ProductTable
│       └── features/catalog/     # API client, Redux slice, types, unit specs
├── docker-compose.yml            # Local PostgreSQL 17 service with named volume
├── vercel.json                   # Single-project Vercel build & /api rewrite config
├── .vercelignore                 # Files excluded from Vercel uploads
└── .env.example                  # Example environment variables
```

## License

[MIT](LICENSE) © 2022 Edgar Benedetto
