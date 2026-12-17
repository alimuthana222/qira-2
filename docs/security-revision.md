# QIRA security revision — approval required

Status: proposal only. Phase 2 is blocked. No migrations, authentication, payment processing, storage buckets, RPC deployment, or live integration tests have been started.

The table definitions and SQL examples are in `docs/proposed-schema.sql`. This revision is the controlling security design for the ten items below. PostgreSQL examples are design artifacts, not an executed or fully deployable migration bundle.

## Shared authorization and concurrency contract
Every protected operation verifies the actual session in the server handler and rechecks authorization inside its database RPC. Never trust client-supplied roles, actor IDs, prices, entitlements, permission claims, or JWT metadata. Use a restricted NOLOGIN owner for SECURITY DEFINER routines, fixed search paths, explicit EXECUTE grants, and no publicly callable internal helpers. Direct client domain writes are revoked; select access still uses RLS.

For staff mutations, acquire the caller's active `admin_accounts` row FOR SHARE, then verify its live role and exact permission. Owner suspension or permission reassignment locks that same account FOR UPDATE. All operations use the lock order **staff account → order → event → add-on/payment → guest → dependent rows**. This prevents deadlocks and gives a clear revocation boundary. A transaction already authorized may complete before suspension commits; after suspension commits, all new privileged operations fail even with an old JWT. Do not claim suspension retroactively cancels committed work. Cache neither grants nor signed-in administrative data across users; responses are private/no-store.

Use READ COMMITTED with count reads performed after obtaining the parent lock. At stronger isolation, retry serialization failures with bounded retries; never authorize from a stale snapshot. Bulk imports are atomic. Separate operational actions from customer detail edits so QR check-in and valid extensions remain possible after editing closes.

## 1. Public invitation revocation
**Database:** `invitations.revoked_at timestamptz`, positive `token_generation`, a unique 32-byte `public_token_hash`. Public token bytes never live in audit logs or table reads exposed to clients.

**RPC/server:** `revoke_public_invitation(event_id)` verifies ownership or events.manage and sets server time. `rotate_public_invitation(event_id, expected_generation)` locks order/event/invitation, generates a fresh independent 32-byte secret, replaces its hash, increments generation, and audits atomically. Never clear revocation on the same old token. These security lifecycle actions may run after the editing lock but cannot modify content or extend validity. Public GET verifies hash, revoked_at IS NULL, paid order, published_at, and exact expiry on every request. Return a minimal invitation DTO and no private fields. No stale CDN cache, token in analytics, or previously issued media URL may bypass revocation: invitation endpoints are no-store; private media is mediated or very short-lived, with the residual signed-URL window explicitly documented.

**RLS/grants:** no anonymous SELECT on invitations/events or direct token updates. Customer SELECT must exclude token hashes through column grants/a safe view; only controlled RPCs handle issuance. The public server handler has a narrowly scoped token-lookup function, not broad table access.

**Planned adversarial tests:** valid token succeeds; revoked token fails immediately on next fetch; old token fails after rotation; a different customer's revoke fails; expired/unpaid/unpublished links fail; two rotations with the same generation yield one success; cached response cannot disclose revoked content.

## 2. Editing lock across all editable data
**Database:** exact lock timestamp and persistent closure marker remain on events. Parent event lock helpers and trigger examples cover INSERT/UPDATE/DELETE of guest groups, guests, invitation content/template, and event media. Event deletion also checks the old deadline. Child event ownership cannot be reassigned. An event UPDATE evaluates the **old** lock before changing starts_at. No normal owner/admin bypass exists.

**RPC/server:** all detail-edit paths, bulk imports, guest deletion, group reassignment, media ordering, invitation customization, and template changes lock the parent and test `clock_timestamp() < editing_locks_at` and closure marker absent. Check again after waits and immediately before writes. Tokens/review/check-in are separate narrow lifecycle RPCs with whitelisted columns. RSVP is the guest's response path, not permission to edit invitation/guest details. Once closed, changing the date cannot reopen edits.

Storage is not transactionally coupled to PostgreSQL: upload authorization expires no later than the deadline; new media is staged, private, and not publicly attached until a finalize RPC checks the deadline. After locking, no storage delete/overwrite policy allows bypassing the media-table guard. Abandoned staging files are cleaned independently; published assets use immutable names, never overwrite in place.

**RLS/grants:** no direct DML or generic RPC UPDATE payload. Storage policies deny replacement/deletion of attached media after the deadline. Authenticated staff still hit the same detail guards. Internal extension updates may modify only approved expiry, not details/lock reopening.

**Planned adversarial tests:** one millisecond before versus exact deadline on every table and verb; import waiting across deadline fails; stale browser and owner attempts fail; start-time change after old deadline fails; upload started before but finalized after fails; storage overwrite/delete after lock fails; check-in still succeeds during event; extension changes expiry without unlocking edits.

## 3. Concurrency-safe invitation capacity
**Database:** order snapshot CHECK binds Starter=0 individual slots, Premium=300, Royal=500. Extra-invitation add-ons have units_snapshot=100 and positive integer quantity. Guest count and approved add-ons determine capacity: **snapshot included invitations + 100 × sum(approved block quantity)**. Unapproved/rejected/cancelled purchases contribute zero. Each guest row reserves one slot, including unsent or declined guests; companions do not consume guest-link slots. Deleting a guest revokes its link/QR and removes the slot only through the guarded RPC. This is a proposed counting policy for review, not a claim about a deployed system.

**RPC/server:** `add_guests` locks order then event, checks editing, package and capacity, validates count+batch, then inserts and issues links. Every insert trigger repeats package/count protection under the same event lock. Token issuance cannot create guest rows or reserve extra slots independently. Approving extra blocks follows the same order/event lock, so capacity changes serialize with allocation. Starter cannot add guests, buy extra-invitation blocks, issue guest links/QR, RSVP, or use attendance features, regardless of forged feature JSON. Paid package snapshots are immutable.

**RLS/grants:** no customer/admin direct guest INSERT or token DML; only package-aware routines. Bulk import and individual additions share exactly the same function path. Reject unsupported add-ons before accepting receipts.

**Planned adversarial tests:** simultaneous final-slot imports at 299/300 and 499/500 admit at most capacity; two batches individually fitting but jointly overflowing cannot both commit; approval adds exactly 100 per block and only once; three blocks add 300; failed/rejected purchase adds zero; Starter forged feature/extra purchase/token issuance fails; Royal grouping does not bypass capacity; aborted import leaves no partial rows/tokens; snapshot remains unchanged after package catalog edits.

## 4. Order/invitation template consistency
**Database:** events have UNIQUE(id,order_id); orders UNIQUE(id,template_id). Invitation references both (event_id,order_id) and (order_id,template_id), with a deferred consistency foreign key. A mismatched template cannot commit.

**Proposed change policy:** customer or appropriately permitted staff may change template before the editing deadline, including after payment/publication. Changes never alter purchased price/entitlements or silently replace content. `change_event_template` locks order/event/invitation, checks active catalog eligibility and compatible content, updates order and invitation together, and records the old/new IDs. Return validation errors rather than discarding incompatible data. No template change after locking. Every package can use every public active template; a private delivered custom template is eligible only for its paid matching order/request. A catalog retirement does not invalidate an already selected template.

**RLS/grants:** no direct template-id updates. Deferred FK is validation, not authorization; handler/RPC and edit guards remain mandatory. Staff templates.manage alone allows catalog management, not changing someone else's event without events.manage.

**Planned adversarial tests:** mismatch insert/update fails at commit; aborted change leaves both IDs unchanged; concurrent changes serialize; foreign private custom design fails; inactive new template fails; existing retired selection remains readable; all three packages may select the same active template; after-deadline change fails even for owner.

## 5. Custom design add-on integrity
**Database:** custom_design_requests carries addon_kind constrained to custom_design and a composite FK (addon_id,addon_kind) to order_addons(id,kind). Add-on kind/order/price/unit snapshots become immutable once created; key constraints also prevent changing kind while referenced.

**RPC/server:** creation derives order and kind from the actual add-on, checks customer ownership, and creates at most one request. Fulfillment/delivery requires approved custom-design payment, live custom_designs.manage permission, and a design linked to that same order. An early brief may exist pending payment but must not be fulfilled before approval. Extension/extra-invitation add-ons never qualify.

**RLS/grants:** no direct INSERT or assignment updates; customer reads only their own matching order, staff reads only with custom_designs.manage. No template delivery leak into public catalog by default.

**Planned adversarial tests:** wrong-kind FK fails; cross-customer request fails; duplicate request fails; changing add-on kind fails; unpaid delivery fails; staff without the exact permission fails; valid paid request succeeds.

## 6. Immutable audit records
**Database:** BEFORE UPDATE/DELETE and BEFORE TRUNCATE triggers always reject on activity_logs; revoke those grants from all runtime roles including the trusted RPC owner. No cascading parent deletion can erase logs; payment FK uses RESTRICT. Only trusted server routines receive INSERT. Unique partial index on payment_id for payment.approved prevents duplicate approval logs.

**RPC/server:** no arbitrary public append-log method. Sensitive operations derive actor from auth.uid(), action and entity from trusted code, timestamp from the database, and redact metadata. Insert in the same transaction as the action. Application runtime roles cannot alter table ownership, disable triggers, or delete/truncate logs. A database superuser/schema migration authority remains an explicit infrastructure trust boundary, not an ordinary owner-dashboard privilege.

**RLS/grants:** owner-only SELECT; no mutation policies. Revoke INSERT from public/anon/authenticated and grant only the internal NOLOGIN routine owner. Restrict function execution and schema CREATE rights. Avoid raw receipt paths, tokens, passwords, or private phone values in metadata.

**Planned adversarial tests:** customer/admin/owner-session UPDATE/DELETE/TRUNCATE denied; direct INSERT denied; malicious metadata/actor ignored; internal routine rollback removes its pending log; approval retry produces exactly one log; account suspension records a valid owner-derived log; deletion of referenced payments cannot remove audit history.

## 7. Independent QR lifecycle
**Database:** QR hash, revoked_at, positive generation and reissued_at live in guest_qr_codes, independent from guest_links. Hash length and uniqueness enforced. A guest remains one guest regardless of token generation; checkins' guest primary key survives rotation.

**RPC/server:** `revoke_guest_qr` and `rotate_guest_qr(guest_id, expected_generation)` check ownership/guests.manage, paid Premium/Royal, event expiry, and acquire parent/guest/QR locks. Reissue generates independent fresh bytes and changes only QR state, never the invitation link, RSVP or check-in. Old hash is removed and cannot validate again. Scan looks up the current non-revoked hash and checks current package/status/expiry. A previously checked-in guest still returns already checked in after reissue; it does not gain another admission. Rotations are security lifecycle operations allowed after editing closes, but not after invitation expiry.

**RLS/grants:** no direct token SELECT/DML. checkins.create is distinct from guests.manage; staff that can scan is not automatically entitled to rotate. Owner retains both only through live authorization.

**Planned adversarial tests:** revoke invalidates scan; rotation invalidates old QR and validates new QR; invitation-link hash and response remain unchanged; generation collision fails safely; duplicate scan remains duplicate after rotation; Starter/unpaid/expired/cross-customer rotations fail; scanner without guests.manage cannot rotate.

## 8. RSVP and companion limits — final approved policy
**Database:** nonnegative CHECKs on configured, RSVP, and check-in counts; declined RSVP must have companions_count=0 (add CHECK). Cross-table constraints use triggers/RPCs, not unsupported subquery CHECKs. Guest row serializes RSVP, allowance changes and check-in. Declined responses cannot be accepted as confirmed attendance. Reject lowering allowance below stored confirmed or checked-in companion counts; do not silently clamp records. After check-in, reject RSVP changes that contradict recorded attendance.

**RPC/server:** This policy is final and approved; it is not pending owner confirmation. RSVP rejects count above allowance. A guest must have a confirmed RSVP to be eligible for check-in. Guests who declined or did not respond must be refused check-in, even if they present a valid QR code. The allowed companion count must never exceed the lower of the confirmed companion count and the configured companion allowance: cap = min(confirmed companion count, configured allowance). QR check-in is single-use per guest, and repeated scans must clearly indicate that the guest has already checked in. The guest themselves is separate from the companion count; one unique check-in row records guest admission plus companions.

**RLS/grants:** public RSVP handler validates its guest token and accepts only response/count, not guest ID/allowance/staff fields. Check-in requires current checkins.create; no anonymous/direct DML. QR possession alone is not authority to record attendance.

**Planned adversarial tests:** negative/fractional/excess counts fail; confirmed count below allowance caps admission; response change racing scan serializes; allowance reduction racing response cannot leave inconsistent rows; double scan has one stored outcome; declined and unanswered guests are refused even with a valid QR; post-check-in contradictory RSVP fails; injected checked_in_by/timestamp ignored.

## 9. Atomic and idempotent payment approval
**Database:** one approved base payment per order, one approved payment per add-on, one approved-log row per payment. Add-on approved_at is set once and snapshots remain immutable. One extension row per order; event expiry CHECK permits only original or original+168 hours. Base activation is paid eligibility; publication still requires an explicit authorized publishing action.

**RPC/server:** one `approve_payment(payment_id)` PostgreSQL transaction performs fresh permission check, canonical row locking, status/receipt/amount validation, payment approval, order or add-on activation, applicable event expiry update, and audit INSERT. Base approval is mandatory before add-on approval. Exactly one expected amount is derived from immutable base/add-on snapshots. On approved retry, return existing stored result without adding capacity, extending expiry, or appending another log. Reject cancelled/rejected payment approval; rejection and approval share locks. If any validation, update or audit insert fails, PostgreSQL rolls back every change. No separate HTTP mutations; no notification/receipt upload inside the approval transaction. Receipt inspection occurs before changing rows; public activation cannot occur in a separate best-effort call.

**RLS/grants:** clients never UPDATE payment.status, order.status, approved_at, expiry, or audit fields. Exact payments.approve grant is independent of receipt viewing/rejection. Internal routines remain inaccessible except via authenticated reviewed RPC. Server code cannot bypass the database authorization using caller-supplied actor IDs.

**Planned adversarial tests:** inject exceptions after each update and before audit → all original rows unchanged; success → all corresponding rows changed with one audit; two reviewers/concurrent retry → one outcome/log/capacity increment; approve-versus-reject → one terminal transition; invalid amount/receipt/cancelled order/unpaid base → no changes; extension bought late still yields original+168h; full rollback preserves old expiry; notification failure after commit leaves paid status intact.

## 10. Owner/admin security and revocation
**Database:** one owner via unique index; role assignments stored only in protected user_roles, permission assignments protected, active admin_accounts checked live. All permission modification/suspension routines lock the target account and audit. Only owner-only RPCs write staff roles or permissions; bootstrap remains a one-time privileged, out-of-band exact-user transaction with no web endpoint.

**RPC/server:** public signup creates only customer profile/private detail rows. Ignore all role/permission metadata on signup and later profile updates. Ordinary admin cannot invoke owner-only staff management, assign themselves permissions, change their own status, or assume another user ID. Every privileged action and administrative read—including signed receipt URL issuance—checks current session, active status, exact permissions. After suspension or revocation commits, old sessions cannot obtain new privileged access. Existing signed URLs have a bounded lifetime: for truly immediate receipt revocation use an authenticated streaming endpoint with fresh checks rather than long-lived signed links.

**RLS/grants:** user_roles/admin_accounts/admin_permissions have no customer/admin write policies or direct DML grants. Owner staff-management access exists only through reviewed owner-checking functions, not a browser service key. RLS helpers read live tables; do not rely on frontend menu hiding or JWT role claims. Suspended role self-read for explanatory UI is not a privileged access grant.

**Planned adversarial tests:** signup metadata {role:owner}/{role:admin} produces no staff row; profile metadata edits do not escalate; admin grant/create/suspend-owner calls fail; suspended account using unchanged JWT fails every protected operation/read; permission removal denies next call; revocation racing operation respects the documented commit boundary; second-owner bootstrap fails; unauthenticated bootstrap route is absent; role/permission direct writes denied; expired/suspended receipt streaming denied.

## Verification and implementation sequence
1. The companion admission policy above is final and approved. Obtain explicit revised-proposal approval for the remaining security design. No enabling services or applying SQL follows approval-in-principle alone.
2. Only after separate Phase 2 authorization: turn this proposal into reviewed migrations, restricted role/function ownership, grants, complete RLS, triggers and native private storage policies. Verify every new function has no default PUBLIC EXECUTE.
3. Implement identity/owner bootstrap and live permission checks before any commercial mutation path. Then implement event guards/capacity/template integrity, token/RSVP/check-in routines, and finally atomic payment review.
4. Run the above adversarial cases against a dedicated non-production database with real RLS roles and concurrent independent connections. Include rollback fault injection, table/column privileges, HTTP handler checks, and storage-finalize behavior. Mocked helpers and Phase 1 unit tests are insufficient security evidence.
5. Do not mark commercial backend complete or deploy publicly until all selected business rules and negative tests pass.

None of these database integration tests has been executed in this revision: no database has been provisioned or migrated. Document consistency checks only confirm that the proposal covers the requested cases.
