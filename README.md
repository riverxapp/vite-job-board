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

## Configure the company and owner

Copy `.env.example` to `.env.local`. Add the Turso URL and auth token, then set
the company name. These credentials are server-only and must never use a `VITE_`
prefix.

Create a password hash in the terminal:

```bash
pnpm owner:password-hash
```

The script prompts twice and prints an `OWNER_PASSWORD_HASH` value. Put that,
the owner email, and a random session secret of at least 32 characters in
`.env.local`. For example, generate the secret with `openssl rand -base64 48`.
Do not commit `.env.local`.

Create the careers tables after adding the Turso credentials:

```bash
pnpm db:migrate:careers
```

This creates only the job and application tables and indexes; it inserts no
sample roles or candidate records. Sign in at `/company/login`, add a job, and
publish it to make it appear on the public careers site.

## Production

Set `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `OWNER_EMAIL`,
`OWNER_PASSWORD_HASH`, and `SESSION_SECRET` as server-side deployment
environment variables. Set `VITE_COMPANY_NAME` as a public build variable. The
root `api/` functions and `vercel.json` rewrites provide the production handlers
for the `/__company-admin/*` requests. The same paths are handled by Vite during
local development and preview.

The private dashboard uses signed, HttpOnly, SameSite cookies. Job mutations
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
