# EETMS Development Rules

- Use TypeScript strict mode. Do not bypass types with `any` or unchecked casts.
- Do not hardcode production data, credentials, IDs, or secrets.
- Never change the database schema without a Prisma migration.
- Preserve existing features and behavior when making changes.
- Prefer reusable components and keep files focused; do not create unnecessarily large files.
- Validate all external input with Zod at application boundaries.
- Enforce authorization on the backend for every protected read or mutation.
- Before considering work complete, run `npm run typecheck`, `npm run lint`, and `npm run build`.
- Apply pending database migrations with `npm run prisma:deploy` in the target environment.
