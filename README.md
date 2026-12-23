# Hoursforall - Share Your Time, Get Your Time

HFA is a skill and service exchange platform that enables individuals and organizations to exchange knowledge, skills, and services through a credit-based system.

## Project Objectives

- Enable community members to share skills and services using time-based credits.
- Provide secure, session-based authentication and role-aware access control.
- Establish a modular, maintainable `client/` and `server/` architecture ready for marketplace, wallet, scheduling, messaging, and video meeting modules.

## Technology Stack

- **Frontend (`hours/client`)**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Zod
- **Backend (`hours/server`)**: Node.js, Express 5, TypeScript, Zod, Helmet, CORS
- **Database & ORM**: MySQL with Prisma ORM
- **Authentication**: Custom cookie-based sessions with `scrypt` password hashing and SHA-256 hashed tokens
- **Testing**: Vitest

## Current Implementation Status

Implemented up to **Authentication & Account Foundation**:

- Project initialization and TypeScript/Tailwind configuration (`client/` and `server/`)
- Landing page (`/`)
- Prisma MySQL schema (`User`, `UserProfile`, `Session`, `VerificationToken`, `PasswordResetToken`) and seed script
- User registration (`POST /api/auth/register`) and `/register`
- User login (`POST /api/auth/login`) and `/login`
- User logout (`POST /api/auth/logout`, `POST /api/auth/logout-all`)
- Session validation (`GET /api/auth/me`, `GET /api/auth/sessions`)
- Password change (`POST /api/auth/change-password`) and password reset (`POST /api/auth/forgot-password`, `POST /api/auth/reset-password`)
- Email verification endpoint (`POST /api/auth/verify-email`)
- Protected user routes (`/dashboard`, `/settings`) and server `requireAuth` / `requireRole` middleware
- Rate limiting, Helmet security headers, and centralized error handling
- Unit tests for password hashing, token generation, validation schemas, and auth service

**Not yet implemented** (planned in future phases): User profiles/skills editing, Service Marketplace, Credit Wallet & Transactions, Service Requests & Exchanges, Scheduling, Real-Time Notifications, Messaging, Video Meetings, Reviews, Admin Dashboard, and Organizations.

## Project Folder Structure

```text
hours/
├── .gitignore
├── .env.example
├── README.md
├── client/
│   ├── .env.example
│   ├── next.config.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── app/
│       │   ├── (public)/page.tsx
│       │   ├── (auth)/{login,register,forgot-password,reset-password}/page.tsx
│       │   └── (user)/{layout,dashboard,settings}/page.tsx
│       ├── components/
│       │   ├── auth/
│       │   ├── layout/
│       │   └── ui/
│       ├── hooks/
│       ├── lib/
│       └── types/
└── server/
    ├── .env.example
    ├── package.json
    ├── tsconfig.json
    ├── vitest.config.ts
    ├── prisma/
    │   ├── schema.prisma
    │   └── seed.ts
    ├── src/
    │   ├── config/
    │   ├── lib/
    │   │   └── security/
    │   ├── middleware/
    │   └── modules/
    │       ├── auth/
    │       └── health/
    └── tests/
        └── unit/
```

## Prerequisites

- Node.js 20+ (tested on Node v24)
- npm 10+
- MySQL 8+

## Installation Instructions

```bash
# Install server dependencies
cd hours/server
npm install

# Install client dependencies
cd ../client
npm install
```

## Environment Variable Configuration

Copy the example environment files and fill in your local values (never commit `.env` files):

```bash
cp hours/server/.env.example hours/server/.env
cp hours/client/.env.example hours/client/.env.local
```

### Server (`hours/server/.env`)

- `NODE_ENV`: `development` | `test` | `production`
- `PORT`: API server port (default `4000`)
- `CLIENT_URL`: Frontend origin for CORS (default `http://localhost:3000`)
- `DATABASE_URL`: MySQL connection string
- `SESSION_SECRET`: At least 32 characters of random entropy in production
- `SESSION_TTL_HOURS`: Session lifetime in hours (default `168`)
- `COOKIE_NAME`: Session cookie name (default `hours_session`)

### Client (`hours/client/.env.local`)

- `NEXT_PUBLIC_API_URL`: Backend API base URL (default `http://localhost:4000/api`)

## Database Setup & Prisma Migrations

1. Ensure MySQL is running and create the database (`hours_db`).
2. Generate the Prisma client and run migrations:

```bash
cd hours/server
npx prisma generate
npx prisma migrate dev --name init_auth
npm run prisma:seed
```

## Development Server Instructions

Run the backend and frontend in separate terminals:

```bash
# Terminal 1 - Backend
cd hours/server
npm run dev

# Terminal 2 - Frontend
cd hours/client
npm run dev
```

- Frontend: `http://localhost:3000`
- Backend health check: `http://localhost:4000/api/health`

## Available Scripts

### Server (`hours/server`)

- `npm run dev` — Start Express API in watch mode
- `npm run build` — Compile TypeScript to `dist/`
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run Vitest unit tests
- `npm run prisma:generate` — Generate Prisma client
- `npm run prisma:migrate` — Run Prisma dev migrations
- `npm run prisma:seed` — Seed demo and admin accounts

### Client (`hours/client`)

- `npm run dev` — Start Next.js dev server
- `npm run build` — Build production Next.js app
- `npm run start` — Start production Next.js server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `tsc --noEmit`

## Userflow, Authflow & Auth Guidelines

### 1. Userflow (Guest vs. Authenticated)
- **Guest Users (Not Logged In)**:
  - Can access **only** public and guest-only routes:
    - Landing page (`/`)
    - Sign in (`/login`), Sign up (`/register`), Password recovery (`/forgot-password`, `/reset-password`)
    - Public footer guideline pages (`/guidelines`, `/trust-safety`, `/terms`, `/privacy`)
  - Attempting to visit any protected route (`/dashboard`, `/marketplace`, `/services`, `/bookings`, `/wallet`, `/profile`, `/settings`) automatically redirects to `/login`.
- **Authenticated Users (Logged In)**:
  - Gain access to all core feature pages (each on its own dedicated route):
    - `/dashboard` — Overview & quick stats
    - `/marketplace` — Browse, search, filter, and request services
    - `/services` — Create, publish, and manage your own service listings
    - `/bookings` — Accept, reject, cancel, complete, and review bookings
    - `/wallet` — Available/locked credits and auditable transaction ledger
    - `/profile` — Personal details, interests, and offered/wanted skills
    - `/settings` — Password change and active session management

### 2. Authflow
1. **Registration (`POST /api/auth/register`)**: Validates input with Zod, hashes password with `scrypt`, creates `User` + `UserProfile` + `CreditWallet` (5 welcome credits) inside a DB transaction, creates a `Session`, and sets an `HttpOnly` session cookie.
2. **Login (`POST /api/auth/login`)**: Verifies credentials with `crypto.timingSafeEqual`, checks account status (`ACTIVE`, not deleted), creates a `Session`, and sets the `HttpOnly` cookie.
3. **Single-Active-Session Enforcement**: When a user is already logged in with an active session, both the UI (`GuestOnlyRoute` redirecting `/login` and `/register` to `/dashboard`) and the backend (`403 Forbidden` on `POST /api/auth/login` and `POST /api/auth/register`) block logging into or creating another account until the user logs out.
4. **Logout (`POST /api/auth/logout`, `POST /api/auth/logout-all`, `DELETE /api/auth/sessions/:sessionId`)**: Revokes the session in MySQL and clears the session cookie, returning the user to guest state.

### 3. Auth Guidelines
- Passwords must be at least 8 characters and include uppercase, lowercase, and numeric characters.
- Passwords are hashed using `crypto.scrypt` with a 16-byte random salt per password.
- Session tokens are generated with `crypto.randomBytes(32)` and stored exclusively as SHA-256 hashes in the `Session` table.
- Session cookies use `HttpOnly`, `SameSite=Lax`, and `Secure` (in production).
- Rate limiting is enforced on `/api/auth/register`, `/api/auth/login`, `/api/auth/forgot-password`, `/api/auth/reset-password`, and `/api/auth/verify-email`.

## Development Roadmap

1. **Completed**: Project Foundation, Database Auth Schema, Landing Page, Authentication & Session Management
2. **Next**: User Profiles & Skill Management, Service Marketplace, Credit Wallet & Transaction Engine
3. **Planned**: Service Requests & Exchanges, Scheduling, Real-Time Notifications & Messaging, Video Meetings, Reviews, Administration, and Organizations
