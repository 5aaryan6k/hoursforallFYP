# HoursForAll (HFA) — Project Progress Log

**Project:** Hours — Share Your Time, Get Your Time  
**Student:** Aaryan Koirala (24045771)  
**Architecture:** Modular Monolith (`hours/client` + `hours/server`)  
**Database:** MySQL + Prisma ORM  
**Last Updated:** 2026-12-23

---

## Completed Milestones

### 1. Project Foundation & Environment
- Split workspace into `hours/client` (Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4) and `hours/server` (Node.js, Express 5, TypeScript, Zod, Helmet, CORS, Cookie Parser).
- Configured `.gitignore` (excluding `node_modules`, `.next`, `dist`, `.env*`, keys, local DB backups, and personal PDFs) and `.env.example` templates.
- Configured MySQL connection (`hours_db` at `127.0.0.1:3306`), Prisma schema, initial migration (`20261223080214_init_hfa_core`), and database seed script (`demo@hours.local`, `admin@hours.local`, 6 service categories, sample service).
- Added startup environment validation (`src/config/env.ts`), centralized error handling (`src/middleware/errorHandler.ts`), structured JSON logging with secret redaction (`src/lib/logger.ts`), and `trust proxy` + bounded rate limiter pruning (`src/lib/security/rateLimit.ts`).

### 2. Landing Page & Public Guest Experience
- Built responsive, AI-friendly landing page (`/`) with interactive skill search, quick filters, sample wallet statement, *How it works*, *Credit system*, *About Hours*, *FAQ* accordion, and CTAs.
- Added AI-legibility assets: `client/public/llms.txt`, `client/public/robots.txt`, OpenGraph/Twitter metadata, and JSON-LD structured data (`Organization`, `WebApplication`, `FAQPage`).
- Added public footer guideline pages: `/guidelines`, `/trust-safety`, `/terms`, and `/privacy`.

### 3. Authentication & Session Security
- Implemented custom session-based auth (`scrypt` password hashing + `timingSafeEqual`, CSPRNG tokens stored as SHA-256 hashes, `HttpOnly` + `SameSite=Lax` cookies).
- Implemented registration (with automatic 5-credit welcome wallet), login, logout, logout-all, active session listing, individual session revocation (`DELETE /api/auth/sessions/:sessionId`), password change, forgot/reset password, and email verification (`/verify-email`).
- Enforced **Single-Active-Session** rule: logged-in users are blocked on both client (`GuestOnlyRoute` → `/dashboard`) and server (`403 Forbidden` on `POST /api/auth/login` and `POST /api/auth/register`) from switching accounts without logging out first.
- Added shared `AuthProvider` context (`AuthProvider.tsx`) so navbar and protected routes update immediately across auth state changes.
- Documented **Userflow**, **Authflow**, and **Auth Guidelines** in `README.md`.

### 4. Core HFA Platform Modules
- **Profiles & Skills (`/profile`, `/api/profiles`)**: Personal profile editing (`displayName`, `bio`, `location`, `interests`), `OFFERED`/`WANTED` skills with proficiency and experience, and public profile lookup with average rating.
- **Service Marketplace & My Services (`/marketplace`, `/services`, `/api/services`)**: Category browsing, keyword/category/credit-range search and pagination, and provider CRUD with ownership validation.
- **Credit Wallet & Ledger (`/wallet`, `/api/wallet`)**: Tracks `availableCredits`, `lockedCredits`, `totalEarned`, `totalSpent`, and immutable `CreditTransaction` history with idempotency keys and non-negative balance guards.
- **Bookings & Exchanges (`/bookings`, `/api/bookings`)**: Request service, provider accept (atomically locks requester credits) or reject, cancel (refunds locked credits if accepted), and confirm completion (atomically releases locked credits to provider).
- **Ratings & Reviews (`/api/reviews`)**: 1–5 star ratings and comments for completed bookings with duplicate-review prevention.

---

## Verification Status

| Check | Scope | Result |
|---|---|---|
| `hours/server` TypeScript (`npm run typecheck`) | All server modules | Passed |
| `hours/server` Unit Tests (`npm test`) | 6 test files, 17 tests (auth, password, token, service schema, atomic wallet) | Passed (17/17) |
| `hours/server` Build (`npm run build`) | `tsc` compilation to `dist/` | Passed |
| `hours/client` Build (`npm run build`) | Next.js production build (20 static routes) | Passed |
| `hours/client` TypeScript (`npm run typecheck`) | All client pages & components | Passed |
| MySQL Migration & Seed | `hours_db` (`20261223080214_init_hfa_core`) | Applied & Seeded |

---

## Remaining / Planned Phases

- [ ] Real-time messaging and notifications (WebSockets / Socket.IO)
- [ ] Audio/video sessions (WebRTC / LiveKit)
- [ ] Administration & moderation dashboard (account suspension, reports, audit logs)
- [ ] Organization / college multi-tenant support
- [ ] End-to-end tests (Playwright) and production deployment
