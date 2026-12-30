# QIRA Admin — Owner/Admin Panel (Frontend Only)

Separate frontend app for the QIRA owner/admin panel, intended to be served
from an **admin subdomain** (e.g. `admin.<domain>`), never from the customer
site. There is no link to this panel anywhere on the customer site.

## Status

- **Design/frontend only.** All data is mock/sample data, clearly labeled in
  the UI. Nothing is connected to a backend or Supabase.
- **Login is demo-only.** It is not real authentication and provides no
  security. Do not enter real credentials. Real login must be implemented
  server-side with mandatory TOTP (AAL2) and fresh-MFA checks for sensitive
  operations, per the approved QIRA backend design.
- `noindex` meta and `public/robots.txt` disallow indexing.

## Run locally

```bash
cd apps/admin
npm install   # or reuse the repo root node_modules
npm run dev   # http://localhost:5174
npm run build
```

Demo login: any email, any password, then any 6-digit code.
A role switcher (owner/admin) in the sidebar demonstrates permission-aware UI:
admins without a permission do not see its screen or actions. Price changes
and admin management are locked as owner-only.

## Architecture

- React + TypeScript + Vite, Arabic RTL, ظلّ الشناشيل identity
  (ink `#2A1B22`, rose `#8C4A5B`, dusty `#C9A3AB`, pearl `#F3EAE6`,
  pewter `#A79FA3`), Amiri headings + IBM Plex Sans Arabic body.
- Exact QIRA logo paths copied from `src/components/brand/BrandMark.tsx`
  (never redrawn; kasra retained) in `src/components/Logo.tsx`.
- **Data adapter boundary:** the UI talks only to `AdminDataAdapter`
  (`src/data/adapter.ts`). Today `src/data/index.ts` exports the mock
  implementation (`src/data/mock.ts`). When the backend is ready, implement
  the same interface against the real API (with the admin subdomain as the
  only allowed origin for admin operations) and swap that one export —
  no UI changes needed.
- Screens: login (email + password + TOTP step), overview, orders
  (search/filter), payments/receipts (approve/reject with confirm dialog,
  decision recorded in UI state), customers, templates/packages
  (15,000 / 25,000 / 40,000 IQD, owner-only price note), staff &
  permissions, audit log. Loading/empty/error states are handled in
  adapter-driven lists.

## Deployment (later, not done)

Build output (`dist/`) is a static site to serve from the admin subdomain
only, behind real server-side authentication. Do not deploy it publicly
while login is demo-only.
