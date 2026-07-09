# NexSched Frontend

This is the Next.js frontend for the NexSched appointment booking system. It provides the user interface for both business owners and their customers.

It includes:

- A public landing page and sign-in flow.
- A protected dashboard for business owners to manage services, staff, and appointments.
- A protected dashboard for customers to view and manage their own bookings.
- An admin console for platform-wide administration.

This application is a pure client for the `backend` Express API. It does not connect directly to the database.

## Tech Stack

- Next.js 15
- React 19
- Clerk authentication
- TanStack Query (React Query) for client-side data fetching and state management
- Tailwind CSS
- Stripe

## Setup

1. Install dependencies.

```bash
pnpm install
```

2. Create a `.env` file and add the required values.

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=""
CLERK_SECRET_KEY=""
NEXT_PUBLIC_BACKEND_API_URL="http://localhost:5050"
STRIPE_SECRET=""
```

3. Run the app.

```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000).

## Database

This frontend application is a client for the `backend` Express API. It does not connect directly to the database.
The backend uses a Neon serverless PostgreSQL database and Drizzle ORM for data access. All database schema management and migrations are handled within the `backend` project.
Please refer to the root `README.md` and the `backend/README.md` for more details on the database setup.
