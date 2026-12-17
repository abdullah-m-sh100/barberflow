# BarberFlow — QA report

Everything below was actually executed on 16–17 Dec 2026 against the local stack
(client `next dev` :3000, API :4000, local MongoDB). Nothing here is assumed.

## 1. Production build
`cd client && npx next build` — **passed**: compiled, lint and type checks passed, 6 routes
(`/`, `/admin`, `/book`, `/bookings`, `/login`, `/_not-found`). First-load JS 124–130 kB per page.

## 2. Responsive + RTL sweep (automated)
Tool: `node qa/capture.mjs --label after` (headless Chrome over DevTools protocol, no new dependencies).
Widths: 320, 375, 390, 768, 1024, 1280, 1440, 1920 × pages `/`, `/book`, `/login`, `/bookings`, `/admin` × EN, AR.

| Result | Value |
|---|---|
| Checks | **80** |
| Horizontal overflow | **0** pages |
| Console errors / uncaught exceptions | **0** |
| `<html dir>` | `ltr` for EN, `rtl` for AR on every page |
| Signed-in pages reached without redirect | `/bookings` (customer), `/admin` (admin) — yes |

Raw results: `qa-after.json`. Baseline sweep (`qa-before.json`, EN only, 4 pages, 32 checks) also 0 overflow / 0 errors.

## 3. Functional checks in the redesigned UI
| Flow | Result |
|---|---|
| Home live card loads real slots; falls back to next open day when today is closed | ✅ |
| Language toggle EN ↔ AR (cookie, `lang`/`dir`, fonts, titles) | ✅ |
| Booking: choose service → day → time → confirm (signed in) → success screen with details | ✅ (Haircut + Beard, Thu 17 Dec 11:15; Haircut, Sat 19 Dec 10:30) |
| Booking rule: 3rd upcoming booking refused (“You already have 2 upcoming bookings…”) | ✅ |
| Friday shown closed in the day strip and skipped | ✅ |
| `/login?next=/book` while signed in redirects to `/book` | ✅ |
| `/bookings`: next visit card, history with statuses | ✅ |
| Cancel from My appointments: two-step confirm → notice → moves to History | ✅ |
| Cancel < 1 h before: button hidden, notice shown; direct API call refused (409) | ✅ |
| Emails: `[mail:dev] Booked …` and `[mail:dev] Cancelled …` logged by API | ✅ |
| Admin: stats, week navigation, timeline, mobile day list | ✅ |
| Admin drawer: future booking offers only Cancel; cancel → stats update (30→29, cancelled 6→7, revenue 284→272 JOD) and client emailed | ✅ |
| Admin hours: add dated closure (column becomes closed on timeline), remove it again | ✅ |
| 404 page renders brand page | ✅ |

## 4. Bugs found and fixed during QA
| Bug | Fix |
|---|---|
| Admin: changing week crashed the mobile day list for one render | Selected day derived from current week (`Schedule.jsx`) |
| Admin: first hour label clipped at timeline top | Label offset for first hour |
| Admin: native time inputs cut off when the browser shows 12-hour format | Flexible input width |
| Demo seed created overlapping past bookings (completed ones don't block slots) | Create as confirmed, apply final status afterwards; verified 0 overlaps |
| AR mobile: hours line left-aligned | `rtl:text-right` |
| Arabic step label “اليوم” read as “today” | Renamed to “التاريخ” |

## 5. Not covered
- No automated unit/E2E test suite exists in the project; checks above are scripted browser runs and manual flows.
- Real SMTP delivery not tested (dev JSON transport only).
- Safari / Firefox not tested (Chromium only). Screen readers not tested; semantics checked (roles, labels, `aria-checked/pressed/expanded`).
- Race-condition test (12 concurrent POSTs → exactly one 201) was run before the redesign; the API code it covers was not changed.
