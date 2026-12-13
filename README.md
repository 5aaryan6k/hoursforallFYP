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

## Authentication Functionality

- Passwords are hashed using `crypto.scrypt` with a per-password 16-byte random salt and verified with `crypto.timingSafeEqual`.
- Session tokens are generated via `crypto.randomBytes(32)` and stored as SHA-256 hashes in the `Session` table.
- Sessions are delivered via `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production).
- Protected frontend routes under `(user)` verify the active session and redirect unauthenticated visitors to `/login`.

## Development Roadmap

1. **Completed**: Project Foundation, Database Auth Schema, Landing Page, Authentication & Session Management
2. **Next**: User Profiles & Skill Management, Service Marketplace, Credit Wallet & Transaction Engine
3. **Planned**: Service Requests & Exchanges, Scheduling, Real-Time Notifications & Messaging, Video Meetings, Reviews, Administration, and Organizations
