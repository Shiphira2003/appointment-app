# NexSched Frontend

NexSched is the Next.js frontend app for service businesses that need online appointment booking, staff management, reminders, cancellations, and customer history.

It includes:

- A public landing page and sign-in flow.
- A protected business dashboard.
- Appointment tracking and customer records.
- Conversation, integration, and reminder-related admin pages.
- Prisma-backed data models ready for PostgreSQL.

## Tech Stack

- Next.js 15
- React 19
- Clerk authentication
- Prisma ORM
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

If you want, I can also generate a clean Prisma migration from the updated schema next.
