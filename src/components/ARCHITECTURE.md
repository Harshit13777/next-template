# Component Architecture Guide: Server vs. Client Components

This document outlines the architectural conventions for Next.js Server Components and Client Components in this repository.

## 1. Core Principles

1. **Pages (`page.tsx`) & Layouts (`layout.tsx`) are Server Components by default**:
   - They fetch data directly from the Service Layer (e.g. `PortfolioService.getPortfolioDataBySlug(slug)`).
   - They never perform internal HTTP `fetch('http://localhost:3000/api/...')`.
   - They do not include `'use client'`.

2. **Push Client Components to the Leaves**:
   - Only components requiring client-side interactivity, state, lifecycle hooks (`useState`, `useEffect`), or browser APIs (`window`, `localStorage`, event handlers) should be Client Components (`'use client'`).
   - Keep `'use client'` components focused on UI interaction (forms, toggles, dropdowns, canvas).

3. **Client Components Cannot Import Server Components Directly**:
   - If a Client Component imports another component, that imported component automatically executes on the client.
   - **Composition Solution**: Pass Server Components as `children` or props into the Client Component shell.

---

## 2. Directory Structure Conventions

Feature components are grouped explicitly by their execution boundary:

```text
src/
├── features/
│   └── <feature_name>/
│       ├── services/                  <-- [SERVER] Direct database queries & business logic
│       │   └── <feature>.service.ts
│       └── components/
│           ├── client/                <-- [CLIENT] 'use client' interactive UI & forms
│           │   ├── <Widget>Form.tsx
│           │   └── <Widget>Nav.tsx
│           └── server/                <-- [SERVER] Server-rendered UI components & shells
│               └── <Widget>Card.tsx
├── components/
│   ├── ui/                            <-- Shared presentation widgets (buttons, badges)
│   ├── layout/                        <-- Shared layout components
│   └── theme/                         <-- Theme customizer and dark mode providers
```

---

## 3. Example: Composition Pattern

```tsx
// Server Page (src/app/p/[slug]/page.tsx)
import { ClientContainer } from '@/features/portfolio/components/client/ClientContainer';
import { ServerDataDisplay } from '@/features/portfolio/components/server/ServerDataDisplay';
import { PortfolioService } from '@/features/portfolio/services/portfolio.service';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await PortfolioService.getPortfolioDataBySlug(slug);

  return (
    <ClientContainer>
      {/* ServerDataDisplay runs on the server, only its rendered output is passed to client */}
      <ServerDataDisplay data={data} />
    </ClientContainer>
  );
}
```
