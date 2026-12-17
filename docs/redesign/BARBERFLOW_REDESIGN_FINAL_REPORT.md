# BarberFlow — Redesign final report

Branch: `feat/barberflow-brand-redesign` (from `main` @ `9ddac69`). **Not merged into `main`.**

## What was done
The whole client was rebuilt on the brand identity (charcoal / navy / brass / cream, Bodoni Moda +
Manrope + IBM Plex Sans Arabic) with full Arabic RTL and English LTR, a complete logo/icon system,
and the missing admin dashboard. API, database, auth and booking rules were not changed.

## Pages
Home · Sign in / create account · Booking (+ sign-in dialog, success) · My appointments · Admin dashboard (new:
stats, week timeline, booking drawer, working hours, closures) · 404. Details: `BARBERFLOW_PAGE_COVERAGE.md`.

## Components
`ui/` Button, Field, Notice, Skeleton, Reveal, DurationMeter · `brand/` Mark, Logo · Header, Footer ·
`home/` Hero, SlotPreview, Services, Why, Visit · `booking/` 7 components · `bookings/` MyBookings, NextVisit ·
`admin/` AdminDashboard, Schedule, StatCards, BookingDrawer, HoursEditor. Details: `BARBERFLOW_DESIGN_SYSTEM.md`.

## Assets
13 logo/mark SVGs, 39 PNG exports, favicon set (SVG/ICO/PNG), Apple touch icon, PWA + maskable icons, manifest.
All reproducible with `brand-tools/build-brand.mjs`. Details: `BARBERFLOW_ASSETS_INVENTORY.md`.

## Before / after
| Page | Before (baseline) | After EN | After AR |
|---|---|---|---|
| Home 1440 | `screenshots/before/home-en-1440.jpg` | `screenshots/after/home-en-1440.jpg` | `screenshots/after/home-ar-1440.jpg` |
| Home 390 | `screenshots/before/home-en-390.jpg` | `screenshots/after/home-en-390.jpg` | `screenshots/after/home-ar-390.jpg` |
| Booking | `before/book-en-{1440,390}.jpg` | `after/book-en-{1440,390}.jpg` | `after/book-ar-{1440,390}.jpg` |
| Sign in | `before/login-en-{1440,390}.jpg` | `after/login-en-{1440,390}.jpg` | `after/login-ar-{1440,390}.jpg` |
| My appointments | `before/bookings-en-{1440,390}.jpg` | `after/bookings-en-{1440,390}.jpg` | `after/bookings-ar-{1440,390}.jpg` |
| Admin | — (did not exist) | `after/admin-en-{1440,390}.jpg` | `after/admin-ar-{1440,390}.jpg` |

Screenshots are from the dev server, so the small Next.js dev badge appears in the bottom corner.

## Screen sizes tested
320, 375, 390, 768, 1024, 1280, 1440, 1920 — 80 automated checks, 0 horizontal overflow, 0 console errors.

## Arabic / English
Every string comes from `client/lib/i18n/dict.js`; API errors are translated client-side. `<html lang dir>` is
set server-side from the `bf_lang` cookie (no flash). Layout uses logical properties; Arabic uses Plex Sans Arabic,
Latin digits for times and prices, Levantine month names (ar-JO).

## Functional verification
See `BARBERFLOW_QA_REPORT.md` §3: booking, booking limit, cancel + 1-hour rule (UI and API), emails, admin
status changes, hours and closures — all executed and passing. Production build passes.

## Commits
```
b679be9 feat(brand): rebuild BarberFlow monogram and EN/AR logo system
db61a38 feat(design-system): dark brand tokens, fonts, EN/AR i18n with RTL
b928a6a feat(ui): redesign home, auth, booking and my appointments in the new identity
636f90d feat(server): add resettable demo-week seed for the admin dashboard
391d6b4 feat(admin): dashboard with weekly timeline, booking drawer and hours editor
(+ QA fixes, 404 page, QA tooling and these docs — see git log)
```

## How to run
```
cd server && npm run seed && npm run seed:demo   # hours, admin, demo week
npm --prefix server run dev
npm --prefix client run dev
```
Remove demo data: `npm --prefix server run seed:demo:reset`.

## Limitations / follow-ups
- **Email templates** (`server/src/services/mailer.js`) still use the old simple HTML and are English only — not restyled.
- Admin closing a day does not cancel bookings already on that day (existing API behaviour); the admin must cancel them.
- Native date/time inputs follow the browser's locale (12/24-hour).
- No automated test suite in the repo; QA is scripted browser checks (`qa/capture.mjs`) plus manual flows.
- Local DB contains test data from QA (demo week; test customer booking Thu 17 Dec 11:15).
- Not tested on Safari/Firefox or with a screen reader.
