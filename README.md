# TableTap

QR ordering for restaurants, canteens and cafes. Customers scan, order and pay from the table while the kitchen and cashier see orders live.

## Features

- Menu and ordering from a table QR code
- Kitchen display that moves orders from accepted to served
- Cashier desk for pending bills
- Admin dashboard with a menu editor and table management
- Razorpay payments
- Order tracking for customers

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS, Drizzle ORM, PostgreSQL, Better Auth, Razorpay, AWS S3

## Getting started

```bash
git clone https://github.com/kunal-shetty/dine.git
cd dine
npm install
```

Create `.env.local` with the variables below. Then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `BETTER_AUTH_URL` | Base URL for Better Auth |
| `NEXT_PUBLIC_APP_URL` | Public URL of the app |
| `RAZORPAY_KEY_ID` | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret |
| `AWS_REGION` | S3 region |
| `AWS_S3_BUCKET` | S3 bucket name |
| `AWS_ACCESS_KEY_ID` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key |

## Project structure

| Path | Contents |
| --- | --- |
| `app/menu` | Customer menu |
| `app/kitchen` | Kitchen display |
| `app/cashier` | Cashier desk |
| `app/admin` | Restaurant admin |
| `app/api` | API routes |
| `lib/db/schema.ts` | Database schema |
