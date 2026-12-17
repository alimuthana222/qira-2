# Qira Arabic Wedding Invitations

QIRA – Premium Digital Wedding Invitations Platform

Build a complete, modern, premium digital wedding invitation platform for the Iraqi market.

Brand name: قِرى | QIRA

Tagline: دعوتك.. بكرم من أصالتنا

This is a commercial platform, not a demo or a static landing page. It must be designed for real customers, real orders, real events, and future production deployment.

1. Technology Stack

Use the following technologies:

- React + TypeScript
- Vite
- Tailwind CSS
- Supabase (PostgreSQL, Authentication, Storage, and backend functionality)
- GitHub-compatible project structure

Use clean, modular, reusable components and maintainable architecture.

Do not use mock data as a substitute for real backend functionality in production features.

2. Brand Identity and Design

The visual identity must feel elegant, luxurious, warm, and inspired by authentic Arabic heritage.

Official brand colors (approved and final):

- Forest Green: #2F4A3E
- Warm Gold: #B9A67E
- Ivory: #F7F3EA

Design requirements:

- Arabic-first experience.
- Full RTL support.
- Arabic typography with elegant and readable fonts.
- Responsive design for mobile, tablet, and desktop.
- Minimal, sophisticated layouts.
- Subtle animations and transitions.
- Avoid generic AI-generated SaaS dashboard aesthetics.
- Use consistent design tokens and components.

3. Platform Structure – Three Separate Experiences

The platform must have three clearly separated areas.

A. Public Website and Customer Area

This is the main public website.

It includes:

- Homepage.
- Wedding invitation template gallery.
- Template preview and details.
- Pricing and packages.
- Customer registration and login.
- Customer dashboard.
- Order creation and tracking.
- Event and guest management according to package permissions.
- Payment submission.
- Invitation publishing and sharing.

Customers must never access administrator dashboards through their normal customer account.

B. Owner Dashboard – Separate Administration Portal

The owner dashboard must have a completely separate login page and route from the customer login.

Suggested route:
"/control/owner/login"

The owner is the platform's main administrator and has full control.

Owner features:

- Platform overview and statistics.
- Total orders, revenue, events, and customers.
- Manage all customers and events.
- Review and approve or reject payments.
- Manage packages and pricing.
- Manage invitation templates and categories.
- Manage SuperQi and Zain Cash payment numbers.
- Manage custom design requests.
- Manage validity extensions.
- Create, edit, suspend, and delete admin accounts.
- Assign individual permissions to each admin.
- Revoke permissions at any time.
- View admin activity logs.
- Manage platform settings.

Only the owner can create administrators and assign permissions.

C. Admin Dashboard – Separate Administration Portal

Administrators must use a separate login page and route.

Suggested route:
"/control/admin/login"

The admin portal must be separate from the customer login and customer dashboard.

Each administrator receives individually assigned permissions from the owner.

Possible permissions include:

- View orders.
- Review payment receipts.
- Approve payments.
- Reject payments.
- View customer information.
- Manage events.
- Manage guests.
- Manage templates.
- Manage custom design requests.
- Handle customer support.

An administrator must only access features explicitly granted by the owner.

Important security requirements:

- Never rely on hiding frontend buttons as the security mechanism.
- Enforce permissions on the backend and database.
- Admins cannot create other admins.
- Admins cannot grant themselves permissions.
- Admins cannot access owner-only settings.
- Log sensitive administrative actions.

4. Customer Packages and Pricing

All templates are available regardless of the selected package.

Starter – بداية

Price: 15,000 IQD

Features: - Choose any invitation template.
- Customize couple names and event details.
- One shared public invitation link.
- WhatsApp sharing.
- Venue location map.
- Mobile-friendly invitation.
- Edit invitation details after publication, until the editing deadline.

Does NOT include:

- Individual guest links.
- RSVP.
- QR codes.
- Guest attendance management.

Premium – مميزة

Price: 25,000 IQD

Includes:

- All applicable Starter invitation features.
- 300 invitations included.
- Unique invitation link for each guest.
- RSVP confirmation and decline.
- Guest management dashboard.
- Companion count configuration.
- Individual QR code per guest.
- Couple photo gallery.
- Venue map.
- Editing until the editing deadline.

Additional invitations:

- 5,000 IQD per additional 100 invitations.
- Customers can purchase additional blocks repeatedly.

Royal – ملكية

Price: 40,000 IQD

Includes all Premium features, plus 500 invitations included and these exclusive features:

1. Premium animated opening and welcome screen.
2. Guest grouping (groom's family, bride's family, friends, etc.).
3. Advanced analytics (sent, confirmed, declined, checked in).
4. Export guest lists and reports to Excel and PDF.
5. Priority customer support.

Optional Custom Design

Available with any package:
15,000 IQD.

This is a separate optional service for customers requesting a custom invitation design.

5. Payment System

Payments are manual transfers only.

Supported methods:

- SuperQi.
- Zain Cash.

The owner can manage and change the receiving payment numbers from the owner dashboard.

Payment workflow:

1. Customer selects a package and template.
2. Customer chooses SuperQi or Zain Cash.
3. Display the relevant payment number and transfer instructions.
4. Customer uploads a payment receipt.
5. Order status becomes pending payment review.
6. An authorized administrator or owner reviews the receipt.
7. An administrator with payment approval permission can approve or reject it.
8. Only after approval should the order become paid and the invitation be activated.

Payment statuses:

- Pending payment.
- Pending review.
- Approved.
- Rejected.
- Cancelled.

Keep payment receipt files private and accessible only to authorized personnel.

Do not integrate automatic payment processing or invent payment gateway APIs.

6. Event Validity and Editing Rules

Each package is valid for ONE event only.

The customer must provide the event date and time.

Validity:

- Invitation expires automatically 3 days after the event.
- Customer can purchase one additional validity extension for 5,000 IQD.
- This extension adds exactly 7 days.
- Display the new expiration date clearly after extension.

Editing:

- Customers can edit invitation details and guest information after publication.
- Editing automatically closes exactly one hour before the event start time.
- Once editing is locked, it cannot be reopened, even by the owner or administrators through the normal interface.
- The invitation remains accessible until its expiration date.
- QR check-in must remain available during the event.

Implement expiration and editing locks using secure backend logic, not only frontend timers.

7. Database Architecture

Use Supabase PostgreSQL.

Design a normalized and scalable database.

Expected entities include:

- users
- admin_accounts or admin profiles
- permissions
- admin_permissions
- activity_logs
- packages
- package_features
- templates
- template_categories
- orders
- payments
- payment_settings
- order_addons
- events
- invitations
- guests
- guest_groups
- guest_links
- guest_qr_codes
- rsvp_responses
- checkins
- event_media
- custom_design_requests

Add appropriate foreign keys, indexes, constraints, timestamps, and relationships.

Store a snapshot of package pricing and included features at purchase time so future package changes do not modify historical orders.

Use Row Level Security (RLS) policies for all sensitive data.

Never expose Supabase service-role keys in frontend code.

8. Invitation and QR Security

For Premium and Royal: - Every guest receives a unique invitation link.

- Every guest receives a unique QR code.

- QR tokens must be random and securely generated.

- Do not expose sequential database IDs in public invitation URLs.

- Validate QR check-ins on the backend.

- Final RSVP and QR check-in policy (approved): a guest must have a confirmed RSVP to be eligible for check-in. Guests who declined or did not respond must be refused check-in, even if they present a valid QR code. The allowed companion count must never exceed the lower of the confirmed companion count and the configured companion allowance. QR check-in is single-use per guest, and repeated scans must clearly indicate that the guest has already checked in.

- Record check-in time and the responsible staff/admin account.

Starter uses one shared invitation link and does not have guest-specific QR functionality.

9. Important User Experience Requirements

- Customers can preview templates before purchasing.

- Publishing is only allowed after payment approval.

- Make package differences very clear.

- Show invitation expiration and editing deadlines.

- Do not offer a free package.

- Do not include music functionality.

- The entire customer-facing platform must be in Arabic with RTL layout.

- Build a premium, trustworthy purchasing experience.

10. Development Instructions

Do NOT attempt to build the entire platform in one step.

Start with the foundation:

Phase 1:

1. Set up the project structure.

2. Create the QIRA design system.

3. Build the public homepage.

4. Build the invitation template gallery.

5. Build the pricing page with the exact packages and prices above.

6. Create separate customer, owner, and admin login interfaces.

7. Create the initial Supabase database architecture and authentication plan.

8. Prepare a clear route structure for the three separate experiences.

Before implementing authentication and database security, present the proposed schema and RLS policies for review.

Do not create fake working payment systems, fake authentication, or frontend-only security.

Keep all features modular so they can be implemented and tested phase by phase.

The final product must be production-oriented, scalable, secure, and visually consistent with the QIRA brand.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3855e339-894a-486a-93c0-502b14b66ae0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
