# NexSched Monorepo

This repository is split into two independently runnable apps:

- `frontend/` - the NexSched Next.js customer and business dashboard app.
- `backend/` - the NexSched Express + Drizzle API for appointment data.

## Run The Frontend

```bash
cd frontend
npm run dev
```

## Run The Backend

```bash
cd backend
npm run dev
```

## Database

Both apps use the same Neon PostgreSQL database connection string from their local `.env` files.

The backend is scaffolded with Drizzle ORM and CORS enabled so it can serve API routes separately from the frontend.

---

# NexSched Bookings

NexSched is a high-performance Next.js app for service businesses that need online appointment booking, staff management, reminders, cancellations, and customer history.

It includes:

- A public landing page and sign-in flow.
- A protected business dashboard.
- Appointment tracking and customer records.
- Conversation, integration, and reminder-related admin pages.
- **Admin Console (`/admin`)** for system-wide stats, user management, and appointments tracking.
- Prisma-backed data models ready for PostgreSQL.

---

## Admin Console Settings

NexSched includes a double-secured `/admin` route group containing:
1. **Overview Dashboard**: System-wide stats (total users, domains, appointments, average domains per user) and recent user registrations.
2. **User Management (`/admin/users`)**: Search, paginate, and promote/demote administrators.
3. **Global Appointments (`/admin/appointments`)**: A master view of all scheduled, confirmed, and cancelled appointments across all domains.
4. **Registered Domains (`/admin/domains`)**: View every domain created in the system and its customer counts.

### Unlocking Admin Status
To access `/admin`, your user account must have both:
1. `type = 'ADMIN'` in the database.
2. `publicMetadata: { "role": "admin" }` in your Clerk User profile.

To promote your first account:
1. Open the Clerk Dashboard -> Go to Users -> Click your account.
2. Scroll to **Public Metadata** and set it to `{"role": "admin"}`.
3. Run the admin promotion script in the frontend directory:
   ```bash
   node scripts/make-admin.js
   ```

---

## Tech Stack

- Next.js 15
- React 19
- Clerk authentication
- Prisma ORM & Drizzle ORM
- PostgreSQL / Neon
- Stripe
- Tailwind CSS

## Setup

1. Install dependencies.

```bash
pnpm install
```

2. Create a `.env` file and add the required values.

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=""
CLERK_SECRET_KEY=""
STRIPE_SECRET=""
NODE_MAILER_EMAIL=""
NODE_MAILER_GMAIL_APP_PASSWORD=""
```

3. Run the app.

```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000).

## Prisma and Neon

The app uses Prisma with PostgreSQL, so it can connect to a Neon serverless database through `DATABASE_URL`.

To create the schema in Neon:

```bash
pnpm prisma generate
pnpm prisma migrate dev --name init
```

For production deployments, use:

```bash
pnpm prisma migrate deploy
```

## What The Database Covers

The Prisma schema includes models for:

- Users and business domains
- Customers and customer history
- Services and staff members
- Weekly staff availability
- Appointments and appointment status history
- Appointment reminders
- Billing and subscriptions

