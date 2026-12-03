# RULES.md

Change boundaries and placement rules for this single-company careers template.

## Core Product Shape

- Vite + React careers site with a private company dashboard.
- Public careers routes and authenticated `/company/*` owner routes.
- Turso-backed job and application data through server-side handlers.
- shadcn-style primitives over Tailwind tokens/CSS variables.
- No public employer accounts, signup or job-submission flow.
- One owner account is configured through server-only environment variables.

## Routing Rules

1. Define routes in `src/app/routes.tsx`.
2. Keep route-level views in `src/pages`.
3. Keep shell composition in `src/components/layout`.
4. The RiverX editor preview serves the app under `/preview/<session>/__frame/`, so the router must take that prefix as its `basename`, or every route shows the 404 page in the preview:
   ```ts
   const previewBasename = window.location.pathname.match(/^\/preview\/[^/]+\/__frame/)?.[0];
   export const router = createBrowserRouter(routes, { basename: previewBasename });
   ```
   Navigate with `<Link>` / `useNavigate`, never `window.location`, so the prefix is kept.

## Component Rules

1. Reusable primitives belong in `src/components/ui`.
2. Prefer shadcn-style component APIs (`CardHeader`, `CardContent`, etc.) for consistency.
3. Use named exports for reusable components.
4. Keep components small and readable.

## Data and Env Rules

1. Read env variables only from `src/lib/env.ts`.
2. Route browser HTTP calls through `src/lib/api.ts` and `src/lib/careers.ts`.
3. Keep Turso credentials and authentication logic in `server/careers-api.ts`;
   never expose them through `VITE_*` variables.
4. The owner dashboard uses an HttpOnly signed session cookie. Do not add public
   signup or accept job posts from outside the company.
5. Public APIs may return published job fields only. Candidate applications
   and drafts stay behind owner authentication.

## Styling Rules

1. Use Tailwind utilities and token-based classes (`foreground`, `muted-foreground`, `border`, `card`, etc.).
2. Keep `src/styles/globals.css` focused on Tailwind directives + base variable tokens.
3. Avoid additional CSS frameworks.

## AI Editing Rules

1. Preserve deterministic folder structure.
2. Avoid monolithic files and broad unrelated edits.
3. Add comments only when they provide concrete implementation clarity.
4. Keep docs synchronized with code changes.

## Script Rules

1. Keep `scripts/dev-supervisor.js`, `scripts/git-poll.js`, `scripts/error-reporter.ts`, and `scripts/db-init.js` unless explicitly requested otherwise.
2. Any script behavior change must preserve current Vite runtime assumptions.

## Non-Negotiables

- Keep Dockerfile and its runtime system unchanged unless the owner explicitly
  approves a proposed change.
- Keep Turso as the database. Never send its auth token to the browser.
- Do not create public company accounts or job submission endpoints.
- Keep Vite + React and the `/__company-admin/*` local API paths. `/api` is
  reserved in the RiverX workspace preview; production rewrites map these paths
  to server functions.
