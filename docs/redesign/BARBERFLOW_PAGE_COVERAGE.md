# BarberFlow — Page coverage

| Page / state | Redesigned | AR/RTL | Notes |
|---|---|---|---|
| Home `/` — hero, live chair card, services, reasons, hours, footer | ✅ | ✅ | Card falls back to next open day |
| Header — nav, language toggle, account menu, mobile drawer | ✅ | ✅ | |
| Sign in / create account `/login` | ✅ | ✅ | Show/hide password, field errors, `?next=` |
| Booking `/book` — service, date strip, grouped times, summary / bottom bar | ✅ | ✅ | `?service=&date=&time=` prefill |
| Booking — sign-in dialog, success, add to calendar | ✅ | ✅ | |
| Booking — loading skeletons, no times, all full, 409 conflict | ✅ | ✅ | API messages translated |
| My appointments `/bookings` — next visit, also booked, history, empty | ✅ | ✅ | Two-step cancel, < 1 h notice |
| Admin `/admin` — stats, week timeline, mobile day list | ✅ new | ✅ | |
| Admin — booking drawer (done / no-show / cancel) | ✅ new | ✅ | |
| Admin — weekly hours, dated closures / special hours | ✅ new | ✅ | |
| Admin — not-admin and signed-out guards | ✅ | ✅ | |
| Emails (confirmation / cancellation HTML) | ❌ | ❌ | Not restyled — see final report, limitations |
| 404 page | ✅ | ✅ | Brand mark, back-to-home |
