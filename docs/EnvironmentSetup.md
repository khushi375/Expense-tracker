# Environment Setup and Installation Guide

This document describes how to configure environment variables and execute the monorepo workspaces locally.

---

## Prerequisites

- **Node.js**: v20 or higher.
- **npm**: v10 or higher.
- **Docker**: For running containerized services (optional).

---

## Environment Variables

Create a file named `.env` in the `backend/` directory:

```env
# Server settings
PORT=5000
NODE_ENV=development

# Security secrets
JWT_SECRET=use_a_long_secure_string_here
JWT_EXPIRES_IN=7d

# Database Atlas
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/expense-tracker

# Media upload storage
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

---

## Local Development Execution

1. **Install Dependencies**:
   From the project root folder, execute:
   ```bash
   npm install
   ```

2. **Build Shared Types**:
   Ensure the shared type interfaces compile first:
   ```bash
   npm run build --workspace=@expense-tracker/shared
   ```

3. **Launch Server and Web Client**:
   Run both frontend and backend dev configurations concurrently:
   - Backend API: `npm run dev:backend` (runs on [http://localhost:5000](http://localhost:5000))
   - Frontend Client: `npm run dev:frontend` (runs on [http://localhost:5173](http://localhost:5173))

---

## Docker Compose Execution

To build and run the services in isolated Docker containers:

1. **Verify `backend/.env` is set up**.
2. **Build and start services**:
   ```bash
   docker-compose up --build
   ```
3. **Services endpoints**:
   - Web App UI: [http://localhost:5173](http://localhost:5173)
   - API Server: [http://localhost:5000](http://localhost:5000)
   - Swagger Documentation: [http://localhost:5000/api/docs](http://localhost:5000/api/docs)
