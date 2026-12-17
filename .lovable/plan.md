# QIRA — Phase 1 foundation

## Scope
Build only the foundation requested, not the ordering, payment, dashboard, or live invitation systems yet.

## Public experience
- Create an Arabic-first, fully RTL design system using QIRA’s forest green, warm gold, and ivory palette, with elegant Arabic typography and responsive layouts.
- Build the homepage with a distinctive editorial wedding aesthetic, clear package entry points, and a premium purchasing narrative.
- Build a filterable invitation template gallery and individual template preview pages using original, premium, non-stock-looking invitation artwork consistent with QIRA’s identity, each shown as a portrait invitation-paper preview (not a realistic phone frame).
- Build the pricing page with these exact values: Starter 15,000 IQD; Premium 25,000 IQD including 300 invitations; Royal 40,000 IQD including 500 invitations; each additional 100 invitations 5,000 IQD; one seven-day validity extension 5,000 IQD; custom invitation design 15,000 IQD.
- State clearly that every package covers one event only and standard expiration is exactly 72 hours after the event start timestamp.
- Add shared navigation, footer, mobile layouts, and unique metadata for every public route.

## Separate account entrances
- Add `/auth`, `/control/owner/login`, and `/control/admin/login` as visually and structurally separate interfaces, with no administrator or owner access exposed in public customer navigation.
- Keep sign-in inactive and clearly labelled pending backend security approval; no fake sessions, fake redirects, or frontend-only permission claims.

## Backend architecture for review
- Write a concrete Supabase schema covering customers, owner/admin identities, granular permissions, immutable order pricing snapshots, events, invitations, guests, private payments, custom designs, validity extensions, QR check-in, and audit logs.
- Include actual SQL table definitions and field types, primary keys, foreign keys, constraints, indexes, and entity relationships.
- Include concrete RLS policy examples for sensitive customer, order, payment, event, guest, staff, and audit tables, plus backend-enforced authorization, private receipt storage, and secure random public tokens.
- Document editing locks, expiration, approval-only publishing, owner-only administrator management, a granular administrator permission model, and a secure first-owner bootstrap process that never exposes privileged credentials to the browser.
- Do not create migrations, enable authentication, or implement database security before this proposal is reviewed.

## Verification
- Add focused tests for exact package pricing, included invitation limits, package entitlements, expiration at the exact event start timestamp plus 72 hours, extension at the original expiration timestamp plus 168 hours regardless of purchase time, and editing lock at the exact event start timestamp minus one hour.
- Exercise public navigation, template previews, and all three login routes in the browser; verify correct Arabic RTL and responsive layouts on mobile and desktop.
- Leave later commercial phases explicitly tracked in the project roadmap.
