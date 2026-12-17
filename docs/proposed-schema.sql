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
  payment_id uuid,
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
  unique (id, customer_id), unique (id, template_id),
  check ((package_code_snapshot='starter' and included_invitations_snapshot=0)
      or (package_code_snapshot='premium' and included_invitations_snapshot=300)
      or (package_code_snapshot='royal' and included_invitations_snapshot=500))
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
  unique (id, order_id),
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
  created_at timestamptz not null default now(), unique(id, order_id), unique(id, kind),
  check (kind <> 'validity_extension' or quantity = 1),
  check (kind <> 'extra_invitations' or units_snapshot = 100),
  check (kind <> 'validity_extension' or units_snapshot = 168)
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
  id uuid primary key default gen_random_uuid(), event_id uuid not null unique,
  order_id uuid not null,
  template_id uuid not null references public.templates(id), content jsonb not null default '{}'::jsonb,
  public_token_hash bytea not null unique check (octet_length(public_token_hash)=32),
  revoked_at timestamptz, token_generation integer not null default 1 check (token_generation > 0),
  published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (event_id,order_id) references public.events(id,order_id),
  foreign key (order_id,template_id) references public.orders(id,template_id) deferrable initially deferred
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
  token_hash bytea not null unique check (octet_length(token_hash)=32), revoked_at timestamptz, created_at timestamptz not null default now()
);
create table public.guest_qr_codes (
  guest_id uuid primary key references public.guests(id) on delete cascade,
  token_hash bytea not null unique check (octet_length(token_hash)=32), revoked_at timestamptz,
  generation integer not null default 1 check (generation>0), reissued_at timestamptz, created_at timestamptz not null default now()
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
  id uuid primary key default gen_random_uuid(), addon_id uuid not null unique,
  addon_kind public.addon_kind not null default 'custom_design' check (addon_kind='custom_design'),
  brief text not null, status text not null check(status in ('requested','in_progress','ready','delivered','cancelled')),
  assigned_to uuid references public.admin_accounts(user_id), delivered_template_id uuid references public.templates(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (addon_id,addon_kind) references public.order_addons(id,kind)
);
alter table public.activity_logs add foreign key (payment_id) references public.payments(id) on delete restrict;
create unique index one_approval_audit_per_payment on public.activity_logs(payment_id)
  where action='payment.approved';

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
-- Revision below specifies trigger coverage and grants for review only; nothing is applied.

-- REVISION 2: reviewed design examples, NOT deployed routines or a runnable migration bundle.
-- All customer-editable child mutations acquire the same parent event lock.
create function public.assert_event_editable(target_event uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare e public.events%rowtype;
begin
  select * into e from public.events where id=target_event for update;
  if not found then raise exception 'Event not found'; end if;
  if e.editing_closed_at is not null or clock_timestamp() >= e.editing_locks_at then
    raise exception 'Editing is permanently closed';
  end if;
end;
$$;
-- Internal-only: the external mutation RPC separately checks owner/customer/permission.
revoke all on function public.assert_event_editable(uuid) from public, anon, authenticated;

create function public.guard_event_child_edit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if TG_OP='UPDATE' and new.event_id <> old.event_id then
    raise exception 'Moving data between events is forbidden';
  end if;
  if TG_OP='DELETE' then
    perform public.assert_event_editable(old.event_id);
    return old;
  end if;
  perform public.assert_event_editable(new.event_id);
  return new;
end;
$$;
revoke all on function public.guard_event_child_edit() from public, anon, authenticated;
create trigger groups_edit_lock before insert or update or delete on public.guest_groups
  for each row execute function public.guard_event_child_edit();
create trigger media_edit_lock before insert or update or delete on public.event_media
  for each row execute function public.guard_event_child_edit();
create trigger guests_insert_delete_lock before insert or delete on public.guests
  for each row execute function public.guard_event_child_edit();
create trigger guests_details_lock before update of event_id,group_id,display_name,phone,companions_allowed on public.guests
  for each row execute function public.guard_event_child_edit();
create trigger invitation_insert_delete_lock before insert or delete on public.invitations
  for each row execute function public.guard_event_child_edit();
create trigger invitation_content_lock before update of event_id,order_id,template_id,content on public.invitations
  for each row execute function public.guard_event_child_edit();
-- Lifecycle-only operations (token revocation/rotation and payment activation) are separate
-- internal RPCs, never generic UPDATE interfaces; they cannot change content/ownership.
-- An events DELETE guard must call assert_event_editable(OLD.id), independent of UPDATE checks.
-- Attach enforce_event_timeline before INSERT/UPDATE, plus the DELETE guard in final migrations.

create function public.guard_guest_capacity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o public.orders%rowtype; target_event uuid; used_slots bigint; capacity bigint;
begin
  target_event := new.event_id;
  -- Parent row serializes inserts, imports, deletes, issuance and add-on approvals.
  perform 1 from public.events where id=target_event for update;
  select orders.* into o from public.orders orders join public.events e on e.order_id=orders.id
    where e.id=target_event;
  if not found or o.package_code_snapshot not in ('premium','royal') then
    raise exception 'Individual guests are not available in Starter';
  end if;
  select o.included_invitations_snapshot + coalesce(sum(a.quantity::bigint * 100),0)
    into capacity from public.order_addons a where a.order_id=o.id
      and a.kind='extra_invitations' and a.approved_at is not null;
  select count(*) into used_slots from public.guests where event_id=target_event;
  if used_slots >= capacity then raise exception 'Invitation capacity exceeded'; end if;
  return new;
end;
$$;
revoke all on function public.guard_guest_capacity() from public, anon, authenticated;
create trigger guests_capacity before insert on public.guests
  for each row execute function public.guard_guest_capacity();
-- Final RPC lock order: staff account (when applicable), order, event, add-on/payment, guest.
-- RPC locks order+event BEFORE any child write; triggers are defense-in-depth, not a way
-- to authorize direct DML. READ COMMITTED recomputes count after lock acquisition;
-- REPEATABLE READ/SERIALIZABLE callers retry serialization failures, never stale counts.
-- Bulk import is one transaction: validate all rows then ensure count+batch <= capacity.
-- guest_links and guest_qr_codes issuance RPCs also verify paid status, package, capacity,
-- ownership, and expiry. Extra add-ons on Starter are rejected before payment submission.

create function public.deny_audit_mutation() returns trigger
language plpgsql set search_path = '' as $$
begin raise exception 'Audit records are append-only'; end;
$$;
create trigger audit_no_update_delete before update or delete on public.activity_logs
  for each row execute function public.deny_audit_mutation();
create trigger audit_no_truncate before truncate on public.activity_logs
  for each statement execute function public.deny_audit_mutation();
revoke all on function public.deny_audit_mutation() from public, anon, authenticated;
revoke insert, update, delete, truncate on public.activity_logs from public, anon, authenticated;
-- Only the NOLOGIN trusted RPC owner receives INSERT; no callable arbitrary append-log RPC.
-- Sensitive RPCs derive actor=auth.uid(), timestamp=clock_timestamp(), action/entity from
-- trusted code, redact metadata, and append within their own transaction.

-- Direct client mutation grants are explicitly absent for every protected domain.
revoke insert, update, delete, truncate on
  public.user_roles, public.admin_accounts, public.admin_permissions, public.permissions,
  public.orders, public.order_addons, public.payments, public.events, public.invitations,
  public.guests, public.guest_groups, public.guest_links, public.guest_qr_codes,
  public.rsvp_responses, public.checkins, public.event_media, public.custom_design_requests,
  public.packages, public.package_features, public.templates, public.template_categories,
  public.payment_settings, public.platform_settings
from public, anon, authenticated;
revoke select on public.guest_links, public.guest_qr_codes from public, anon, authenticated;
-- PostgreSQL defaults EXECUTE on newly created functions to PUBLIC. Final migration must
-- revoke EXECUTE on every internal function immediately, set restrictive default privileges
-- for its creator role, and grant only reviewed external RPC signatures to authenticated.
-- Public invitation/RSVP handlers use server-only minimal token functions, not broad anon DML.

-- Atomic approval RPC contract (single PostgreSQL invocation / transaction):
-- approve_payment(payment_uuid) accepts NO price, actor, paid flag or expiry from the caller.
-- 1. Validate auth.uid(); lock active staff row FOR SHARE and verify payments.approve from
--    live user_roles/admin_permissions. Owner suspension/revocation takes conflicting locks.
-- 2. Read payment.order_id; acquire order FOR UPDATE, event FOR UPDATE (if present), then
--    add-on and payment FOR UPDATE; revalidate associations and live permission.
-- 3. If already approved, return stored outcome without modifying anything or logging again.
--    Otherwise require pending_review, receipt, exact immutable expected amount, and an
--    uncancelled order; extra capacity/extension approval additionally requires base order paid.
-- 4. For base: set order paid. For add-on: set approved_at once. For extension: refresh
--    expires_at = original_expires_at + interval '168 hours', NOT approval time + 168 hours.
--    Activation means eligibility to publish, NOT automatic unrequested publication.
-- 5. Set payment approved/reviewer/time, append one payment.approved audit with payment_id,
--    and return outcome. Any exception rolls back ALL rows; no HTTP call between mutations.
-- 6. Reject/retry uses the same locks; competing approve/reject cannot both succeed.
-- No transaction control or external storage work occurs inside this RPC. Upload the receipt
-- before approval; an unavailable receipt check aborts before mutation. UI notification is
-- post-commit, and failure to deliver it never reverses approved payment.

-- Companion cross-table limits cannot be CHECK constraints with subqueries.
-- Nonnegative column CHECKs + trusted RPC validation + BEFORE triggers enforce them.
-- RSVP: lock order -> event -> guest -> RSVP; require count <= guests.companions_allowed,
-- declined count=0; after check-in, reject RSVP changes that contradict recorded attendance.
-- Check-in (FINAL approved policy): same locks; require a confirmed RSVP. Declined or
-- unanswered guests are refused even with a valid QR. Cap companions at
-- min(confirmed companion count, configured allowance). Staff/time are server-derived.
-- Unique guest_id ensures QR check-in is single-use per guest; repeated scans must
-- clearly indicate that the guest has already checked in.
-- Lowering companions_allowed before the editing deadline is rejected if below the existing
-- confirmed count or recorded companion attendance. No silent clamping of stored responses.
-- This RSVP/QR admission policy is approved and final, not pending owner confirmation.

-- QR rotation RPC: lock order -> event -> guest -> QR; verify live staff permission or customer
-- ownership as specified by the approved access matrix; require Premium/Royal and unexpired,
-- paid event. Revoke old token, replace ONLY QR hash with a fresh independent 32-byte token,
-- increment generation, clear revoked_at, set reissued_at, audit in one transaction.
-- Never update guest_links, rsvp_responses, or checkins. Expected generation prevents two
-- concurrent rotations silently issuing tokens that immediately invalidate one another.
-- Public invitation rotation similarly replaces hash and increments token_generation;
-- old public hash must never be reused or reactivated. Revoke-only sets revoked_at.
