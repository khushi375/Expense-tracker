# System Architecture Document

This document outlines the core architecture and coding design choices for **Expense Tracker Pro**.

---

## Architecture Patterns

### 1. Unified Shared Type-Safety
To prevent client-server payload deviations, we run a shared workspace `@expense-tracker/shared`.
*   **Validation**: Both React Hook Form (client) and Express (server) use the same Zod schemas.
*   **Interfaces**: Standardized TypeScript definitions prevent model mismatch issues.

---

### 2. Backend: Controller-Service-Repository (CSR) Flow
To achieve strict separation of concerns, the backend enforces a CSR design:

```
[Request] ──> [Router / Middleware] ──> [Controller] ──> [Service] ──> [Repository] ──> [MongoDB]
```

*   **Controller**:
    *   Acts as the HTTP layer.
    *   Parses query strings, params, and body data.
    *   Delegates request data to the Service and responds with the correct HTTP status code.
    *   *No direct database queries.*
*   **Service**:
    *   Acts as the business logic layer.
    *   Handles mathematical formulas (e.g. analytics aggregation, budget overrun notifications).
    *   Orchestrates data operations across different modules and repositories.
    *   *No direct HTTP details (req, res).*
*   **Repository**:
    *   Acts as the data access layer.
    *   Communicates with MongoDB using Mongoose.
    *   Maintains the queries, transaction operations, and index executions.
    *   *Decoupled from Express request contexts.*

---

### 3. Request Tracing & Winston Logs
*   **Traceability**: Every incoming request generates a unique Request ID (UUID) via a request tracking middleware.
*   **Logging**: Winston outputs colorized text logs during local development and JSON logs in production. All logs related to a request automatically carry the Request ID.
*   **Response Headers**: The Request ID is exposed as `X-Request-ID` in the client responses.

---

### 4. Client-State Sync (TanStack Query)
*   The frontend uses TanStack Query (React Query) to cache and manage server state.
*   Avoids storing server data inside local components or global states like Redux, reducing render cycles.
*   Optimistic updates are utilized during CRUD operations to give the user immediate feedback while transaction operations resolve on the server.
