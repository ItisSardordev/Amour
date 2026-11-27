# À deux — multi-user invitation platform

Independent SaaS-ready edition of the original Base44 invitation builder. The original invitation flow, editor screens, animations and visual components are retained. Base44 authentication and data services are replaced with a first-party Node.js server, PostgreSQL, Prisma and per-account sessions.

## Access model

- **Public registration:** anyone can create an account at `/register` with a name, email and password (minimum 12 characters).
- **Creator workspace:** every registered user gets a private editor at `/admin`. Invitation records, responses and Telegram settings are scoped to that account on the server.
- **Public guest pages:** published invitations open at `/i/<slug>` without guest login or registration. Guests can submit responses anonymously.
- **Super Admin:** the initial platform owner is created from `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD`. The `/platform` page shows platform stats and allows the owner to disable or re-enable ordinary user accounts.
- **Telegram:** each creator can connect their own bot and chat. New guest responses are sent to the Telegram settings belonging to the invitation owner.
- **Secrets:** session tokens are HttpOnly cookies; only SHA-256 token hashes are stored in PostgreSQL. Telegram bot tokens and password hashes stay server-side.

## Requirements

- Node.js 22+
- PostgreSQL 16+ (or Docker Desktop)
- npm 10+

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `SUPERADMIN_EMAIL`, and a strong `SUPERADMIN_PASSWORD` (at least 12 characters).
3. Create an empty PostgreSQL database, then run:

   ```bash
   npx prisma migrate deploy
   npm run superadmin:create
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

   Open the URL printed by Vite (usually `http://localhost:5173`). Registration is open at `/register`.

## Docker setup

1. Copy `.env.example` to `.env`.
2. Set `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD`, and `POSTGRES_PASSWORD` to unique secure values.
3. Start the stack:

   ```bash
   docker compose up --build -d
   ```

   Docker waits for PostgreSQL, applies migrations, creates the Super Admin and a public demo invitation at `/i/demo`, then starts the Node server.
4. Open `http://localhost:3000`.

The PostgreSQL database and uploaded invitation images are kept in Docker volumes. For a public HTTPS deployment, set `COOKIE_SECURE=true` and terminate TLS at your reverse proxy. Keep PostgreSQL private and back up the database and uploads volume.

## Vercel deployment

For the Vercel project, add these **Production** environment variables before the first production deployment:

| Variable | Value |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string from Neon, Supabase or another hosted PostgreSQL provider |
| `SUPERADMIN_EMAIL` | Email address for the platform owner |
| `SUPERADMIN_PASSWORD` | A unique password of at least 12 characters (maximum 72 UTF-8 bytes) |
| `SUPERADMIN_NAME` | Optional display name for the platform owner |

Use the provider's server-side connection string, not a browser/public key. Keep the database password inside Vercel Environment Variables; do not commit it to Git or put it in a `VITE_*` variable.

The production `npm run build` runs `prisma generate`, `prisma migrate deploy`, creates/updates the configured Super Admin, and then builds the app. Preview deployments apply migrations only when a Preview `DATABASE_URL` is configured; they do not create or reset the production Super Admin.

For Preview deployments, use a separate staging database where possible. Do not point untrusted Preview builds at the production database.

## Accounts and roles

| Role | Access |
|---|---|
| `user` | Personal editor, own invitations, own responses, own Telegram integration |
| `superadmin` | Own workspace plus platform statistics and user access management |

New public registrations are always assigned `user` on the server. The browser cannot choose or promote its own role. Super Admin is created only from deployment environment variables.

## Useful commands

```bash
npm run dev             # local development
npm run build           # production build
npm start               # start production build
npm run db:migrate      # create/apply a migration in development
npm run db:deploy       # apply committed migrations in production
npm run db:push         # schema sync for development only
npm run superadmin:create # create/reset the platform owner from .env
```

## Data model and tenant isolation

- `User` owns invitations, sessions and one Telegram configuration.
- `Invitation.ownerId` scopes all editor operations to the signed-in account.
- `InvitationResponse` belongs to an invitation. Response list/delete operations verify the invitation owner before returning or changing records.
- Telegram settings are unique per user; a guest response uses the owner of that invitation to find the correct bot configuration.
- Invitation slugs are globally unique so each public `/i/<slug>` URL resolves unambiguously.

Invitation content (theme, steps, locations, dates, questions and button labels) is stored as PostgreSQL JSONB. Deleting an invitation cascades to its responses. Uploaded images are stored under `data/uploads` (configurable with `UPLOAD_DIR`) and served from `/uploads/`.

## Security and production checklist

- Editor server functions authenticate with an opaque session cookie and scope database queries by `ownerId`.
- Public guest endpoints expose only published invitations and accept responses only for published slugs.
- The UI route guard is supplementary; each sensitive server function performs its own authorization check.
- Disabling an account revokes all its sessions. An inactive account cannot log in.
- Image uploads require authentication and accept JPEG, PNG, WebP or GIF up to 8 MB.
- Configure HTTPS and `COOKIE_SECURE=true` before exposing the app. Configure rate limiting for registration/login at the reverse proxy and add email verification/password reset before operating a large public service.
- Payment processing, automatic subscriptions, email verification and password reset are not included in this build. Add these before treating it as a fully commercial public SaaS.

## Database upgrades and existing data

- On a fresh database, migrations create the schema and the Super Admin script seeds `/i/demo`.
- If you already ran the previous single-owner À deux build, the `20261127010000_multi_user` migration renames the legacy account/session tables, assigns existing invitations and Telegram settings to the original owner, and promotes the oldest owner to `superadmin`. Users will need to sign in again because the session cookie name changed.
- The source ZIP from Base44 does not contain records stored in Base44's managed database. Those records must be exported and imported separately if they are needed.
