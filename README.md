# Company Careers Site

A single-company job board template built with Vite, React, TypeScript and
Turso. Candidates can browse published roles and apply. The company owner signs
in to manage jobs and review applications; there is no public employer signup or
job posting.

## Run locally

```bash
pnpm install
pnpm dev
```

The Vite server runs on port `5173`. The Dockerfile and its runtime setup remain
unchanged.

## Demo login

The public demo sign-in page displays and pre-fills these credentials:

- Email: `demo@user.com`
- Password: `123456`

These are intentionally shared demo credentials. Replace them before using the
template for a real company's owner account.

## Configure the company and owner

Copy `.env.example` to `.env.local`. Add the Turso URL and auth token, then set
the company name. These credentials are server-only and must never use a `VITE_`
prefix.

Set `OWNER_EMAIL` and `PASSWORD` in `.env.local`. These values are server-side
and `.env.local` is ignored by Git. Login sessions use random, revocable tokens;
no session secret needs to be configured.

Create the careers tables after adding the Turso credentials:

```bash
pnpm db:migrate:careers
```

This creates only the job, application, and session tables and indexes; it
inserts no candidate records. To add four clearly marked draft examples, run:

```bash
pnpm db:seed:example-jobs
```

The seed is idempotent and never overwrites existing jobs. Example roles stay
off the public careers site until you edit and publish them in `/company/login`.

## Production

Set `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `OWNER_EMAIL`, and `PASSWORD` as server-side deployment
environment variables in each customer's Vercel project. Set `VITE_COMPANY_NAME`
and `VITE_DEFAULT_THEME` as public build variables. Indigo is the default theme;
set `VITE_DEFAULT_THEME` to `forest`, `clay`, or `ocean` only when a customer
wants a different starting style. Changing it requires a new deployment.
The floating preview switcher changes only that visitor's browser and persists
their selection locally. The root `api/` functions and `vercel.json` rewrites
provide the production handlers for the `/__company-admin/*` requests and send
client-side routes back to the Vite app. The same API paths are handled by Vite
during local development and preview.

Connect this repository to Vercel with the Vite framework preset. The checked-in
`vercel.json` sets the build command and `dist` output directory. Configure a
separate set of Turso and owner credentials in each customer's Vercel project;
never put server credentials in a `VITE_` variable. Run `pnpm db:migrate:careers`
against that customer's Turso database before publishing.

The private dashboard uses opaque, HttpOnly, SameSite cookies; only session
token hashes are stored in Turso. Job mutations
and candidate records are handled server-side; the Turso auth token is never
sent to the browser. Candidate applications contain personal information, so
connect the privacy/contact links to the company's actual privacy notice and
retention process before publishing.

## Project structure

```text
api/                    Production serverless function entry points
server/careers-api.ts   Owner auth, job and application API
src/pages/              Public careers pages and owner dashboard
src/lib/careers.ts      Typed browser API client
migrations/             Idempotent careers-table migration
scripts/                Local Vite API and owner setup helpers
DATABASE.md             Turso setup and security notes
DESIGN.md               Shared design system
```

## Checks

```bash
pnpm typecheck
pnpm run build
```
