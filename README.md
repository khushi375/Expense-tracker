# 💰 Expense Tracker Pro

> **A modern, enterprise-grade personal finance management platform built with React, Node.js, Express, MongoDB, and TypeScript.**


# 📌 Overview

Expense Tracker Pro is a full-stack finance management application built with enterprise-level architecture and modern development practices.

The project focuses on clean architecture, scalability, security, performance, and maintainability while providing an intuitive user experience.

This application serves as a  project demonstrating production-quality full-stack development.

---

# ✨ Features

### 💳 Finance Management

* Income Management
* Expense Tracking
* Budget Planning
* Savings Goals
* Transaction History
* Category Management
* Multi-Currency Support
* Receipt Uploads
* Recurring Transactions

---

### 📊 Analytics

* Dashboard Overview
* Monthly Reports
* Yearly Reports
* Interactive Charts
* Expense Distribution
* Income vs Expense
* Spending Trends
* Smart Financial Insights

---

### 🔒 Security

* JWT Authentication
* Password Hashing (bcrypt)
* Helmet Security
* Rate Limiting
* Request Validation (Zod)
* Secure Environment Variables
* Custom Error Handling

---

### 🚀 Performance

* Lazy Loading
* Code Splitting
* TanStack Query Caching
* Optimistic Updates
* Compound MongoDB Indexes
* Virtualized Lists
* Responsive Design

---

### 🛠 Developer Experience

* Monorepo Architecture
* Shared TypeScript Packages
* Swagger API Documentation
* Docker Support
* GitHub Actions CI/CD
* Vitest Testing
* React Testing Library
* Supertest Integration Tests
* Request Tracking
* Winston Logging

---

# 🏗️ Tech Stack

## Frontend

* React 19
* TypeScript
* Vite
* Tailwind CSS v4
* React Router
* TanStack Query
* React Hook Form
* Zod
* Recharts
* Framer Motion

## Backend

* Node.js
* Express.js
* TypeScript
* JWT Authentication
* bcrypt
* Helmet
* Winston Logger

## Database

* MongoDB Atlas
* Mongoose

## Storage

* Cloudinary

## DevOps

* Docker
* Docker Compose
* GitHub Actions

---

# 📂 Project Structure

```text
expense-tracker-pro/

├── backend/
├── frontend/
├── shared/
├── docs/
├── .github/
├── docker-compose.yml
└── README.md
```

---

# 📖 Documentation

| Document            | Description                              |
| ------------------- | ---------------------------------------- |
| Architecture.md     | System architecture and design decisions |
| API.md              | REST API documentation                   |
| DatabaseSchema.md   | Database collections and indexes         |
| FolderStructure.md  | Complete project structure               |
| Deployment.md       | Production deployment guide              |
| EnvironmentSetup.md | Local setup instructions                 |

---

# ⚡ Getting Started

## Clone Repository

```bash
git clone https://github.com/yourusername/expense-tracker-pro.git

cd expense-tracker-pro
```

---

## Install Dependencies

```bash
npm install
```

---

## Build Shared Package

```bash
npm run build --workspace=@expense-tracker/shared
```

---

## Configure Environment Variables

Create the required `.env` files using the provided examples.

Required services:

* MongoDB Atlas
* Cloudinary
* JWT Secret

---

## Start Development

Backend

```bash
npm run dev:backend
```

Frontend

```bash
npm run dev:frontend
```

---

# 🐳 Docker

Run the complete application using Docker.

```bash
docker-compose up --build
```

---

# 🧪 Testing

Backend

```bash
npm run test:backend
```

Frontend

```bash
npm run test:frontend
```

---

# 📚 API Documentation

Swagger documentation is available at:

```text
http://localhost:5000/api/docs
```

---

# 📈 Project Highlights

* Enterprise Folder Structure
* Controller → Service → Repository Pattern
* Shared Types & Zod Schemas
* Request ID Tracking
* Structured Winston Logging
* Swagger API Documentation
* Health Check Endpoints
* Docker Support
* CI/CD Pipeline
* Demo Mode
* Audit Logging
* Multi-Currency Support
* Production-Ready Architecture

---

# 🚀 Future Enhancements

* AI-powered financial insights
* Expense forecasting
* Family account management
* Mobile application
* Email notifications
* Offline-first synchronization
* Investment tracking

---

# 🤝 Contributing

Contributions, issues, and feature requests are welcome.

Feel free to fork the repository and submit a pull request.

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Khushi Jain**

B.Tech Computer Science Engineering

Full Stack Developer

If you found this project useful, consider giving it a ⭐ on GitHub.
