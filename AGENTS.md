# Architecture Rules & Structural Coding Standards

This document establishes the non-negotiable architectural rules, structural design patterns, and folder conventions for this codebase. Every feature, component, service, and API route must follow this specification.

---

## 1. Complete Feature-Driven Architecture Blueprint

All capabilities are encapsulated inside `src/features/<feature_name>/` using this exact 6-part structural layer:

```text
src/features/<feature_name>/
├── controllers/            # 1. HTTP Request & Response handlers (Zod validation, status codes)
│   └── <feature>.controller.ts
├── services/               # 2. Business logic (business rules, tier checks, calculations)
│   └── <feature>.service.ts
├── models/                 # 3. Direct DB / Prisma data access layer (ORM queries only)
│   └── <feature>.model.ts
├── schemas/                # 4. Zod schemas & input validation definitions
│   └── <feature>.schema.ts
├── components/             # 5. UI Components explicitly split by execution boundary
│   ├── client/             # 'use client' ONLY (forms, toggles, state, browser events)
│   │   └── <Widget>Form.tsx
│   └── server/             # Server components (pure SSR presentation, zero client JS)
│       └── <Widget>Card.tsx
└── types/                  # 6. Inferred TypeScript types, DTOs, and domain contracts
    └── <feature>.types.ts
```

### Layer Responsibilities:
1. **Controllers (`controllers/`)**: Thin HTTP adapters. Parse incoming requests, validate input via Zod schemas, invoke the Service Layer, and return standardized JSON responses.
2. **Services (`services/`)**: Pure business logic. Does NOT deal with HTTP request/response objects. Can be called by Controllers OR directly by Server Components.
3. **Models / Repositories (`models/`)**: Isolates raw database (Prisma) queries. If the underlying database changes, only this layer is updated.
4. **Schemas (`schemas/`)**: Defines Zod validation schemas for all inputs (request bodies, query params, form inputs).
5. **Components (`components/`)**: Separated into `client/` and `server/` to prevent bundle pollution.
6. **Types (`types/`)**: TypeScript types inferred from Zod schemas (`z.infer<...>`) or Prisma models.

---

## 2. Server Components vs. Client Components Boundary

### Rules:
1. **Pages (`page.tsx`) and Layouts (`layout.tsx`) MUST be Server Components**:
   - Never place `'use client'` on a page or layout.
   - Pages run on Node.js and fetch data directly from the **Service Layer**.
2. **Never HTTP `fetch()` Internal Next.js APIs from Server Components**:
   - ❌ Anti-pattern: `fetch('http://localhost:3000/api/...')` inside Server Components.
   - ✅ Correct: Import and call `FeatureService.getData()` directly (0ms network loopback, instant SSR, no port conflicts).
3. **Push Client Components to the Leaves**:
   - Reserve `'use client'` strictly for interactive leaf elements: forms, buttons with `onClick`, dropdowns, modals, and WebGL/canvas animations.
4. **React Children Composition Pattern**:
   - A Client Component cannot directly import a Server Component.
   - If a Client shell needs to wrap a Server Component, pass the Server Component as `{children}`.

---

## 3. Standardized API Response & Error Handling

All API Route Handlers (`src/app/api/.../route.ts`) must return a consistent JSON response envelope:

```typescript
// Success Response (HTTP 200 / 201)
{
  "success": true,
  "data": { ... },
  "timestamp": "2026-11-29T11:45:00.000Z"
}

// Error Response (HTTP 400 / 401 / 403 / 404 / 500)
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR" | "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "INTERNAL_SERVER_ERROR",
    "message": "Human-readable description",
    "details": [ ... ] // Optional Zod field errors
  },
  "timestamp": "2026-11-29T11:45:00.000Z"
}
```

- API Routes must delegate handling to Feature Controllers.
- All request payloads must be validated using Zod schemas before touching the Service Layer.
- **Machine-Level Error Codes (`src/lib/api/error-codes.ts`)**: All errors must return a machine-readable `ErrorCode` (never match on human-readable strings on the frontend; use `parseClientError` from `src/lib/api/error-messages.ts`).
- **Express-Style Controller Auth (`src/lib/api/with-middleware.ts`)**: Protected API routes must wrap their handlers with `withAuthUser`, `withSuperAdmin`, or `withApiMiddlewares`, which verifies the JWT session and passes `session` directly to the controller. Public APIs omit the wrapper.

---

## 4. Multi-Tenant SaaS Routing Architecture

| Route Pattern | Protection Level | Purpose | Data Access Mechanism |
|---|---|---|---|
| `/` | Public | SaaS Product Landing Page (Marketing, pricing, features) | Static / Server Component |
| `/login` | Public (Guest only) | User authentication entry point | Redirects to `/admin` if session exists |
| `/signup` | Public (Guest only) | User registration entry point | Redirects to `/admin` if session exists |
| `/p/[slug]/*` | Public Multi-Tenant | Creator's public portfolio | Server Component querying `PortfolioService` by `slug` |
| `/admin/*` | Private (Auth required) | Creator management dashboard & AI config | Scoped strictly to authenticated `userId` |
| `/super-admin/*` | Private (Super Admin) | Platform analytics, tenant billing, system controls | Scoped to `isSuperAdmin === true` |

### Sub-Pages of `/p/[slug]/*`:
- `/p/[slug]`: Portfolio overview / home
- `/p/[slug]/projects`: Filterable case studies directory
- `/p/[slug]/projects/[projectSlug]`: In-depth project case study detail
- `/p/[slug]/services`: Freelance offerings & engagement models
- `/p/[slug]/resume`: Verified employment & technical skills matrix
- `/p/[slug]/contact`: Contact channels & lead inquiry submission form

---

## 5. Multi-Layer Middleware & Global Enums Architecture

1. **Global Enums Standard**:
   - All roles, permissions, cookie keys, plan tiers, and record statuses must be defined in a single global enums module and imported everywhere — never hardcode raw magic strings.
   - Permissions are mapped to roles via a central role-permission table and checked with a shared permission helper across all layers.
2. **4-Layer Composable Middleware Model** (every layer composes only the middlewares it needs, passing a shared context from one middleware to the next so tokens are never verified twice):
   - **Layer 1 — Edge / Page Level (Request Pipeline)**:
     - Runs 100% on the server/edge before any page or API executes.
     - First runs global middlewares on all non-static requests (security headers and unique request-ID tracing), then matches the URL prefix against **route-based page pipelines**.
     - Each route group declares its own middleware array: guest-only pages (login/signup) redirect active sessions away; creator pages run auth-only verification; super-admin pages chain auth verification followed by permission verification.
     - Auth middleware verifies the session cookie once and stores the session and role in a shared pipeline context so downstream permission middleware reads it directly.
     - Never run heavy database queries inside Edge middleware.
   - **Layer 2 — API Controller Level (Express-Style Per-Route Chain)**:
     - Instead of maintaining a central list of protected API URLs in Edge middleware, each API route explicitly composes an ordered array of middlewares (e.g. authentication, then permission check) before invoking its controller.
     - Public APIs omit auth middlewares; protected APIs wrap with auth (or auth + permission) so the verified session and role are injected directly into the controller.
   - **Layer 3 — Server Action Level (`'use server'` Safe Actions)**:
     - Internal UI mutations chain composable middlewares (authentication, permission checks, and Zod input validation) before executing business logic.
     - Any thrown domain or validation error passes through the **exact same** server error-mapping logic used by API controllers, returning machine-readable error codes to the client.
   - **Layer 4 — Server Component Level (SSR Guard)**:
     - Protected Server Component layouts and pages verify the session cookie and required permissions directly on the server before querying data or rendering UI, redirecting unauthorized visitors immediately without client-side loading flashes.
3. **External Rate Limiting**:
   - Rate limiting is delegated to an external gateway or managed service rather than in-memory application state.

---

## 6. Centralized Environment & Configuration Security

- **Zero Raw `process.env` Calls**: Never call raw `process.env.VARIABLE_NAME` inside components, controllers, or services.
- **Central Validated Module (`src/config/env.ts`)**:
  - All environment variables are validated at startup through a centralized Zod schema.
  - Guarantees fail-fast behavior if a required variable is missing or malformed on startup.
- **Secret Isolation**:
  - Server-only secrets (JWT secret, DB connection, private API keys) must NEVER be prefixed with `NEXT_PUBLIC_` and never imported into Client Components (`'use client'`).
  - Browser-accessible values must be explicitly prefixed with `NEXT_PUBLIC_` and validated in `env.ts`.

---

## 7. Dual Global Error Handling Architecture

Errors must be handled symmetrically across both Server and Client execution environments:

### Server-Side Global Error Handler (`src/lib/api/error-handler.ts`):
- All Controller actions are wrapped by a global error handler.
- **Zod Validation Errors**: Mapped automatically to HTTP `400 Bad Request` with field-by-field validation details.
- **Application Domain Errors (`AppError`)**: Custom subclasses (`UnauthorizedError`, `NotFoundError`, `ForbiddenError`) return their respective HTTP status codes (`401`, `404`, `403`).
- **Unexpected Exceptions (500)**: Full stack traces and query details are logged strictly on the server; the client receives a safe, sanitized generic message preventing internal credential leaks.

### Client-Side Global Error Interceptor (`src/lib/api/client.ts`):
- Client components execute requests through a centralized `apiClient` wrapper rather than raw `fetch()`.
- **Envelope Parsing**: Unwraps `{ success, data, error }` automatically.
- **Session Expiry (401)**: Intercepts expired session tokens and seamlessly redirects to `/login?expired=true`.
- **Form Error Binding**: Binds field-level error messages returned by server validation directly into client form states.
- **User Feedback**: Standardizes toast notifications and visual alerts for network failures or server outages.

---

## 8. Single-Source Shared Zod Validation (Client + Server)

Validation logic is defined **once** inside `src/features/<feature>/schemas/<feature>.schema.ts` and shared across the network boundary:

1. **Client-Side Form Validation**:
   - Client components import the schema to validate user input before sending network requests (e.g., via `react-hook-form` + `@hookform/resolvers/zod` or `schema.safeParse`).
   - Yields instantaneous inline feedback for invalid fields with zero network latency.
2. **Server-Side Gatekeeper**:
   - Controllers and Server Actions run `schema.parse(payload)` on incoming requests.
   - Any malicious or malformed request bypassing client controls is rejected immediately with HTTP `400 Bad Request`.
3. **End-to-End Type Safety**:
   - TypeScript DTOs are inferred directly using `z.infer<typeof schema>`, guaranteeing that client form states and server handlers remain synchronized.

---

## 9. Mutation Strategy: Server Actions vs. API Route Handlers

Choose the appropriate mutation mechanism based on caller context:

| Mutation Mechanism | Target Use Cases | Implementation Rules |
|---|---|---|
| **Server Actions (`'use server'`)** | Internal Dashboard UI forms, settings toggles, inline record updates | - Built with `next-safe-action` (`authActionClient` / `superAdminActionClient` in `src/lib/actions/safe-action.ts`).<br>- Executed on the client via `runAction()` + `parseActionError()`.<br>- Automatically revalidates page cache via `revalidatePath` / `revalidateTag`.<br>- Validates inputs with Zod schemas.<br>- Scoped strictly to authenticated `userId`. |
| **API Route Handlers (`/api/...`)** | External Webhooks (Stripe, GitHub), third-party integrations, public REST endpoints, binary uploads | - Thin HTTP adapters delegating immediately to Feature Controllers.<br>- Standardized JSON response envelopes (`{ success, data, error, timestamp }`). |

---

## 10. Deterministic Caching & Cache Invalidation Strategy

1. **Rendering Model Segregation**:
   - **Static Pages (`/`)**: Pre-rendered at build time with high cache retention.
   - **Multi-Tenant Portfolios (`/p/[slug]/*`)**: Dynamically rendered via SSR or Incremental Static Regeneration (ISR) tagged by tenant.
2. **Immediate Invalidation on Mutation**:
   - When a creator updates their profile, projects, or AI config in `/admin`, the mutation function must trigger:
     ```typescript
     revalidatePath(`/p/${slug}`);
     revalidateTag(`portfolio-${slug}`);
     ```
   - Guarantees immediate cache consistency for visitors without requiring application redeployment.

---

## 11. Cloud Media Storage & Asset Upload Architecture

1. **Zero Local File Storage**:
   - User-uploaded assets (avatars, project screenshots, PDF resumes) must never be written to the local server filesystem or committed to Git.
2. **Presigned Cloud Upload Pattern**:
   - Client requests a presigned upload URL from an authenticated endpoint (`/api/upload/presign`).
   - Browser uploads the file directly to object storage (Cloudflare R2, AWS S3, or Supabase Storage).
   - Only the resulting public CDN URL string is persisted to the database.

---

## 12. Operational Telemetry & External Fault Isolation

1. **Structured Logging**:
   - Avoid unstructured `console.log`. Log entries must use structured JSON: `{ level, timestamp, tenantId, userId, action, error }`.
2. **Immutable Audit Trails**:
   - Security-sensitive actions (password reset, email change, custom domain linkage, role elevation) record append-only rows in an audit store.
3. **External Circuit Breakers**:
   - All third-party network integrations (AI model APIs, email webhooks) must be isolated with strict timeout guards and fallback circuits to prevent external latency or outages from cascading into portfolio downtime.
