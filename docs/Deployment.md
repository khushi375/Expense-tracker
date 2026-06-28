# Deployment Operations Manual

This document outlines how to deploy **Expense Tracker Pro** to production environments.

---

## 1. Database Setup: MongoDB Atlas

1. Create a free cluster on MongoDB Atlas.
2. Under **Network Access**, add IP `0.0.0.0/0` (or the specific IP ranges of Render).
3. Under **Database Access**, create a user and copy the connection string:
   `mongodb+srv://<user>:<password>@cluster.xxxx.mongodb.net/expense_tracker?retryWrites=true&w=majority`

---

## 2. Backend Hosting: Render

1. Create a new **Web Service** on Render linked to your Git repository.
2. Select runtime: **Node**.
3. Set **Build Command**:
   ```bash
   npm ci && npm run build --workspace=@expense-tracker/shared && npm run build --workspace=backend
   ```
4. Set **Start Command**:
   ```bash
   npm run start --workspace=backend
   ```
5. Configure Environment Variables in the Render Dashboard:
   - `NODE_ENV`: `production`
   - `PORT`: `10000` (Render allocates this automatically)
   - `MONGODB_URI`: *Your Atlas URI*
   - `JWT_SECRET`: *A secure random secret*
   - `JWT_EXPIRES_IN`: `7d`
   - `CLOUDINARY_CLOUD_NAME`: *Cloudinary credentials*
   - `CLOUDINARY_API_KEY`: *Cloudinary credentials*
   - `CLOUDINARY_API_SECRET`: *Cloudinary credentials*

---

## 3. Frontend Hosting: Vercel

1. Import your repository into Vercel.
2. Set the **Root Directory** as: `frontend`
3. Vercel will automatically detect Vite.
4. Set the **Build Command**:
   ```bash
   npm run build
   ```
5. Configure Environment Variables in Vercel:
   - `VITE_API_URL`: *Your deployed Render URL (e.g. `https://expense-tracker-api.onrender.com/api/v1`)*
6. Deploy.
