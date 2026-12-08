# Next.js Full-Stack SaaS Template

A production-ready **Next.js 16 (App Router + Turbopack)** full-stack starter template built with a strict feature-driven 6-layer architecture, Prisma + MongoDB, complete authentication (Email/Password, 6-digit Email OTP, Google OAuth, and Forgot/Reset Password), 4-layer composable middleware, Zod environment validation, and pluggable email delivery.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Server Components, Server Actions) + React 19
- **Styling**: Tailwind CSS v4 + `lucide-react` + `sonner` toasts
- **Database**: Prisma ORM + MongoDB (`prisma/schema.prisma`)
- **Validation & Forms**: Zod + `react-hook-form` + `@hookform/resolvers` + `next-safe-action`
- **Auth & Security**: `jose` (HTTP-only JWT session cookies & 15-min password reset tokens), `bcryptjs`, `otplib`, `google-auth-library`
- **Email**: Separated HTML templates (`src/lib/email/templates/`) + pluggable providers (`console`, `appscript`, `smtp`)

---

## Features Included

- **Authentication & Account Recovery** (`src/features/auth/`):
  - Email & password **Signup** (`/signup`) and **Login** (`/login`)
  - **6-digit Email OTP Verification** (`/verify-email`)
  - **Google Sign-In** (One-Tap / OAuth ID token verification)
  - **Forgot Password & Reset Password** (`/forgot-password`, `/reset-password`) with 15-minute signed JWT click links, server-side pre-render validation, and automatic invalidation after password change
- **4-Layer Composable Middleware**:
  1. Edge/Page pipelines (`src/middleware.ts`, `src/lib/middleware/`)
  2. Express-style API route wrappers (`withAuthUser`, `withSuperAdmin` in `src/lib/api/with-middleware.ts`)
  3. Safe Server Actions (`actionClient`, `authActionClient` in `src/lib/actions/safe-action.ts`)
  4. Server Component SSR guards
- **Centralized Env & Error Handling**:
  - Startup Zod validation in `src/config/env.ts` (zero raw `process.env` calls)
  - Machine-readable `ErrorCode`s (`src/lib/api/error-codes.ts`) and `runAction` client wrapper (`src/lib/actions/action-client.ts`)

---

## Architecture Blueprint

Every feature lives under `src/features/<feature_name>/` following a 6-layer separation (see `AGENTS.md` for full rules):

```text
src/features/<feature_name>/
├── controllers/        # Thin HTTP adapters (Zod validation + standardized JSON responses)
├── services/           # Pure business logic (called by Controllers, Actions, or Server Components)
├── models/             # Prisma data access layer
├── schemas/            # Shared Zod schemas (Client + Server)
├── components/
│   ├── client/         # 'use client' interactive leaf components
│   └── server/         # Pure SSR Server Components
└── types/              # Inferred TypeScript DTOs & contracts
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your values:
```bash
cp .env.example .env.local
```

### 3. Initialize Prisma & MongoDB
```bash
npm run db:generate
npm run db:push
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

All variables are validated at startup in `src/config/env.ts`:

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Yes | Base app URL used for email links (e.g. `http://localhost:3000`) |
| `DATABASE_URL` | Yes (for DB) | MongoDB connection string for Prisma |
| `JWT_SECRET` | Yes | Secret key (min 32 chars) for session & reset JWTs |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Optional | Google OAuth Client ID for browser Sign-In |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth Client ID for server verification |
| `EMAIL_PROVIDER` | Optional | `console` (default), `appscript`, or `smtp` |
| `EMAIL_APPS_SCRIPT_URL` | If `appscript` | Deployed Google Apps Script Web App URL (e.g. `.../exec?action=send_email`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | If `smtp` | Standard Nodemailer SMTP credentials |

---

## Email Delivery Setup

Email templates live in `src/lib/email/templates/` (`otp.template.ts`, `password-reset.template.ts`). Providers only handle transport:

- **`console` (default)**: Logs emails to your terminal in local development.
- **`appscript`**: Sends `{ to, subject, html, text }` via `POST` to `EMAIL_APPS_SCRIPT_URL` (e.g. a Google Apps Script Web App relay calling `MailApp.sendEmail`).
- **`smtp`**: Uses Nodemailer with `SMTP_*` credentials.

---

## Available Scripts

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `next dev` | Start development server |
| `npm run build` | `next build` | Build for production |
| `npm run start` | `next start` | Start production server |
| `npm run lint` | `eslint` | Run ESLint |
| `npm run typecheck` | `tsc --noEmit` | Run TypeScript type checker |
| `npm run db:generate` | `prisma generate` | Generate Prisma Client |
| `npm run db:push` | `prisma db push` | Push Prisma schema to MongoDB |
