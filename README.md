
# Backend – Your Project Name

This is the **backend** of the project, built with **Node.js**, **Express**, and **PostgreSQL** (using Prisma ORM). It provides APIs for managing users, stores, ratings, and authentication for admins, normal users, and store owners.

## Table of Contents

* [Features](#features)
* [Getting Started](#getting-started)
* [Environment Variables](#environment-variables)
* [Available Scripts](#available-scripts)
* [API Endpoints](#api-endpoints)
* [Database Schema](#database-schema)

---

## Features

* User authentication with JWT.
* Role-based access control:

  * **Admin**: Add/view users, add/view stores, view ratings.
  * **Normal User**: View stores, submit/update ratings, update password.
  * **Store Owner**: View store details, ratings, and update password.
* Password hashing for security.
* RESTful API endpoints for users, stores, and ratings.
* CORS configuration with dynamic frontend URL support.

---

## Getting Started

### Prerequisites

* Node.js >= 18
* PostgreSQL

### Installation

1. Clone the repository:

```bash
git clone https://github.com/your-username/your-backend-repo.git
cd your-backend-repo
```

2. Install dependencies:

```bash
npm install
# or
yarn install
```

3. Create a `.env` file in the root directory with the following variables:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
PORT=3000
JWT_SECRET="some_long_random_secret_string"
FRONTEND_URL="*"  # Can be replaced with the specific frontend URL
```

4. Run database migrations:

```bash
npx prisma migrate dev --name init
```

5. Start the development server:

```bash
npm run dev
# or
yarn dev
```

The server should now be running at [http://localhost:3000](http://localhost:3000) by default.

---

## Environment Variables

| Variable       | Description                                             |
| -------------- | ------------------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string                            |
| `PORT`         | Port for the backend server                             |
| `JWT_SECRET`   | Secret key used to sign JWT tokens                      |
| `FRONTEND_URL` | Allowed frontend URL for CORS (use `*` for all origins) |

---

## Available Scripts

* `npm run dev` – Start the server in development mode with hot reload
* `npm run start` – Start the server in production mode
* `npm run build` – Build project (if needed)

---

## API Endpoints (Summary)

| Method | Endpoint           | Description                           |
| ------ | ------------------ | ------------------------------------- |
| POST   | `/auth/login`      | Login for all roles                   |
| POST   | `/auth/signup`     | Signup (normal user)                  |
| GET    | `/admin/users`     | Get all users (admin only)            |
| POST   | `/admin/users`     | Add user (admin only)                 |
| GET    | `/admin/stores`    | Get all stores (admin only)           |
| POST   | `/admin/stores`    | Add store (admin only)                |
| GET    | `/user/stores`     | List all stores for users             |
| POST   | `/user/rating`     | Submit or update rating (normal user) |
| GET    | `/owner/dashboard` | Get store details for owner           |
| POST   | `/user/password`   | Update password (user)                |
| POST   | `/owner/password`  | Update password (store owner)         |

> Detailed API documentation can be added later for each endpoint with request/response examples.

---

## Database Schema (Summary)



* **Users**: `id`, `name`, `email`, `password`, `role`, `address`
* **Stores**: `id`, `name`, `address`, `ownerId` (references Users)
* **Ratings**: `id`, `userId`(references Users), `storeId`(references Stores), `score`

> Prisma schema handles relationships and migrations.

---

