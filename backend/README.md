# Product Catalog Backend

NestJS 12 (native ESM) + TypeORM 0.3 + PostgreSQL REST API for the Product Catalog Dashboard.

## Requirements

- Node.js `>= 22.12.0`
- PostgreSQL 17 (or compatible)

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | *(required)* | PostgreSQL connection string. Strict SSL is enforced on non-local hosts. |
| `DB_MIGRATE` | `true` | Runs pending TypeORM migrations inside an advisory-locked transaction at startup unless set to `false`. |
| `DB_SYNC` | `false` | TypeORM `synchronize`. Off by default; only `DB_SYNC=true` enables it. |
| `DEMO_MODE` | `false` | Enables visitor TTL cleanup, `MAX_PRODUCTS` eviction, and 20-item visitor brand/category caps. |
| `MAX_PRODUCTS` | `100` | Maximum total products retained when `DEMO_MODE=true`. |
| `DEMO_TTL_HOURS` | `24` | Hours before visitor-created rows expire when `DEMO_MODE=true`. |
| `PORT` | `3000` | Local HTTP port for `start` / `start:dev` / `start:prod`. |

## Scripts

```bash
npm ci                 # Clean install dependencies
npm run start:dev      # Watch mode on http://localhost:3000/api (Swagger at /api/docs)
npm run build          # Compile ESM output to dist/
npm run start:prod     # Run compiled dist/main.js
npm run typecheck      # Type-check src/ and test/
npm run lint           # Lint src/ and test/ with ESLint 10
npm test               # Run Vitest unit tests (no database required)
npm run test:watch     # Run Vitest unit tests in watch mode
```

### End-to-end tests

> **Warning:** E2E tests execute `DROP SCHEMA public CASCADE; CREATE SCHEMA public` before running. Always point `TEST_DATABASE_URL` at a dedicated local throwaway database, never your development database.

```bash
# once: create the throwaway database in the docker compose container
docker exec react-chart-nestjs-db createdb -U chartapp catalog_test
TEST_DATABASE_URL=postgresql://chartapp:$POSTGRES_PASSWORD@localhost:5432/catalog_test npm run test:e2e
```

### Serverless smoke test

```bash
npm run build
TEST_DATABASE_URL=postgresql://chartapp:$POSTGRES_PASSWORD@localhost:5432/catalog_test node --no-experimental-require-module test/serverless-smoke.mjs
```
