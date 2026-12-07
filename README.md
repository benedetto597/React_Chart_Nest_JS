# React Chart NestJS

![TypeScript](https://img.shields.io/badge/TypeScript-4.x-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-1.8-764ABC?logo=redux&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-8-E0234E?logo=nestjs&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-0.2-FE0803)
![MySQL](https://img.shields.io/badge/MySQL-5.7-4479A1?logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker_Compose-2.4-2496ED?logo=docker&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Full-stack TypeScript scaffold combining a **React + Redux Toolkit** client (intended for Chart.js data visualization) with a **NestJS + TypeORM + MySQL** REST API documented via Swagger and backed by Docker Compose.

> Early-stage prototype from May 2022. The Dockerized MySQL setup, NestJS resource modules (`brand`, `category`, `product`), Swagger UI, TypeORM configuration, and React + Redux Toolkit client are scaffolded; database persistence in the services and Chart.js views in the frontend were planned next steps and are not yet implemented.

## Overview

This repository is a multi-package workspace (`backend/` and `frontend/`) built to explore a typed full-stack architecture where a React frontend renders product catalog metrics (brands, categories, and products) served by a NestJS API connected to a containerized MySQL database.

- **Backend (`backend/`)**: NestJS 8 application with CORS enabled, OpenAPI/Swagger documentation at `/api`, TypeORM configured for MySQL (`mysql2`), and three generated REST CRUD modules (`brand`, `category`, `product`).
- **Frontend (`frontend/`)**: Create React App TypeScript template preconfigured with Redux Toolkit (`@reduxjs/toolkit`) and `react-redux` ready for state slices and Chart.js components.
- **Database (`docker-compose.yml`)**: Containerized `mysql:5.7.25` instance using a persistent external Docker volume (`mysql-volume`).

## Features

- **Modular NestJS REST API**: Generated controller, service, module, DTO, and entity scaffolds for `brand`, `category`, and `product`, plus the root health/greeting endpoint (`GET /`). Service methods currently return placeholder strings rather than querying the database.
- **Interactive API documentation**: Automatic OpenAPI schema and Swagger UI served at `/api` via `@nestjs/swagger` and `swagger-ui-express`.
- **CORS enabled**: Cross-origin requests are enabled in `backend/src/main.ts` for local frontend-to-backend integration.
- **TypeORM MySQL integration**: `TypeOrmModule.forRoot` configured in `backend/src/app.module.ts` with retry handling, schema sync, and `-06:00` timezone alignment.
- **Redux Toolkit frontend starter**: Typed Redux store (`RootState`, `AppDispatch`, `AppThunk`), typed hooks (`useAppDispatch`, `useAppSelector`), and the starter `counter` slice in `frontend/src/`.
- **Dockerized MySQL database**: Single-command local database container (`ChartApp`) with persistent storage via an external Docker volume.

## Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (React + Redux Toolkit)"]
        UI["React 18 UI<br/>(Chart.js views planned)"]
        STORE["Redux Toolkit Store<br/>(counter slice scaffold)"]
        UI <--> STORE
    end

    subgraph API["Backend (NestJS 8 REST API)"]
        SWAG["Swagger UI<br/>/api"]
        APP["AppController<br/>/"]
        CTRL["Resource Controllers<br/>/brand · /category · /product"]
        SVC["Resource Services<br/>(CRUD stubs)"]
        ORM["TypeORM<br/>(mysql2 driver)"]
        CTRL --> SVC
        SVC -.->|"planned"| ORM
    end

    subgraph Infra["Docker Compose"]
        DB[("MySQL 5.7<br/>ChartApp container<br/>port 3306")]
    end

    UI -.->|"HTTP/JSON (planned)"| CTRL
    ORM --> DB
```

| Component | Path | Responsibility |
|---|---|---|
| **React client** | `frontend/src/` | SPA scaffold with Redux Toolkit store and typed hooks; intended host for Chart.js visualizations |
| **NestJS bootstrap** | `backend/src/main.ts` | Enables CORS, mounts Swagger UI at `/api`, and listens on port `3000` |
| **App module** | `backend/src/app.module.ts` | Registers `TypeOrmModule` (MySQL) and wires `BrandModule`, `CategoryModule`, and `ProductModule` |
| **Domain modules** | `backend/src/{brand,category,product}/` | REST controllers, placeholder CRUD services, empty DTOs, and empty entity classes |
| **MySQL service** | `docker-compose.yml` | Runs `mysql:5.7.25` container `ChartApp` on port `3306` backed by external volume `mysql-volume` |

### API endpoints

All routes are served on `http://localhost:3000` when the backend is running. Resource endpoints currently return NestJS CLI placeholder messages.

| Method | Path | Controller | Handler |
|---|---|---|---|
| `GET` | `/api` | Swagger UI | Interactive OpenAPI documentation (`Nest Workshop v1.0`) |
| `GET` | `/` | `AppController` | `getHello` — returns `"Hello World!"` |
| `POST` | `/brand` | `BrandController` | `create` — create a brand |
| `GET` | `/brand` | `BrandController` | `findAll` — list brands |
| `GET` | `/brand/:id` | `BrandController` | `findOne` — get a brand by ID |
| `PATCH` | `/brand/:id` | `BrandController` | `update` — update a brand by ID |
| `DELETE` | `/brand/:id` | `BrandController` | `remove` — delete a brand by ID |
| `POST` | `/category` | `CategoryController` | `create` — create a category |
| `GET` | `/category` | `CategoryController` | `findAll` — list categories |
| `GET` | `/category/:id` | `CategoryController` | `findOne` — get a category by ID |
| `PATCH` | `/category/:id` | `CategoryController` | `update` — update a category by ID |
| `DELETE` | `/category/:id` | `CategoryController` | `remove` — delete a category by ID |
| `POST` | `/product` | `ProductController` | `create` — create a product |
| `GET` | `/product` | `ProductController` | `findAll` — list products |
| `GET` | `/product/:id` | `ProductController` | `findOne` — get a product by ID |
| `PATCH` | `/product/:id` | `ProductController` | `update` — update a product by ID |
| `DELETE` | `/product/:id` | `ProductController` | `remove` — delete a product by ID |

## Tech stack

| Layer | Technology |
|---|---|
| **Language** | TypeScript 4 (`backend`: 4.3, `frontend`: 4.6) |
| **Frontend** | React 18, Create React App (`react-scripts` 5), Redux Toolkit 1.8, React Redux 8 |
| **Backend** | NestJS 8, Express (`@nestjs/platform-express`), RxJS 7 |
| **API Docs** | Swagger / OpenAPI (`@nestjs/swagger` 5, `swagger-ui-express`) |
| **ORM & Database** | TypeORM 0.2 (`@nestjs/typeorm` 8), `mysql2`, MySQL 5.7 |
| **Infrastructure** | Docker & Docker Compose (v2.4) |
| **Testing & Linting** | Jest, Supertest, React Testing Library, ESLint, Prettier |

## Getting started

### Prerequisites

- **Node.js** 16 LTS (recommended for NestJS 8 / `react-scripts` 5 compatibility) and **npm**
- **Docker** and **Docker Compose**

### Known caveats in the current scaffold

Before starting the backend against Dockerized MySQL, note two issues in the existing source files:

1. **Duplicate import**: `backend/src/app.module.ts` imports `BrandModule` twice (lines 5 and 10), which causes a TypeScript compilation error until the duplicate line is removed.
2. **Database name mismatch**: `docker-compose.yml` creates `charApp`, while `backend/src/app.module.ts` connects to `chartApp`. Align the database name (or create `chartApp` manually in MySQL) before starting the backend.

### 1. Start MySQL with Docker Compose

Create the external volume referenced by `docker-compose.yml` and start the MySQL container:

```bash
docker volume create --name=mysql-volume
docker-compose up -d
```

Optional — open a MySQL client inside the `ChartApp` container to inspect the database or align the global timezone (`-06:00`, matching `backend/src/app.module.ts`):

```bash
docker exec -it ChartApp mysql -u root -p
# Inside the MySQL shell:
# CREATE DATABASE IF NOT EXISTS chartApp;
# SET GLOBAL time_zone = '-06:00';
```

### 2. Install and run the backend

```bash
cd backend
npm install
npm run start:dev
```

Once running, the API listens on `http://localhost:3000` and Swagger UI is available at `http://localhost:3000/api`.

### 3. Install and run the frontend

Both NestJS and Create React App default to port `3000`. Run the frontend on another port (for example `3001`) when both apps are running locally:

```bash
cd frontend
npm install
PORT=3001 npm start
```

On Windows PowerShell:

```powershell
cd frontend
npm install
$env:PORT = "3001"; npm start
```

## Configuration

Database settings are currently hardcoded in `docker-compose.yml` and `backend/src/app.module.ts` (no `.env` file is wired yet).

| Setting | Source | Current value / note |
|---|---|---|
| `MYSQL_DATABASE` | `docker-compose.yml` | `charApp` (differs from `chartApp` in `app.module.ts`) |
| `MYSQL_USER` | `docker-compose.yml` | Local dev user (matches `username` in `app.module.ts`) |
| `MYSQL_PASSWORD` / `MYSQL_ROOT_PASSWORD` | `docker-compose.yml` | Local dev credentials — replace with `<your-password>` or env vars before any shared use |
| `host` / `port` | `backend/src/app.module.ts` | `localhost` / `3306` |
| `database` | `backend/src/app.module.ts` | `chartApp` |
| `entities` | `backend/src/app.module.ts` | `['src/entity/**/*.ts']` |
| `synchronize` | `backend/src/app.module.ts` | `true` (auto-syncs schema in development) |
| `timezone` | `backend/src/app.module.ts` | `'-06:00'` |

## Testing

Both packages include starter test suites generated by the NestJS CLI and Create React App.

Backend (Jest + Supertest):

```bash
cd backend
npm test              # unit specs (src/**/*.spec.ts)
npm run test:cov      # unit specs with coverage report
npm run test:e2e      # end-to-end spec (test/app.e2e-spec.ts)
```

Frontend (React Testing Library + Jest):

```bash
cd frontend
npm test              # interactive watch mode (App.test.tsx, counterSlice.spec.ts)
```

## Project structure

```text
React_Chart_Nest_JS/
├── docker-compose.yml            # MySQL 5.7 container (ChartApp) and external volume config
├── LICENSE                       # MIT license
├── backend/                      # NestJS 8 + TypeORM REST API
│   ├── package.json              # Backend scripts and dependencies
│   ├── src/
│   │   ├── main.ts               # App bootstrap, CORS, Swagger UI (/api), port 3000
│   │   ├── app.module.ts         # Root module and TypeORM MySQL configuration
│   │   ├── app.controller.ts     # Root GET / endpoint
│   │   ├── brand/                # Brand CRUD controller, stub service, DTOs, entity, specs
│   │   ├── category/             # Category CRUD controller, stub service, DTOs, entity, specs
│   │   └── product/              # Product CRUD controller, stub service, DTOs, entity, specs
│   └── test/
│       └── app.e2e-spec.ts       # Supertest e2e starter test
└── frontend/                     # React 18 + Redux Toolkit TypeScript client
    ├── package.json              # Frontend scripts and dependencies
    ├── public/                   # Static HTML template and icons
    └── src/
        ├── index.tsx             # React entry point with Redux Provider
        ├── App.tsx               # Root component (CRA starter view)
        ├── app/                  # Redux store configuration and typed hooks
        └── features/counter/     # Starter Redux slice, component, and unit spec
```

## Roadmap

- Remove the duplicate `BrandModule` import in `backend/src/app.module.ts` and align the MySQL database name (`chartApp`) with `docker-compose.yml`.
- Define TypeORM entity columns/relations (`Brand`, `Category`, `Product`), add DTO validation (`class-validator`), and replace the service stubs with real repository queries.
- Install Chart.js (e.g., `chart.js` / `react-chartjs-2`) and an HTTP client in `frontend/`, wire Redux slices to the NestJS endpoints, and render interactive charts.
- Move database credentials and ports into environment variables via `@nestjs/config` and a `.env.example` template.

## License

[MIT](LICENSE) © 2022 Edgar Benedetto
