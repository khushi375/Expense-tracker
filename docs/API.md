# API Specification Blueprint

This document describes the REST API routing conventions, HTTP methods, and response schemas.

---

## Swagger API Documentation
The API is self-documenting via OpenAPI/Swagger.
- **Documentation Address**: [http://localhost:5000/api/docs](http://localhost:5000/api/docs)
- The documentation details all parameters, request bodies, success schemas, and validation failure responses.

---

## Global API Configuration

- **Base Path**: `/api/v1`
- **Request Tracing**: All headers return `X-Request-ID` (UUID) for auditing.
- **Content-Type**: `application/json`
- **Authentication**: Bearer Token in authorization header (`Authorization: Bearer <JWT>`).

---

## Standard JSON Structures

### Success Payload Structure
```json
{
  "success": true,
  "data": {
    "id": "60d0fe4f5311236168a109ca",
    "amount": 2500,
    "currency": "INR",
    "category": "Food"
  }
}
```

### Error Payload Structure
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "amount",
      "message": "Amount must be a positive number"
    }
  ],
  "requestId": "d80b6a65-38b7-4c3e-8c38-2d88e0c8b671",
  "timestamp": "2026-06-27T14:15:32.189Z"
}
```

---

## Core Endpoint Outline

### Authentication Module
- `POST /auth/register` - Create user profile.
- `POST /auth/login` - Verify user credentials and issue JWT.
- `POST /auth/demo` - Recruiter login bypass, returns JWT for demo profile.
- `POST /auth/logout` - Clear user tracking.

### Transactions (Income/Expenses) Modules
- `GET /expenses` - Retrieve filtered paginated expenses.
- `POST /expenses` - Add expense. Receipt uploads supported.
- `PUT /expenses/:id` - Edit transaction.
- `DELETE /expenses/:id` - Remove transaction.

- `GET /income` - Retrieve income lists.
- `POST /income` - Add income.
- `PUT /income/:id` - Edit income record.
- `DELETE /income/:id` - Remove income record.

### Analytics Module
- `GET /analytics/summary` - Total balance, monthly budgets, savings.
- `GET /analytics/insights` - Custom AI-like smart summaries (trends, high weekdays).
- `GET /analytics/charts` - Recharts category and monthly trend calculations.
