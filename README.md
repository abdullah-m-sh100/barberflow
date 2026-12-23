# BarberFlow

Full-stack booking app for a single-chair barbershop. Customers see only the times that are really free and book in a few taps. The barber runs the week from an admin dashboard. English and Arabic.

![BarberFlow home page](docs/screenshots/home.jpg)

## Features

- **Live availability:** open times are calculated from working hours, service length and existing bookings.
- **No double booking:** a unique MongoDB index rejects overlapping bookings, even when two requests arrive together.
- **Customer accounts:** sign up, book, see upcoming and past visits, and cancel up to 1 hour before.
- **Admin dashboard:** weekly timeline, booking status, revenue and chair hours, working hours and holidays.
- **Email notices:** sent when a booking is made or cancelled.
- **Two languages:** English and Arabic, with full right-to-left layout.

| Booking | Admin dashboard |
|---|---|
| ![Booking page](docs/screenshots/book.jpg) | ![Admin dashboard](docs/screenshots/admin.jpg) |

## Tech stack

| Part | Built with |
|---|---|
| `client/` | Next.js 15 (App Router), Tailwind CSS 4, Lucide |
| `server/` | Node.js, Express 5, Mongoose, JWT, Zod, Nodemailer |
| Database | MongoDB |

## Run it locally

You need Node.js and a local MongoDB.

```bash
cd server && cp .env.example .env && npm install && npm run seed && npm run dev   # :4000
cd client && cp .env.example .env.local && npm install && npm run dev           # :3000
```

## Data model

| Model | Key fields |
|---|---|
| **User** | name, email (unique), phone, passwordHash, role `customer \| admin` |
| **Availability** | kind `weekly \| override`, weekday 0–6 *(weekly)*, date `YYYY-MM-DD` *(override)*, isOpen, shifts `[{start:"10:00", end:"14:00"}]` |
| **Booking** | user, service `haircut \| haircut_beard`, startAt, endAt, durationMin + price *(snapshots)*, status `confirmed \| cancelled \| completed \| no_show`, blocks `[Number]`, cancelledAt/By |

Services live in `server/src/config/services.js`: Haircut 20 min / 8 JOD, Haircut + Beard 35 min / 12 JOD.

### How double booking is prevented
Each booking stores the 5-minute grid cells it covers (`blocks`). A **unique multikey index on `blocks`, partial to `status: "confirmed"`**, makes MongoDB reject any overlapping insert atomically, even two requests in the same millisecond. The loser gets `409`. Cancelling changes the status, so the cells are freed with no cleanup.

### How open times are computed (`services/slots.js`)
1. Working shifts for the date (date override wins over weekly rule).
2. Candidate starts every 15 min, plus the end time of each existing booking (no dead gaps after a 20-min cut).
3. Keep a start only if `start + service duration` fits inside a shift, overlaps no confirmed booking, and is at least 15 min away.

## API

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account, returns `{token, user}` |
| POST | `/api/auth/login` | – | Sign in |
| GET | `/api/auth/me` | user | Current user |
| GET | `/api/services` | – | Service list |
| GET | `/api/availability/days?service=&days=14` | – | Open-slot count per day (calendar) |
| GET | `/api/availability/slots?service=&date=` | – | Bookable start times for a day |
| POST | `/api/bookings` | user | Book `{service, startAt}` → email sent |
| GET | `/api/bookings/me?scope=upcoming\|past` | user | My bookings |
| PATCH | `/api/bookings/:id/cancel` | user | Cancel (≥ 1 h before) → email sent |
| GET | `/api/admin/bookings?weekStart=` | admin | Week of bookings |
| GET | `/api/admin/stats?weekStart=` | admin | Bookings, cancellations, revenue, chair hours, today |
| PATCH | `/api/admin/bookings/:id/status` | admin | completed / no_show / cancelled |
| GET | `/api/admin/availability` | admin | Weekly hours + upcoming overrides |
| PUT | `/api/admin/availability/weekly` | admin | Set weekly hours |
| PUT / DELETE | `/api/admin/availability/overrides/:date` | admin | Holiday or special hours |

All times are shop-local (`SHOP_TIMEZONE`, default Asia/Amman).

## Deploy

- **API (Render):** `render.yaml` describes the service. Create a Blueprint from this repository and enter `MONGO_URI`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` when asked. The first start adds the weekly hours and the admin account.
- **Client (Vercel):** set the root directory to `client` and `NEXT_PUBLIC_API_URL` to the API address followed by `/api`.

## Author

Abdullah Abu Shamla · [Portfolio](https://abdullahdev-dusky.vercel.app/)
