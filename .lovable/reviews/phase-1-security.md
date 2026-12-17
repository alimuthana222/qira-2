# QIRA Phase 1 — Foundation and security review

## What Phase 1 contains
Arabic RTL homepage, gallery with six original vector designs and portrait invitation-paper previews, individual template pages, exact pricing and comparison, and separate inactive customer/owner/admin entrances. No database, live payment processing, customer sessions, or commercial dashboard has been enabled.

## Proposed architecture
The complete typed table proposal is in `docs/proposed-schema.sql`. It is a review document, not an applied migration.

```text
auth.users ── profiles ── customer_private_details
     │
     ├── user_roles ── admin_accounts ── admin_permissions ── permissions
     ├── activity_logs
     └── orders ── packages ── package_features
            ├── templates ── template_categories
            ├── payments ── payment_settings
            ├── order_addons ── custom_design_requests
            └── events (one per order)
                   ├── invitations (one per event)
                   ├── event_media
                   ├── guest_groups
                   └── guests ── guest_links / guest_qr_codes
                            └── rsvp_responses / checkins
```

All primary keys are UUIDs, credential ownership references `auth.users`, money uses integer IQD, and timestamps use `timestamptz`. Composite foreign keys prevent linking an event to another customer's order, a guest to another event's group, or a payment to another order's add-on. Unique constraints enforce one event per order, one invitation per event, one QR/link per guest, one check-in per guest, and one validity extension per order.

## Exact business rules and immutable purchases
- Initial prices: Starter 15,000 IQD / shared link only; Premium 25,000 IQD / 300 guest invitations; Royal 40,000 IQD / 500 guest invitations.
- Additional invitation block: 100 invitations for 5,000 IQD, repeatable for Premium/Royal only.
- Custom design: separate optional 15,000 IQD service for any package.
- One extension: 5,000 IQD. Original expiry = event start + 72 elapsed hours. Extended expiry = original expiry + 168 elapsed hours, never purchase time + seven days.
- Editing deadline = exact event start − one hour. A persisted closed marker and triggers prevent changing the event date to reopen editing after its old deadline.
- All time calculations use UTC instants stored as `timestamptz`, displayed in Asia/Baghdad. PostgreSQL uses `interval '72 hours'` and `interval '168 hours'`, not calendar-day intervals.
- Order creation reads active package prices/features server-side and freezes them into order snapshots; add-ons freeze unit prices and units separately. Customers cannot submit their own price, features, paid status, capacity, or timestamps. Subsequent package edits never change old orders.
- A customer may edit event details and guests only before the deadline. RSVP is a separate guest response flow, not a customer detail edit. QR check-in stays available during the event regardless of editing lock.
- Server-side reads reject expired invitations immediately; a scheduled job is cleanup/status bookkeeping, not the security mechanism.

## Authentication and first-owner bootstrap
1. In Phase 2, enable Lovable Cloud and reviewed email authentication; never write credentials to a custom users table.
2. A verified customer signup creates only customer profile rows. No role or permission comes from signup metadata.
3. Customer profiles are the proposed default; confirm display-name/phone storage before implementing signup. Phone/preferences live in a private table, not a broadly readable profile.
4. Create or verify the actual owner's email account, confirm the intended identity out-of-band, then use a one-time privileged, platform-managed database transaction to insert that exact `auth.users.id` into `user_roles` as owner and `admin_accounts` as active. The unique owner index makes retries safe and prevents a second first owner.
5. Do not expose a bootstrap endpoint, role selector, first-signup-wins rule, privileged browser key, or shared owner password. No service-role key or database password is required from the owner on Lovable Cloud.
6. Future admins are invited by an owner-only server operation. The handler checks the real session and owner role; database routines repeat the check. Admin suspension is checked on every privileged operation, so cached UI cannot keep revoked access.
7. `/auth`, `/control/owner/login`, and `/control/admin/login` remain separate entrances. Customer login rejects staff dashboard navigation; staff entrances verify their assigned role. Route guards improve UX only; backend enforcement is mandatory.
8. Password recovery must include a public recovery page and verified recovery session. Email-confirmation success is not treated as a logged-in session.

## Granular authorization and RLS
Every application table has RLS. Client grants default to deny; mutation tables have no direct INSERT/UPDATE/DELETE grants. Customers can read their own orders/events/guests, while staff can access only individually permitted features. User roles and permission assignments have no client write policy; only owner-only audited routines can change them. Audit logs are immutable and owner-readable.

Separate permissions include orders.view, payments.receipts.view, payments.approve, payments.reject, customers.view, events.manage, guests.manage, checkins.create, templates.manage, custom_designs.manage, and support.handle. Receipt viewing is not implied by order viewing; approval is not implied by receipt viewing. Each handler/RPC checks its exact permission. Customer phone disclosure to staff requires a separate audited operation. Royal groups/analytics/exports still require purchased entitlements even for staff actions on customer events.

Security-definer helper functions use a fixed empty search path, schema-qualified names, restricted ownership, and explicitly limited execution grants. Full mutation functions and integration tests must be reviewed in Phase 2 before deployment; policy examples here do not pretend to be complete production security.

## Manual transfers and private storage
No payment gateway. Owner-managed SuperQi and Zain Cash receiving numbers are snapshotted on each payment. Receipt submission moves to pending review; only an authorized approve/reject routine can transition it. Approval locks the payment/order, verifies amount and status, updates order/add-on activation, and inserts an audit log in one transaction. Repeated approvals are idempotent; invalid state transitions fail.

Use the native Storage API to create private receipt and event-media buckets in Phase 2. Receipts use unguessable object names; a storage SELECT policy verifies both the referenced payment and payments.receipts.view or owner role. Customers may upload their own pending receipt via a validated short-lived upload authorization and read their own submission only. No public bucket, public URL, guest access, or anonymous listing is allowed. Viewing uses short-lived signed URLs after fresh permission checks. Validate MIME, file signatures, size, and ownership; reject executable content. Bucket creation is never done with SQL.

## Public invitations and QR
Generate independent 32-byte cryptographically random URL and QR tokens server-side. Store SHA-256 hashes, not raw bearer tokens; raw tokens are shown only through controlled issuance/sharing. No sequential IDs in public URLs. Public handlers hash/verify the supplied token, active paid event, expiry, package, and revocation; return only that invitation/guest's safe fields, not other guests or private phones.

RSVP validates companion counts and upserts one response. Final approved policy: a guest must have a confirmed RSVP to be eligible for check-in; guests who declined or did not respond must be refused check-in even with a valid QR code; the allowed companion count must never exceed the lower of the confirmed companion count and the configured companion allowance; QR check-in is single-use per guest; and repeated scans must clearly indicate that the guest has already checked in. QR check-in additionally requires authenticated authorized staff, locks the guest, uses the unique check-in key, and records auth.uid() plus server time. No unrestricted anonymous table policies or unauthenticated privileged mutation endpoints.

## Remaining approval gates
Phase 2 remains blocked on review of this proposal and confirmation of the real owner's identity/profile fields. The next phase must complete RPCs, triggers, storage policies, table/column grants, audit redaction, and adversarial integration tests for cross-customer access, revoked admins, payment transitions, capacity, lock boundaries, expiry, and duplicate scans.

## Full SQL table and policy proposal

```sql
-- QIRA Phase 1 architecture proposal ONLY. Not a migration; never applied in Phase 1.
-- PostgreSQL / Lovable Cloud. Review grants, full mutation RPCs and integration tests before deployment.
-- pgcrypto is enabled using the managed extension mechanism in Phase 2.

create type public.staff_role as enum ('owner', 'admin');
create type public.staff_status as enum ('active', 'suspended');
create type public.payment_state as enum ('pending_payment', 'pending_review', 'approved', 'rejected', 'cancelled');
create type public.order_state as enum ('draft', 'pending_payment', 'pending_review', 'paid', 'cancelled');
create type public.addon_kind as enum ('extra_invitations', 'validity_extension', 'custom_design');
create type public.rsvp_state as enum ('confirmed', 'declined');

-- Identity: auth.users is the single credential store, never a duplicate users/password table.
-- Profiles proposed pending confirmation; phones and preferences are always owner-private.
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(display_name) between 1 and 120),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.customer_private_details (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  phone text, preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete restrict,
  role public.staff_role not null, created_at timestamptz not null default now()
);
create unique index one_platform_owner on public.user_roles(role) where role = 'owner';
create table public.admin_accounts (
  user_id uuid primary key references public.user_roles(user_id) on delete cascade,
  status public.staff_status not null default 'active',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.permissions (
  code text primary key, description text not null
);
-- Owner seeds these reviewed codes; admins never write this catalog or their own assignments:
-- orders.view, payments.receipts.view, payments.approve, payments.reject,
-- customers.view, events.manage, guests.manage, checkins.create, templates.manage,
-- custom_designs.manage, support.handle. Royal analytics/exports remain package-bound too.
create table public.admin_permissions (
  admin_user_id uuid not null references public.admin_accounts(user_id) on delete cascade,
  permission_code text not null references public.permissions(code),
  granted_by uuid not null references auth.users(id), granted_at timestamptz not null default now(),
  primary key (admin_user_id, permission_code)
);
create table public.activity_logs (
  id uuid primary key default gen_random_uuid(), actor_user_id uuid references auth.users(id),
  action text not null, entity_type text not null, entity_id uuid,
  metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index logs_actor_time on public.activity_logs(actor_user_id, created_at desc);
create index logs_entity_time on public.activity_logs(entity_type, entity_id, created_at desc);

create table public.packages (
  id uuid primary key default gen_random_uuid(), code text not null unique check (code in ('starter','premium','royal')),
  name_ar text not null, price_iqd bigint not null check (price_iqd > 0),
  included_invitations integer not null check (included_invitations >= 0),
  event_limit smallint not null default 1 check (event_limit = 1), is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.package_features (
  package_id uuid not null references public.packages(id) on delete cascade,
  feature_code text not null, enabled boolean not null default true,
  primary key (package_id, feature_code)
);
create table public.template_categories (
  id uuid primary key default gen_random_uuid(), slug text not null unique, name_ar text not null,
  sort_order integer not null default 0, is_active boolean not null default true
);
create table public.templates (
  id uuid primary key default gen_random_uuid(), category_id uuid not null references public.template_categories(id),
  slug text not null unique, name_ar text not null, description_ar text not null,
  artwork_key text not null, config jsonb not null default '{}'::jsonb,
  is_active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index templates_category on public.templates(category_id, is_active);
-- No package-to-template restriction: all active templates are available in all packages.
create table public.payment_settings (
  method text primary key check (method in ('superqi','zain_cash')),
  receiving_number text not null, instructions_ar text not null, is_active boolean not null default true,
  updated_by uuid not null references auth.users(id), updated_at timestamptz not null default now()
);
create table public.platform_settings (
  key text primary key, value jsonb not null, updated_by uuid not null references auth.users(id),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(), customer_id uuid not null references auth.users(id),
  package_id uuid not null references public.packages(id), template_id uuid not null references public.templates(id),
  status public.order_state not null default 'draft',
  package_code_snapshot text not null, package_name_snapshot text not null,
  price_iqd_snapshot bigint not null check (price_iqd_snapshot > 0),
  included_invitations_snapshot integer not null check (included_invitations_snapshot >= 0),
  features_snapshot jsonb not null check (jsonb_typeof(features_snapshot) = 'object'),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, customer_id)
);
create index orders_customer_time on public.orders(customer_id, created_at desc);
create index orders_status_time on public.orders(status, created_at desc);
create table public.events (
  id uuid primary key default gen_random_uuid(), order_id uuid not null unique,
  customer_id uuid not null, starts_at timestamptz not null, timezone text not null default 'Asia/Baghdad',
  couple_names jsonb not null, venue_name text not null, venue_address text,
  latitude numeric(9,6) check (latitude between -90 and 90), longitude numeric(9,6) check (longitude between -180 and 180),
  editing_locks_at timestamptz not null, original_expires_at timestamptz not null,
  expires_at timestamptz not null, editing_closed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (order_id, customer_id) references public.orders(id, customer_id),
  check (editing_locks_at = starts_at - interval '1 hour'),
  check (original_expires_at = starts_at + interval '72 hours'),
  check (expires_at in (original_expires_at, original_expires_at + interval '168 hours'))
);
create index events_customer on public.events(customer_id);
create index events_expiration on public.events(expires_at);
create index events_editing_deadline on public.events(editing_locks_at);
create table public.order_addons (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id),
  kind public.addon_kind not null, quantity integer not null default 1 check (quantity > 0),
  unit_price_iqd_snapshot bigint not null check (unit_price_iqd_snapshot > 0),
  units_snapshot integer not null check (units_snapshot > 0), approved_at timestamptz,
  created_at timestamptz not null default now(), unique(id, order_id),
  check (kind <> 'validity_extension' or quantity = 1)
);
create unique index one_extension_per_order on public.order_addons(order_id) where kind = 'validity_extension';
create index addons_order on public.order_addons(order_id);
-- A rejected extension may be resubmitted on the same add-on record, never a second extension.
create table public.payments (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id),
  addon_id uuid, method text not null references public.payment_settings(method),
  amount_iqd bigint not null check (amount_iqd > 0), receiving_number_snapshot text not null,
  status public.payment_state not null default 'pending_payment', receipt_object_path text unique,
  submitted_at timestamptz, reviewed_by uuid references auth.users(id), reviewed_at timestamptz, rejection_reason text,
  created_at timestamptz not null default now(),
  foreign key (addon_id, order_id) references public.order_addons(id, order_id),
  check (status <> 'pending_review' or receipt_object_path is not null),
  check (status not in ('approved','rejected') or (reviewed_by is not null and reviewed_at is not null)),
  check (status <> 'rejected' or length(rejection_reason) > 0)
);
create index payments_review_queue on public.payments(status, submitted_at);
create index payments_order on public.payments(order_id);
create unique index one_approved_base_payment on public.payments(order_id) where addon_id is null and status='approved';
create unique index one_approved_addon_payment on public.payments(addon_id) where addon_id is not null and status='approved';

create table public.invitations (
  id uuid primary key default gen_random_uuid(), event_id uuid not null unique references public.events(id),
  template_id uuid not null references public.templates(id), content jsonb not null default '{}'::jsonb,
  public_token_hash bytea not null unique, published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.guest_groups (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id),
  name text not null, created_at timestamptz not null default now(), unique (id,event_id)
);
create table public.guests (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id),
  group_id uuid, display_name text not null, phone text, companions_allowed integer not null default 0 check (companions_allowed >= 0),
  sent_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (group_id,event_id) references public.guest_groups(id,event_id), unique(id,event_id)
);
create index guests_event on public.guests(event_id);
create index guests_group on public.guests(group_id);
create table public.guest_links (
  guest_id uuid primary key references public.guests(id) on delete cascade,
  token_hash bytea not null unique, revoked_at timestamptz, created_at timestamptz not null default now()
);
create table public.guest_qr_codes (
  guest_id uuid primary key references public.guests(id) on delete cascade,
  token_hash bytea not null unique, revoked_at timestamptz, created_at timestamptz not null default now()
);
create table public.rsvp_responses (
  guest_id uuid primary key references public.guests(id) on delete cascade,
  response public.rsvp_state not null, companions_count integer not null default 0 check (companions_count >= 0),
  responded_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.checkins (
  guest_id uuid primary key references public.guests(id) on delete restrict,
  checked_in_at timestamptz not null default now(), checked_in_by uuid not null references auth.users(id),
  companions_checked_in integer not null default 0 check (companions_checked_in >= 0)
);
create index checkins_staff_time on public.checkins(checked_in_by, checked_in_at desc);
create table public.event_media (
  id uuid primary key default gen_random_uuid(), event_id uuid not null references public.events(id),
  object_path text not null unique, media_type text not null check (media_type='image'),
  sort_order integer not null default 0, created_at timestamptz not null default now()
);
create index event_media_event on public.event_media(event_id,sort_order);
create table public.custom_design_requests (
  id uuid primary key default gen_random_uuid(), addon_id uuid not null unique references public.order_addons(id),
  brief text not null, status text not null check(status in ('requested','in_progress','ready','delivered','cancelled')),
  assigned_to uuid references public.admin_accounts(user_id), delivered_template_id uuid references public.templates(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- Granular authorization. SECURITY DEFINER functions must be owned by a restricted trusted
-- migration role; fixed search_path, schema-qualified names, and no dynamic SQL.
create function public.has_permission(required_code text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles r join public.admin_accounts a on a.user_id=r.user_id
    where r.user_id=auth.uid() and a.status='active' and (
      r.role='owner' or (r.role='admin' and exists (
        select 1 from public.admin_permissions p where p.admin_user_id=r.user_id and p.permission_code=required_code
      ))
    )
  );
$$;
create function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles r join public.admin_accounts a on a.user_id=r.user_id
    where r.user_id=auth.uid() and r.role='owner' and a.status='active');
$$;
create function public.owns_event(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.events e where e.id=target and e.customer_id=auth.uid());
$$;
revoke all on function public.has_permission(text), public.is_owner(), public.owns_event(uuid) from public;
grant execute on function public.has_permission(text), public.is_owner(), public.owns_event(uuid) to authenticated;

-- Every application table has RLS. No policy means deny, not public access.
do $$ declare t text; begin
  foreach t in array array['profiles','customer_private_details','user_roles','admin_accounts','permissions','admin_permissions','activity_logs','packages','package_features','template_categories','templates','payment_settings','platform_settings','orders','events','order_addons','payments','invitations','guest_groups','guests','guest_links','guest_qr_codes','rsvp_responses','checkins','event_media','custom_design_requests'] loop
    execute format('alter table public.%I enable row level security',t);
  end loop;
end $$;

-- Representative policy examples. Phase 2 must complete the full grants/policy test matrix.
create policy profiles_read on public.profiles for select to authenticated
  using(user_id=auth.uid() or public.has_permission('customers.view'));
create policy profiles_update on public.profiles for update to authenticated
  using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy private_details_self on public.customer_private_details for select to authenticated using(user_id=auth.uid());
create policy private_details_update on public.customer_private_details for update to authenticated
  using(user_id=auth.uid()) with check(user_id=auth.uid());
-- Phone access for staff requires a separate audited RPC, never a blanket profiles read grant.
create policy roles_read on public.user_roles for select to authenticated using(user_id=auth.uid() or public.is_owner());
create policy admins_read on public.admin_accounts for select to authenticated using(user_id=auth.uid() or public.is_owner());
create policy permissions_read on public.permissions for select to authenticated using(true);
create policy permission_assignments_read on public.admin_permissions for select to authenticated using(admin_user_id=auth.uid() or public.is_owner());
-- No INSERT/UPDATE/DELETE policies or table grants for roles/assignments: owner-only audited RPCs.
create policy audit_owner_read on public.activity_logs for select to authenticated using(public.is_owner());
create policy packages_public on public.packages for select to anon,authenticated using(is_active);
create policy features_public on public.package_features for select to anon,authenticated
  using(exists(select 1 from public.packages p where p.id=package_id and p.is_active));
create policy categories_public on public.template_categories for select to anon,authenticated using(is_active);
create policy templates_public on public.templates for select to anon,authenticated using(is_active);
create policy settings_owner_read on public.platform_settings for select to authenticated using(public.is_owner());
create policy payment_settings_owner_read on public.payment_settings for select to authenticated using(public.is_owner());
-- Receiving number/instructions delivered to a signed-in purchaser through order creation RPC.
create policy orders_read on public.orders for select to authenticated
  using(customer_id=auth.uid() or public.has_permission('orders.view'));
create policy payments_read on public.payments for select to authenticated
  using(public.has_permission('payments.receipts.view') or exists(select 1 from public.orders o where o.id=order_id and o.customer_id=auth.uid()));
create policy addons_read on public.order_addons for select to authenticated
  using(exists(select 1 from public.orders o where o.id=order_id and (o.customer_id=auth.uid() or public.has_permission('orders.view'))));
create policy events_read on public.events for select to authenticated
  using(customer_id=auth.uid() or public.has_permission('events.manage'));
create policy guests_read on public.guests for select to authenticated
  using(public.owns_event(event_id) or public.has_permission('guests.manage'));
create policy groups_read on public.guest_groups for select to authenticated
  using(public.owns_event(event_id) or public.has_permission('guests.manage'));
create policy invitations_read on public.invitations for select to authenticated
  using(public.owns_event(event_id) or public.has_permission('events.manage'));
create policy media_read on public.event_media for select to authenticated
  using(public.owns_event(event_id) or public.has_permission('events.manage'));
-- No anon access to events, guests, tokens, receipts or RSVP tables. Public invitation endpoints
-- verify a token and return a minimal DTO; they never expose table rows or other guests.
-- Token tables have no direct SELECT grants to clients, even the customer's browser.
-- All order, payment, event, guest, publication, RSVP, QR, media and extension mutations are RPC-only.
-- Default table grants are explicitly revoked, then only reviewed SELECT and profile-column
-- UPDATE grants are issued. RLS is not enough by itself for business invariants.

-- Event-write enforcement example: attach this BEFORE trigger when Phase 2 implements events.
create function public.enforce_event_timeline() returns trigger
language plpgsql set search_path = '' as $$
begin
  if TG_OP='UPDATE' then
    if old.editing_closed_at is not null or clock_timestamp() >= old.editing_locks_at then
      -- Allow only extension expiry and lock bookkeeping, never starts_at/details/deadlines changes.
      if new.starts_at is distinct from old.starts_at
         or new.couple_names is distinct from old.couple_names
         or new.venue_name is distinct from old.venue_name
         or new.venue_address is distinct from old.venue_address
         or new.latitude is distinct from old.latitude or new.longitude is distinct from old.longitude
         or new.timezone is distinct from old.timezone then
        raise exception 'Editing is permanently closed';
      end if;
      new.editing_closed_at := coalesce(old.editing_closed_at, old.editing_locks_at);
    end if;
    if new.order_id <> old.order_id or new.customer_id <> old.customer_id then
      raise exception 'Event ownership is immutable';
    end if;
  end if;
  new.editing_locks_at := new.starts_at - interval '1 hour';
  new.original_expires_at := new.starts_at + interval '72 hours';
  new.expires_at := new.original_expires_at + case when exists (
    select 1 from public.order_addons a where a.order_id=new.order_id
      and a.kind='validity_extension' and a.approved_at is not null
  ) then interval '168 hours' else interval '0 hours' end;
  if clock_timestamp() >= new.editing_locks_at then
    new.editing_closed_at := coalesce(new.editing_closed_at,new.editing_locks_at);
  end if;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
-- CREATE TRIGGER statements intentionally deferred until full mutation RPC review.

```
