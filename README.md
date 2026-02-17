# Multi-Tenant SaaS Platform (RBAC + Next.js)

A **project health check-in** app: one-line status per project (green / yellow / red) so org leads see how things are going without digging through Jira or Notion. One deployment serves many organizations with **data isolation**, **subdomain/path-based routing**, and **role-based access control (RBAC)**. Built to demonstrate patterns that matter for mid-level+ roles.

## Purpose

**Why this app exists:** Teams already use Jira, Linear, or Notion for tasks. This is the lightweight layer for *“How is this project doing this week?”*—a single status and optional note per project. Leads get a dashboard; editors and admins set health; viewers see read-only. Multi-tenant so one SaaS deployment serves many companies; RBAC so the right people can update vs. only view.

## Capabilities at a glance

- **Project health** – Each project has a status (green / yellow / red) and optional note. Editors and admins set or update it; everyone can see it. “No status” until someone sets one.
- **Projects** – Create, read, update (name/description), and delete. Create/Edit/Delete gated by role (Viewer: read-only; Editor: create + edit; Admin: full CRUD).
- **Members** – List all members and their roles in the org. Permissions already support invite/remove (Admin only); UI for those can be added.
- **Settings** – View organization name; Admins can update it. Editor and Viewer can only view.
- **Auth & tenant** – Email-based login (demo), org switcher, JWT session, middleware-enforced tenant + auth.

## Stand-out features

- **Next.js Middleware** – Subdomain and path-based tenant resolution plus auth checks before the page renders.
- **RBAC** – Fine-grained permissions (Admin, Editor, Viewer) enforced in **Server Actions** and **Server Components**.
- **Partial Prerendering (PPR) / Streaming** – Dashboard uses a static shell with **Suspense** so tenant-specific data streams in (enable `cacheComponents` in Next 16 for full PPR).

## Tech stack

- **Next.js 15+** (App Router), TypeScript
- **Drizzle ORM** + SQLite (zero external DB for local dev)
- **JWT session** in HTTP-only cookies (jose)
- Path-based tenants: `/t/{slug}/...` (works on localhost; subdomain supported in prod)

## Quick start

**From a clone (e.g. from GitHub):**

```bash
git clone https://github.com/YOUR_USERNAME/nextjs-multi-tenant-saas.git
cd nextjs-multi-tenant-saas
npm install
npm run db:seed
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). Sign in with **admin@example.com** or **editor@example.com** (see demo logins below).

**Demo logins** (after seed):

| Email               | Orgs              | Role in Acme | Role in Globex |
|---------------------|-------------------|--------------|-----------------|
| admin@example.com   | Acme Corp, Globex | Admin        | Viewer          |
| editor@example.com  | Acme Corp         | Editor       | —               |

- **Admin**: full access (projects CRUD, members read/invite/remove, settings read/update).
- **Editor**: create/read/update projects (no delete), read members and settings.
- **Viewer**: read-only (projects, members, settings).

### What you can do in the app

| Area | Admin | Editor | Viewer |
|------|--------|--------|--------|
| **Dashboard** | Create, edit, delete projects; set project health | Create, edit projects; set project health | View projects and health only |
| **Members** | View list (invite/remove UI can be added) | View list | View list |
| **Settings** | View and change org name | View only | View only |

## Project structure

```
src/
├── middleware.ts              # Tenant + auth: path/subdomain → slug, session check
├── app/
│   ├── actions/
│   │   ├── auth.ts            # login
│   │   ├── projects.ts        # createProject, updateProject, deleteProject (RBAC)
│   │   └── settings.ts        # updateOrganizationName (settings:update)
│   ├── api/logout/            # POST to clear session
│   ├── login/                 # Sign in (email only for demo)
│   ├── choose-org/            # Org switcher (tenant list)
│   └── t/[tenantSlug]/        # Tenant-scoped app
│       ├── layout.tsx        # Resolves tenant + role, shows header
│       ├── dashboard/        # Projects: list, create, edit, delete (by role)
│       │   ├── page.tsx
│       │   ├── tenant-projects.tsx
│       │   ├── project-row.tsx + edit-project-form.tsx
│       │   ├── create-project-form.tsx
│       │   └── delete-project-button.tsx
│       ├── members/          # List members & roles (members:read)
│       │   └── page.tsx
│       └── settings/         # Org name: read all, update admin only
│           ├── page.tsx
│           └── settings-form.tsx
├── lib/
│   ├── middleware-helpers.ts   # Tenant routing (path/subdomain), public paths; used by middleware + tests
│   ├── middleware-helpers.test.ts
│   ├── db/schema.test.ts       # RBAC can(), getPermissionsForRole
│   ├── rbac.test.ts
│   ├── auth/
│   │   ├── session.ts         # JWT create/get/delete
│   │   └── tenant.ts         # getTenantBySlug, getTenantContext, getOrganizationsForUser
│   ├── db/
│   │   ├── schema.ts         # Orgs, users, memberships, projects + ROLES, PERMISSIONS, can()
│   │   └── index.ts          # Drizzle SQLite client
│   └── rbac.ts               # requirePermission, assertPermission (used in actions/components)
```

## Middleware (tenant + auth)

- **Tenant from request**: path `/t/acme/...` → `acme`; or subdomain `acme.myapp.com` → `acme`.
- **Session**: JWT in cookie validated in middleware; unauthenticated tenant routes redirect to `/login?returnTo=...`.
- **Public routes**: `/`, `/login`, `/choose-org` (and `/api/login` if you add it).

## RBAC

- **Roles**: `admin`, `editor`, `viewer`.
- **Permissions**: e.g. `projects:create`, `projects:read`, `projects:update`, `projects:delete`, `members:read`, `settings:read`, etc. (see `src/lib/db/schema.ts`).
- **Server Actions** (e.g. `createProject`, `deleteProject`): call `getTenantContext(tenantSlug, userId)` then `assertPermission(ctx.role, "projects:create")` (or similar); throw if forbidden.
- **Server Components**: use `requirePermission(ctx.role, "projects:read")` to show/hide or filter data.

## Partial Prerendering / streaming

- **Dashboard** (`/t/[tenantSlug]/dashboard`): static shell (title, “New project” form for those with permission) and a **Suspense** boundary around `<TenantProjects />`, which fetches tenant-scoped projects. That gives streaming of tenant-specific data.
- For **full PPR** with Next 16 canary: set `cacheComponents: true` in `next.config.ts` and wrap any route that uses cookies/DB in `<Suspense>` so uncached data is only read inside boundaries.

## Data isolation

- All tenant data is keyed by `organizationId`. Server Components and Server Actions resolve the tenant from the URL (and session), then pass `organizationId` into DB queries (e.g. `where eq(projects.organizationId, ctx.organizationId)`). No tenant ID from client; no cross-tenant leakage.

## Testing

- **Unit / integration** (Vitest): RBAC (`can`, `getPermissionsForRole`, `assertPermission`), middleware routing helpers (tenant from path/subdomain, public paths).
- **E2E** (Playwright): auth flow, RBAC in the UI (editor sees create/edit, viewer sees no create/edit/delete), Members and Settings navigation.

```bash
npm run test:run      # Unit tests (Vitest)
npm run test          # Unit tests in watch mode
npm run db:seed       # Seed DB before e2e (required)
npm run test:e2e      # E2E (Playwright; starts dev server)
npm run test:e2e:ui   # E2E with UI
```

First time: `npx playwright install chromium` to install the browser.  
Test layout: unit tests next to source (`src/**/*.test.ts`); E2E in `e2e/auth-and-rbac.spec.ts`.

## Scripts

- `npm run dev` – Start dev server
- `npm run build` / `npm run start` – Production
- `npm run db:seed` – Create DB + seed orgs, users, memberships, projects
- `npm run db:studio` – Drizzle Studio (if configured)
- `npm run test` / `npm run test:run` – Unit tests (Vitest)
- `npm run test:e2e` – E2E tests (Playwright)

## Environment

- **SESSION_SECRET** – Used to sign JWT session cookies. Optional for local dev (a default is used). **Set in production:** copy `.env.example` to `.env` and set a long random value (e.g. `openssl rand -base64 32`).
- Database path is `data/saas.db` (created by `npm run db:seed`). The `data/` folder is gitignored.

## Deploying to GitHub and beyond

**Before you push**

- Run `npm run test:run` (unit tests should pass).
- Run `npm run db:seed` locally to confirm the DB and migrations work.
- Do not commit `.env` or the `data/` folder (both are in `.gitignore`). If you use a production DB URL or secrets later, set them in your host’s environment, not in the repo.
- On some setups (e.g. Next canary), `npm run lint` may fail; the repo is still fine to push if tests pass.

**Push to GitHub**

1. Create a new repo on GitHub (no need to add README/license if you already have them).
2. From the project root:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: multi-tenant project health app"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```
3. Do **not** commit `.env` or `data/` (they are in `.gitignore`). Set `SESSION_SECRET` (and any DB URL for production) in your host’s environment or secrets.

**Production deployment (e.g. Vercel)**

- This app uses SQLite with a local file (`data/saas.db`). For a hosted deployment you’d typically switch to a hosted DB (e.g. Turso, PlanetScale, or Postgres) and point Drizzle at it; the schema and auth/RBAC logic stay the same.
- Set `SESSION_SECRET` in the platform’s environment variables.
- For path-based tenants, use your app’s URL + `/t/{slug}/...`. For subdomain tenants you’d configure DNS and (on Vercel) optional rewrites.

---

This structure shows you can design **multi-tenant routing**, **auth in middleware**, **RBAC in Server Actions and Server Components**, and **streaming/PPR-ready** layouts—all useful for mid-level full-stack roles.
