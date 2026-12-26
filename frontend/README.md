# Frontend — Product Catalog Dashboard

React 18, Redux Toolkit, Chart.js, and TypeScript dashboard bundled with [Vite](https://vite.dev/) and tested with [Vitest](https://vitest.dev/).

## Scripts

Run from `frontend/` (or from the repository root with `--prefix frontend`):

- `npm run dev` / `npm start` — Start the Vite dev server on `http://localhost:3001` (proxies `/api` requests to `http://localhost:3000`).
- `npm test` — Run the Vitest test suite once (`vitest run`).
- `npm run typecheck` — Type-check with `tsc --noEmit`.
- `npm run build` — Run type-checking and build production assets into `build/`.
- `npm run preview` — Preview the production build locally.

## Configuration

- `REACT_APP_API_URL` (optional, default `/api`): Base URL used by `src/features/catalog/catalogApi.ts`. Vite is configured with `envPrefix: ['VITE_', 'REACT_APP_']`.
