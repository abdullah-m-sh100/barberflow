# BarberFlow — Project audit (before the redesign)

Baseline: commit `9ddac69` on `main`. Audited before any redesign work.

## Stack
| Layer | Technology |
|---|---|
| Client | Next.js 15.5 (App Router), React 19, Tailwind CSS v4, lucide-react, next/font |
| Server | Express 5, Mongoose 8, zod, JWT (jsonwebtoken), bcryptjs, Nodemailer |
| Data | MongoDB (`users`, `availabilities`, `bookings`) |

## Routes and screens (baseline)
| Route | Screen | State |
|---|---|---|
| `/` | Landing: hero, live slot card, services, reasons, hours, footer | Built (light theme) |
| `/book` | Three-step booking (service, day, time), summary, inline sign-in dialog, success | Built |
| `/login` | Sign in / create account, split layout | Built |
| `/bookings` | Next visit card, cancel, other bookings, history | Built |
| `/admin` | — | **Missing** (API existed, no UI) |

## API (unchanged by the redesign)
`/api/auth/{register,login,me}`, `/api/services`, `/api/availability/{days,slots}`,
`/api/bookings` (POST), `/api/bookings/me`, `/api/bookings/:id/cancel`,
`/api/admin/{bookings,stats,bookings/:id/status,availability,availability/weekly,availability/overrides/:date}`.

## Business rules found (must be preserved)
- Slots computed from working hours (dated override beats weekly rule), service duration, existing confirmed bookings, 15-minute lead time, 30-day horizon.
- Race safety: unique partial index on 5-minute `blocks` for confirmed bookings; E11000 → 409.
- Max 2 upcoming bookings per customer; cancel allowed until 1 hour before.
- Confirmation and cancellation emails (dev: JSON transport, logged as `[mail:dev]`).
- All times shown in the shop timezone (Asia/Amman).

## Visual audit (baseline)
- Light paper background, navy ink, copper accent; Inter + Bricolage Grotesque.
- Did not match the brand board (charcoal / navy / brass / cream, high-contrast serif).
- Logo was a placeholder wordmark; no favicon set, no app icons, no Arabic.
- English only, LTR only; dates/prices formatted inline per component.
- Colours hard-coded per component (`bg-copper`, `text-ink`, `bg-red-50` …) — no single token source.

## Risks identified
- Recolouring components one by one would leave light/dark leftovers → rewrote against new tokens and grep-checked for old class names (none remain).
- RTL: physical `left/right/ml/mr` utilities → replaced with logical `start/end/ms/me/ps/pe`.
- API error messages are English strings → translated client-side (`lib/i18n/serverMessages.js`) instead of changing the API.
