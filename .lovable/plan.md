# QIRA — Phase 1 foundation

## Scope
Build only the foundation requested, not the ordering, payment, dashboard, or live invitation systems yet.

## Public experience
- Create an Arabic-first, fully RTL design system using QIRA’s forest green, warm gold, and ivory palette, with elegant Arabic typography and responsive layouts.
- Build the homepage with a distinctive editorial wedding aesthetic, clear package entry points, and a premium purchasing narrative.
- Build a filterable invitation template gallery and individual template preview pages using original invitation artwork.
- Build the pricing page with the exact Starter, Premium, Royal, additional-invitation, validity-extension, and custom-design prices and limits supplied.
- Add shared navigation, footer, mobile layouts, and unique metadata for every public route.

## Separate account entrances
- Add `/auth`, `/control/owner/login`, and `/control/admin/login` as visually and structurally separate interfaces.
- Keep sign-in inactive and clearly labelled pending backend security approval; no fake sessions, fake redirects, or frontend-only permission claims.

## Backend architecture for review
- Write a concrete Supabase schema covering customers, owner/admin identities, granular permissions, immutable order pricing snapshots, events, invitations, guests, private payments, custom designs, validity extensions, QR check-in, and audit logs.
- Propose RLS and backend-enforced authorization for every sensitive table, including private receipt storage and secure random public tokens.
- Document editing locks, expiration, approval-only publishing, owner-only administrator management, and the initial owner bootstrap process.
- Do not create migrations, enable authentication, or implement database security before this proposal is reviewed.

## Verification
- Add focused tests for exact prices, package entitlements, and validity/editing rules.
- Exercise the public navigation, template previews, and all three login routes in the browser at mobile and desktop sizes.
- Leave later commercial phases explicitly tracked in the project roadmap.
