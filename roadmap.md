# QIRA delivery roadmap

## Phase 1 — Foundation (current)
- [x] QIRA design system and shared RTL public shell
- [x] Homepage, template gallery, original premium artwork, and portrait invitation-paper template previews
- [x] Exact package prices, invitation limits, one-event validity, event-start-plus-72-hours expiration, original-expiration-plus-168-hours extension, and event-start-minus-one-hour editing lock
- [x] Separate customer, owner, and administrator login interfaces (UI only), with staff entrances absent from public navigation
- [x] Detailed SQL schema, relationships, indexes, RLS examples, granular permissions, and secure first-owner bootstrap proposal
- [x] Pricing, entitlement, expiration, editing-lock, RTL, responsive, route, build, and browser verification

## Security proposal revision — required before Phase 2
- [ ] Revise all ten security items with SQL constraints, RPC contracts, RLS/grants, and adversarial integration test specifications
- [x] Finalize the RSVP and QR check-in policy: confirmed RSVP required; declined or unanswered guests are refused even with a valid QR; companions are capped at the lower of the confirmed count and configured allowance; QR check-in is single-use per guest and repeated scans report already checked in
- [ ] Present the revised proposal for explicit approval; do not enable services or execute SQL

## Phase 2 — Secure identity and catalog backend (BLOCKED pending explicit revised-proposal approval)
- [ ] Enable and configure Lovable Cloud / Supabase
- [ ] Apply reviewed schema, grants, RLS, roles, and private receipt storage
- [ ] Implement customer registration/login and separate staff authentication
- [ ] Implement secure owner bootstrap and owner-only administrator/permission management
- [ ] Move templates, categories, packages, and payment settings to managed backend data

## Phase 3 — Orders and manual payments
- [ ] Customer dashboard and package/template order creation
- [ ] Immutable package/feature/pricing snapshots and add-ons
- [ ] SuperQi and Zain Cash instructions, private receipt upload, and review workflow
- [ ] Approval-gated activation, rejection, cancellation, and audit logging

## Phase 4 — Events, invitations, and guests
- [ ] Event creation/editing and secure server-side editing deadlines
- [ ] Package-aware publishing and sharing
- [ ] Premium/Royal guest groups, unique links, RSVP, companions, and QR codes
- [ ] Gallery, maps, additional invitation blocks, and one seven-day extension

## Phase 5 — Operations and live invitations
- [ ] Owner/admin dashboards with backend-enforced granular permissions
- [ ] Payment, customer, event, template, support, and custom-design management
- [ ] Public invitations, secure QR check-in, duplicate detection, and staff attribution
- [ ] Royal analytics and Excel/PDF exports
- [ ] Expiration automation, production hardening, and end-to-end acceptance tests
