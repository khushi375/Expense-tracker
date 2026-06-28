# Project Folder Structure Document

This file maps the folder layout of **Expense Tracker Pro** and describes why each folder exists.

---

## Workspace Roots

- **`shared/`**: Unified schemas (Zod) and TypeScript typings shared by both backend and frontend. Prevents validation discrepancies.
- **`backend/`**: Express API server written in TypeScript using a modular, feature-oriented Controller-Service-Repository architecture.
- **`frontend/`**: Vite + React 19 single-page client interface styled with Tailwind CSS v4.0.

---

## Detailed Directory Tree

### Backend Workspace (`backend/src/`)

- **`config/`**: Decoupled setup scripts.
  - `database.ts`: Handles Mongoose DB connection logic.
  - `cloudinary.ts`: Manages media bucket uploads with mock fail-safes.
  - `env.ts`: Ensures environmental configurations are complete using Zod before initialization.
  - `logger.ts`: Winston logger config.
  - `cors.ts`: Cross-origin request guards.
  - `swagger.ts`: Registers dynamic routes configurations for OpenAPI documentation.
- **`middleware/`**: Cross-cutting handlers executed before routing:
  - `auth.middleware.ts`: Decodes Bearer JWT user tokens.
  - `error.middleware.ts`: Formats uniform API responses for client exceptions.
  - `rate-limiter.middleware.ts`: Prevents brute-forcing endpoints.
  - `request-id.middleware.ts`: Attaches request tracing headers.
- **`modules/`**: Modularized features (contains models, routes, controllers, services, and repositories per domain):
  - `auth/`: Identity verification, registration, JWT issue, and recruiter demo accounts.
  - `users/`: Profiles, themes, phone preferences, base currency.
  - `expenses/`: Transaction records, category splits, receipt storage, and recurring schedules.
  - `income/`: Salary and incoming transaction tracks.
  - `analytics/`: Smart aggregates, high expense day calculations, and month-over-month growths.
  - `budgets/`: Limit constraints.
  - `goals/`: Target amounts and achievements.
  - `notifications/`: Action log alerts.
  - `audits/`: System security records.
- **`constants/`**: Global static models (e.g. lists of currencies, transaction categories).
- **`utils/`**: Stateless libraries (string formatters, mathematical helpers).
- **`helpers/`**: Core formulas (insights generators, password encryptions).

---

### Frontend Workspace (`frontend/src/`)

- **`components/`**: Presentational atoms (atomic form components, loader skeletons, buttons, grids).
- **`features/`**: Complex frontend logic bundles (forms, modules layouts like `ExpenseModal`).
- **`pages/`**: View components mounted directly by the router.
- **`hooks/`**: Specialized React hooks (theme triggers, JWT storage, speech-to-text recorders).
- **`layouts/`**: Visual wrapper blueprints (sidebars, navbar grids, auth frames).
- **`contexts/`**: Global states (theme toggling, auth session states).
- **`services/`**: Axios network clients and TanStack Query bindings.
- **`utils/`**: Date formatters and currency calculations.
- **`types/`**: Frontend state typings.
