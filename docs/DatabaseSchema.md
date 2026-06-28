# Database Schema Specification

This document maps out the MongoDB database collections, document structures, and indexing designs.

---

## Collections & Schemas

### 1. Users Collection
Stores user configurations, theme preferences, and currency settings.
*   `_id`: Object ID
*   `name`: String (Required, trimmed)
*   `email`: String (Required, unique, indexed)
*   `password`: String (Required, bcrypt hashed)
*   `phone`: String (Optional)
*   `avatar`: String (Optional, Cloudinary URL)
*   `currency`: String (Default: 'INR', options: INR, USD, EUR, GBP, AED, JPY)
*   `theme`: String (Default: 'dark', options: dark, light)
*   `notifications`: Object
    *   `email`: Boolean (Default: true)
    *   `push`: Boolean (Default: true)
    *   `weeklyReports`: Boolean (Default: true)
*   `isDemo`: Boolean (Default: false)
*   `createdAt`: Date
*   `updatedAt`: Date

---

### 2. Expenses Collection
Stores outgoing transactions.
*   `_id`: Object ID
*   `user`: Object ID Reference (Required)
*   `amount`: Number (Required)
*   `currency`: String (Required)
*   `category`: String (Required)
*   `date`: Date (Required)
*   `paymentMethod`: String (Required, options: CASH, CARD, UPI, NET_BANKING, OTHER)
*   `notes`: String (Optional)
*   `tags`: Array of Strings (Optional)
*   `receipt`: String (Optional, Cloudinary URL)
*   `isRecurring`: Boolean (Default: false)
*   `recurringPeriod`: String (Optional, options: DAILY, WEEKLY, MONTHLY, YEARLY)
*   `createdAt`: Date
*   `updatedAt`: Date

---

### 3. Income Collection
Stores incoming transactions.
*   `_id`: Object ID
*   `user`: Object ID Reference (Required)
*   `amount`: Number (Required)
*   `currency`: String (Required)
*   `category`: String (Required)
*   `date`: Date (Required)
*   `notes`: String (Optional)
*   `isRecurring`: Boolean (Default: false)
*   `recurringPeriod`: String (Optional)
*   `createdAt`: Date
*   `updatedAt`: Date

---

### 4. Budgets Collection
Tracks spending thresholds.
*   `_id`: Object ID
*   `user`: Object ID Reference (Required)
*   `amount`: Number (Required)
*   `currency`: String (Required)
*   `category`: String (Optional, null represents overall account budget)
*   `period`: String (Required, options: WEEKLY, MONTHLY)
*   `alertThreshold`: Number (Default: 0.8, e.g. 80%)
*   `createdAt`: Date
*   `updatedAt`: Date

---

### 5. Goals Collection
Tracks savings target items.
*   `_id`: Object ID
*   `user`: Object ID Reference (Required)
*   `name`: String (Required)
*   `targetAmount`: Number (Required)
*   `currentAmount`: Number (Default: 0)
*   `currency`: String (Required)
*   `deadline`: Date (Required)
*   `milestones`: Array
    *   `name`: String
    *   `amount`: Number
    *   `isCompleted`: Boolean
*   `createdAt`: Date
*   `updatedAt`: Date

---

### 6. AuditLogs Collection
Monitors actions across the system.
*   `_id`: Object ID
*   `user`: Object ID Reference (Required)
*   `action`: String (Required, e.g. 'EXPENSE_CREATED', 'USER_LOGIN')
*   `details`: String (Required)
*   `requestId`: String (Required)
*   `ipAddress`: String (Optional)
*   `userAgent`: String (Optional)
*   `createdAt`: Date

---

## Performance Database Indexes

To maintain rapid responses on dashboards and reports, the following indexes are declared:

### Expenses Indexes
- **Compound**: `{ user: 1, date: -1 }`
  - Optimizes transaction filters, lists, and date-range queries.
- **Single**: `{ user: 1, category: 1 }`
  - Optimizes category-based analytics distributions.
- **Single**: `{ user: 1, paymentMethod: 1 }`
  - Optimizes payment method charts.

### Income Indexes
- **Compound**: `{ user: 1, date: -1 }`

### Budgets Indexes
- **Compound**: `{ user: 1, category: 1 }` (unique constraint per category/period)

### Goals Indexes
- **Single**: `{ user: 1 }`
