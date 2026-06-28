# Expense Tracker Pro 🚀

An enterprise-grade, premium personal and family finance management application designed like real SaaS startup dashboards (inspired by Stripe, Linear, and Vercel). This portfolio project demonstrates production-ready architectural design, strict type safety, modular structures, and offline PWAs.

---

## Key Enterprise Features
- **Architecture**: Strict monorepo using npm workspaces, separating `@expense-tracker/shared` (schemas and typings), `backend` (Express API), and `frontend` (React 19, Tailwind v4).
- **Backend Standard**: Decoupled Controller-Service-Repository pattern. Express endpoints are self-documenting via OpenAPI/Swagger.
- **Request Tracing**: Middleware generated Request IDs (`X-Request-ID` UUIDv4) embedded in winston logs, headers, and client responses.
- **Recruiter Demo Mode**: "Try Demo" login path loading realistic pre-generated dashboards, charts, transaction histories, and budgets.
- **Performance**: Virtualized list scrolling, lazy routing, TanStack Query client caching, and indexed compound queries (`{ user: 1, date: -1 }`).
- **Security**: Double input validations (Zod + Mongoose), Helmet header injections, API rate-limiting gates, and password salting/hashing.
- **Continuous Integration**: GitHub Actions configuration running syntax lints, TypeScript compile assertions, tests, and build checks.

---

## Detailed Documentation Directory

For deep dives into project configuration:
1. 📂 **Folder Layout & Explanations**: [docs/FolderStructure.md](file:///c:/Users/DELL/Desktop/expense-tracker/docs/FolderStructure.md)
2. 📐 **Systems & Data Flow Design**: [docs/Architecture.md](file:///c:/Users/DELL/Desktop/expense-tracker/docs/Architecture.md)
3. 🗄️ **Database Schema & Indexes**: [docs/DatabaseSchema.md](file:///c:/Users/DELL/Desktop/expense-tracker/docs/DatabaseSchema.md)
4. 🔌 **REST API Specification Blueprint**: [docs/API.md](file:///c:/Users/DELL/Desktop/expense-tracker/docs/API.md)
5. 💻 **Environment Setup & Run Guide**: [docs/EnvironmentSetup.md](file:///c:/Users/DELL/Desktop/expense-tracker/docs/EnvironmentSetup.md)
6. 🚀 **Production Deployment Walkthrough**: [docs/Deployment.md](file:///c:/Users/DELL/Desktop/expense-tracker/docs/Deployment.md)

---

## Quick Start Run Commands

### Local Launch (Without Docker)

```bash
# 1. Install dependencies across workspaces
npm install

# 2. Build the shared types/schemas
npm run build --workspace=@expense-tracker/shared

# 3. Create backend/src/config/.env using backend/.env.example variables

# 4. Start concurrent development servers
npm run dev:backend   # API runs on http://localhost:5000
npm run dev:frontend  # React runs on http://localhost:5173
```

### Containerized Launch (Using Docker Compose)

Make sure Docker is running on your machine, then run:

```bash
docker-compose up --build
```

---

## Quality Assurance & Verification Tests

```bash
# Run backend tests
npm run test:backend

# Run frontend tests
npm run test:frontend
```
