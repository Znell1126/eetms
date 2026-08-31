# EETMS

Electrical & Energy Task Management System foundation for industrial engineering operations.

## Prerequisites

- Node.js 20.9 or later
- PostgreSQL 14 or later

## Start locally

1. Copy `.env.example` to `.env` and set `DATABASE_URL` for a local PostgreSQL database.
2. Run `npm install`.
3. Run `npm run prisma:generate`.
4. Run `npm run prisma:deploy`.
5. Run `npm run dev`.

Run checks before merging changes:

```text
npm run typecheck
npm run lint
npm run build
```

## Phase 01 verification

Phase 01 foundation has been verified against Node.js 24.20.0, npm 11.19.0,
Prisma Client 6.19.3, PostgreSQL, and the initial migration
`20260830000000_initial_foundation`. Type checking, linting, production build,
and browser smoke testing passed. Prisma remains on major version 6.

## Authentication development seed

Run `npm run prisma:seed` to provision roles and permissions. To create the
development-only administrator, set `EETMS_DEV_ADMIN_PASSWORD` in local `.env`
before seeding. The account is `admin@eetms.local`; never use this account or
password strategy in production.
