# 🎉 EventHive API

**Event & Ticket Booking Platform** — a scalable, modular backend for managing community events, seat-count ticket inventory, and role-based event organization.

|                        |                                                                        |
| ---------------------- | ---------------------------------------------------------------------- |
| 🔗 **Live API**        | https://eventhive-api-haris.vercel.app                                 |
| 📦 **GitHub Repo**     | https://github.com/Az-Haris/eventhive-api                              |
| 🎥 **Interview Video** | https://drive.google.com/file/d/1EJ74nQ9fP2NRPx4BaL1GXOFdruS8l5ER/view |

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture & Folder Structure](#-architecture--folder-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Database Schema](#-database-schema)
- [Authentication & Authorization](#-authentication--authorization)
- [API Documentation](#-api-documentation)
- [Response Format & Status Codes](#-response-format--status-codes)
- [Business Rules](#-business-rules)
- [Deployment](#-deployment)
- [Technical Interview Video](#-technical-interview-video)
- [Author](#-author)

---

## 🔎 Overview

EventHive is a RESTful backend where **organizers** publish events and **attendees** browse, search, and book tickets. Every event has a fixed seat capacity; bookings automatically validate availability, calculate the total price, and adjust the seat inventory. Cancelling a booking returns the seats to the event.

All data access uses **raw, parameterized SQL** through the native `pg` driver (no ORM), and integrity rules are enforced both in the application layer and at the database level (`CHECK`, `UNIQUE`, `NOT NULL`, foreign keys).

---

## ✨ Features

- 🔐 JWT authentication with bcrypt-hashed passwords
- 👥 Role-based access control (`attendee`, `organizer`)
- 🎫 Event CRUD for organizers (ownership enforced)
- 🔍 Public event listing with case-insensitive search (`ILIKE`) on title/description
- 🪑 Seat-count inventory with automatic available-seat validation and price calculation
- ♻️ Booking cancellation that restores seats
- 🧮 Smart seat recalculation when an organizer updates `total_seats`
- 🛡️ SQL-injection-safe parameterized queries everywhere
- ⚠️ Centralized error handling with a custom `AppError` class
- ✅ Request validation via Zod middleware (body, params, query)

---

## 🛠 Tech Stack

| Technology                        | Usage                               |
| --------------------------------- | ----------------------------------- |
| Node.js (LTS 22.x / 24.x)         | Runtime                             |
| TypeScript (strict mode)          | Language                            |
| Express 5.x                       | Web framework                       |
| PostgreSQL (NeonDB) + `pg` (Pool) | Database & driver (no ORM)          |
| bcrypt                            | Password hashing (salt rounds 8–12) |
| jsonwebtoken                      | JWT signing & verification          |
| Zod                               | Input validation                    |

---

## 🏗 Architecture & Folder Structure

Feature-based (modular) **layered architecture**: `route → controller → service → repository`.

```
├── README.md
├── .env.example
├── .gitignore
├── .package-lock.json
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── globalErrorHandler.ts
    │   ├── index.ts
    │   ├── notFound.ts
    │   └── validateRequest.ts
    ├── utils/
    │   ├── AppError.ts
    │   └── sendResponse.ts
    ├── types/
    │   └── index.ts
    └── modules/
        ├── auth/
        ├── event/
        └── bookings/
```

Each module contains its own route, controller, service (and repository / validation / type files as needed).

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22.x or 24.x
- PostgreSQL database (local, or hosted on NeonDB)
- npm (or pnpm / yarn)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Az-Haris/eventhive-api.git
cd eventhive-api

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# then edit .env with your values

# 4. Run in development mode
npm run dev

# 5. Build & run for production
npm run build
npm start
```

> Tables are created automatically on server start by `initDB()` (see [Database Schema](#-database-schema)).

The API will be available at `http://localhost:<PORT>/api/v1`.

---

## 🔧 Environment Variables

Create a `.env` file in the project root:

```env
# .env.example
PORT=5000
DATABASE_URL=postgresql://user:password@ep-xxxx.neon.tech/neondb?sslmode=require
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

| Variable         | Description                           |
| ---------------- | ------------------------------------- |
| `PORT`           | Port the server listens on            |
| `DATABASE_URL`   | PostgreSQL (NeonDB) connection string |
| `JWT_SECRET`     | Secret used to sign JWTs              |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`)            |

---

## 🗄 Database Schema

Tables are created automatically on server start by `initDB()` in `src/config/db.ts` (`CREATE TABLE IF NOT EXISTS`), so no manual migration is needed. The equivalent SQL:

```sql
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  role        VARCHAR(20) NOT NULL DEFAULT 'attendee'
              CHECK (role IN ('attendee', 'organizer')),
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id               SERIAL PRIMARY KEY,
  title            VARCHAR(255) NOT NULL,
  description      TEXT NOT NULL,
  category         VARCHAR(100) NOT NULL,
  date             TIMESTAMP NOT NULL,
  location         VARCHAR(255) NOT NULL,
  total_seats      INT NOT NULL CHECK (total_seats > 0),
  available_seats  INT NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
  price            DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  organizer_id     INT NOT NULL,
  FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE,
  created_at       TIMESTAMP DEFAULT NOW(),
  updated_at       TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings (
  id              SERIAL PRIMARY KEY,
  event_id        INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  attendee_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tickets_booked  INT NOT NULL CHECK (tickets_booked > 0),
  total_price     DECIMAL(10, 2) NOT NULL CHECK (total_price >= 0),
  status          VARCHAR(20) NOT NULL DEFAULT 'confirmed'
                  CHECK (status IN ('confirmed', 'cancelled')),
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);
```

**Relationships**

- `events.organizer_id` → `users.id` (`ON DELETE CASCADE`)
- `bookings.event_id` → `events.id` (`ON DELETE CASCADE`)
- `bookings.attendee_id` → `users.id` (`ON DELETE CASCADE`)

**Database-level integrity:** `UNIQUE` email, `NOT NULL` on required fields, `CHECK` constraints for role, status, `total_seats > 0`, `0 <= available_seats <= total_seats`, `price >= 0`, `tickets_booked > 0`, and `total_price >= 0`.

---

## 🔐 Authentication & Authorization

- **JWT payload:** `{ "id": <user id>, "role": "<role>" }`
- **Header:** protected endpoints accept either format:
  - `Authorization: Bearer <JWT_TOKEN>`
  - `Authorization: <JWT_TOKEN>`
- Missing, malformed, expired, or invalid token → **401**
- Valid token but wrong role → **403**
- For `:id` routes: resource existence is checked first (**404**), then ownership/permission (**403**)

### Roles

| Role        | Permissions                                                                                                          |
| ----------- | -------------------------------------------------------------------------------------------------------------------- |
| `attendee`  | Register/login, browse & search events, book tickets, view own bookings, cancel own bookings                         |
| `organizer` | All attendee permissions (except booking their **own** events → 403), plus create / update / delete their own events |

---

## 📡 API Documentation

**Base URL:** `/api/v1`

| #   | Method   | Endpoint               | Access                |
| --- | -------- | ---------------------- | --------------------- |
| 1   | `POST`   | `/auth/signup`         | Public                |
| 2   | `POST`   | `/auth/login`          | Public                |
| 3   | `POST`   | `/events`              | Organizer             |
| 4   | `GET`    | `/events`              | Public                |
| 5   | `GET`    | `/events/:id`          | Public                |
| 6   | `PATCH`  | `/events/:id`          | Organizer (owner)     |
| 7   | `DELETE` | `/events/:id`          | Organizer (owner)     |
| 8   | `POST`   | `/bookings`            | Authenticated         |
| 9   | `GET`    | `/bookings`            | Authenticated         |
| 10  | `PATCH`  | `/bookings/:id/cancel` | Authenticated (owner) |

---

### 🔹 Authentication

#### 1. User Registration

`POST /api/v1/auth/signup` — **Public**

`role` is optional (defaults to `attendee`). Only `attendee` and `organizer` are accepted.

**Request body**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**Success — `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure · `409` email already registered

---

#### 2. User Login

`POST /api/v1/auth/login` — **Public**

**Request body**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Errors:** `400` validation failure · `401` invalid email or password (same message for both cases)

---

### 🔹 Events

#### 3. Create Event

`POST /api/v1/events` — **Organizer only**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Request body**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

**Success — `201 Created`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

`organizer_id` is taken from the JWT (`req.user.id`), never from the body. `available_seats` is initialized to `total_seats`.

**Errors:** `400` validation failure · `401` missing/invalid token · `403` caller is not an organizer

---

#### 4. Get All Events (with optional search)

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript` — **Public**

| Query                 | Description                                                          |
| --------------------- | -------------------------------------------------------------------- |
| `search` _(optional)_ | Case-insensitive partial match (`ILIKE`) on `title` or `description` |

Results are ordered by `created_at` descending (newest first).

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200` with `"data": []`.

---

#### 5. Get Single Event

`GET /api/v1/events/:id` — **Public**

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors:** `400` invalid id · `404` event not found

---

#### 6. Update Event

`PATCH /api/v1/events/:id` — **Organizer (owner only)**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Updatable fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required). Only the provided fields are changed (dynamic, fully parameterized `SET` clause).

**Request body**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Seat adjustment rule:** when `total_seats` is updated, `available_seats = new_total_seats − confirmed_tickets_sold`. If the result would be negative, the request is rejected with `400`. If `total_seats` is not in the request, `available_seats` is unchanged. Price changes affect only future bookings.

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure / empty body / `total_seats` below tickets sold · `401` · `403` not the owner · `404` event not found

---

#### 7. Delete Event

`DELETE /api/v1/events/:id` — **Organizer (owner only)**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

Deletion is blocked if the event has any **confirmed** bookings. Any remaining cancelled bookings are removed with the event (cascade delete).

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Errors:** `400` event has confirmed bookings · `401` · `403` not the owner · `404` event not found

---

### 🔹 Bookings

#### 8. Book Event Tickets

`POST /api/v1/bookings` — **Authenticated (attendee or organizer)**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Request body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Success — `201 Created`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Errors:** `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

---

#### 9. Get User Bookings

`GET /api/v1/bookings` — **Authenticated**

Returns only the bookings of the logged-in user, newest first.

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty list returns `200` with `"data": []`.

**Errors:** `401` missing/invalid token

---

#### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` — **Authenticated (booking owner)**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Success — `200 OK`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Errors:** `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

---

## 🚨 Response Format & Status Codes

**Success**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

Business-rule failures return a clear message (e.g. `"Insufficient available seats for this event"`); the `errors` array is optional for them. Stack traces and raw SQL errors are never exposed.

| Code  | Meaning                                                                                                                                |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `200` | Successful GET / PATCH / DELETE                                                                                                        |
| `201` | Resource created                                                                                                                       |
| `400` | Validation failure, insufficient seats, event already passed, `total_seats` below tickets sold, deletion blocked by confirmed bookings |
| `401` | Missing, expired, or invalid JWT                                                                                                       |
| `403` | Insufficient role, organizer booking own event, or accessing another user's resource                                                   |
| `404` | Event / booking / user not found                                                                                                       |
| `409` | Duplicate email, or already-cancelled booking                                                                                          |
| `500` | Unexpected server or database failure                                                                                                  |

---

## 📋 Business Rules

**Booking**

1. Event must exist (404).
2. Organizers cannot book their own event (403).
3. Event date must not have passed (400).
4. `available_seats >= tickets_booked`, otherwise 400.
5. `total_price = event.price × tickets_booked`.
6. Available seats are decremented and the booking is stored as `confirmed`.

**Cancellation**

1. Booking must exist (404) and belong to the caller (403).
2. Already cancelled → 409.
3. Event date already passed → 400.
4. Status becomes `cancelled` and `tickets_booked` is added back to the event's `available_seats`.

**Event update / delete**

- Only the owning organizer may update or delete an event.
- `total_seats` update recalculates `available_seats` from confirmed tickets sold.
- Events with confirmed bookings cannot be deleted.

**Timestamps:** `created_at` / `updated_at` are set on insert; `updated_at` is refreshed on every update (event update, booking cancel, seat changes).

---

## ☁️ Deployment

| Component  | Platform                     |
| ---------- | ---------------------------- |
| Backend    | [Vercel](https://vercel.com) |
| PostgreSQL | [NeonDB](https://neon.tech)  |

**Steps**

1. Create a project on NeonDB and copy its connection string (include `?sslmode=require`).
2. Push the code to GitHub and import the repository into Vercel.
3. Add the environment variables in **Vercel → Project → Settings → Environment Variables**:
   `DATABASE_URL` (Neon connection string), `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`.
4. Deploy. Tables are created automatically on the first request/start via `initDB()`.
5. Verify at `https://eventhive-api-haris.vercel.app/api/v1/events`.

---

## 🎤 Technical Interview Video

🎥 **Video link:** https://drive.google.com/file/d/1EJ74nQ9fP2NRPx4BaL1GXOFdruS8l5ER/view?usp=sharing

Questions answered:

1. _JWT Authentication Flow_
2. _Role-Based Authorization_

---

## 👤 Author

**Haris**
GitHub: [@Az-Haris](https://github.com/Az-Haris)
Email: mdalimuzzaman437@gmail.com

---

> Built as part of Assignment 2 — EventHive: Event & Ticket Booking Platform.
