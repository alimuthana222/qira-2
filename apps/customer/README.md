# قِرى — داشبورد الزبائن (تصميم واجهة فقط)

Frontend design only. Backend is stopped and **not connected**: all data is mock
behind `src/data` (`CustomerDataAdapter` / `mockAdapter`), login is a labeled
demo, and nothing is saved server-side. Do not publish publicly as a real
customer dashboard until real Supabase Auth (email + password, verified email),
server-side authorization, orders/payments, guest links, RSVP and QR are wired.

Screens: demo login/signup, overview, my invitations/orders, full invitation
editor (default QIRA wording pre-filled, customer edits optionally — couple,
story, date/time, venue type house/hall + name/address/map, guest greeting,
RSVP text, companions allowance, template switch, accent within identity,
live preview, save draft/publish mock states), guests add/import/search,
private links Premium/Royal vs shared Starter link, RSVP stats/companions,
QR check-in view, package/addons/extension, SuperQi/Zain Cash receipt upload
status, editing-lock/expiry states.

Run: `npm install && npm run dev` (port 5175). Build: `npm run build`.
