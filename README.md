# IndigoAuth — Full-Stack Authentication & User Portal

A responsive full-stack web application featuring JWT authentication, bcrypt password hashing, MongoDB persistence, protected routes, profile management, and dark mode support.

## Tech Stack

- **Frontend (`/client`)**: React 19, Vite, React Router, Tailwind CSS v4, Axios, Lucide Icons, Poppins font
- **Backend (`/server`)**: Node.js, Express, Mongoose (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS, `dotenv`

## Project Structure

```text
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Axios instance and auth interceptors
│   │   ├── components/      # AuthLayout, DashboardLayout, FormField, ThemeToggle, Route guards
│   │   ├── context/         # AuthContext & ThemeContext
│   │   ├── pages/           # LoginPage, RegisterPage, DashboardPage, ProfilePage, NotFoundPage
│   │   └── utils/           # Client-side field validators
│   ├── .env.example
│   └── package.json
├── server/                  # Node.js + Express REST API
│   ├── config/              # MongoDB connection setup
│   ├── controllers/         # Request handlers (authController, userController)
│   ├── middleware/          # JWT protection, input validation, error handling
│   ├── models/              # Mongoose schemas (User)
│   ├── routes/              # Express routers (authRoutes, userRoutes)
│   ├── tests/               # Node test + Supertest API suite
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
└── README.md
```

## Setup Steps

### 1. Prerequisites

- **Node.js** (v18+ recommended; verified with v26.13.0)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string
  *(Note: For quick local testing without installing MongoDB, the backend also provides an `npm run dev:memory` script powered by `mongodb-memory-server`.)*

### 2. Backend Setup (`/server`)

1. Open a terminal in `server/`:
   ```bash
   cd server
   npm install
   ```
2. Copy `.env.example` to `.env` (already pre-created for local development) and update values as needed:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/auth_portal
   JWT_SECRET=replace_with_a_long_random_secret_key
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   USE_IN_MEMORY_DB=false
   ```

### 3. Frontend Setup (`/client`)

1. Open a second terminal in `client/`:
   ```bash
   cd client
   npm install
   ```
2. Copy `.env.example` to `.env` (already pre-created for local development):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

## Run Commands

### Start the Backend

- With your MongoDB instance running:
  ```bash
  cd server
  npm run dev
  ```
- Or start with an automatic in-memory MongoDB database (no local MongoDB installation required):
  ```bash
  cd server
  npm run dev:memory
  ```
- Run backend API tests:
  ```bash
  cd server
  npm test
  ```

### Start the Frontend

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

To create a production frontend build:

```bash
cd client
npm run build
```

## REST API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access | Description | Request Body |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & database health check | — |
| `POST` | `/api/auth/register` | Public | Create a new user account & return JWT | `{ name, email, password, confirmPassword }` |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT | `{ email, password }` |
| `GET` | `/api/users/profile` | Protected (`Bearer <token>`) | Retrieve logged-in user's profile | — |
| `PUT` | `/api/users/profile` | Protected (`Bearer <token>`) | Update logged-in user's profile details | `{ name, email, jobTitle?, location?, bio? }` |
