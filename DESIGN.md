# DESIGN.md

Design contract for this single-company careers template. Public discovery,
company pages, job details, candidate account flows and the owner's private
hiring tools should follow the same visual system. Add visual rules here before
introducing them.

## The idea

**Clear, human, useful.** A job board should make opportunity easy to scan and
trust. Hairlines organize information, a single indigo accent carries action,
and typography separates human content from system labels.

- **Clear** — square surfaces, crisp rules, readable hierarchy and no decoration
  that competes with the jobs.
- **Human** — Manrope headlines and body copy; company names and job titles
  should feel like the content people came to find.
- **Useful** — filters, pay, location, work style and recency are visible without
  opening a listing.
- **Quiet, then loud once** — brand indigo marks the active choice and primary
  action. Do not sprinkle it across every component.

## Where it lives

| What | File |
|---|---|
| Public job board and listing interactions | `src/pages/home.tsx` |
| Job detail page and candidate application form | `src/pages/JobDetailPage.tsx` |
| Owner login and dashboard | `src/pages/CompanyLoginPage.tsx`, `src/pages/CompanyDashboardPage.tsx` |
| Browser API types and requests | `src/lib/careers.ts` |
| Server authentication and Turso queries | `server/careers-api.ts` |
| Palette, type, geometry, responsive layout | `src/styles/globals.css` |
| Routes | `src/app/routes.tsx` |
| Document title and metadata | `index.html` |

Read shared tokens; avoid new one-off colors or radii in page components.

## Tokens

### Palette

| Role | Value | Use |
|---|---|---|
| Ground / surface | `#ffffff` | Page and listing surfaces |
| Ink | `#171923` | Headlines and primary content |
| Muted ink | `#737789` | Supporting text and metadata |
| Rule | `#e4e5ec` | Structural borders |
| Strong rule | `#c9cbd6` | Buttons and emphasized dividers |
| Brand | `#3131a4` | Links, selected filters, focus and primary action |
| Brand soft | `#eeeeFA` | Selected filter surface |
| Tint | `#f5f5fa` | Quiet controls and hover surfaces |
| Dark surface | `#171923` | Employer conversion band |
| Success / danger | `#1f7a41` / `#b42342` | Explicit labelled status only |

Rules:

- Keep page grounds and ordinary panels white; use rules to separate content.
- Brand color is reserved for navigation state, focus, selected filters and
  primary actions. Company identities may use their own small logo treatment.
- Hover uses a faint indigo tint or a stronger rule. Avoid colored plates for
  decoration.
- Status always has a text label; color never carries meaning alone.

### Geometry and depth

- Cards, panels and list rows are square with a 1px rule.
- Controls use a 4px radius at most; avoid pills.
- Flat surfaces only. Shadows are reserved for the mobile navigation menu.
- Prefer ruled rows and flush grids over floating card collections.
- Motion confirms a state change: 120ms color transitions, no lifts or growing
  shadows. Respect `prefers-reduced-motion`.

### Type

Two voices, never mixed:

- **Human — Manrope**: headlines, job titles, company names and body copy.
- **System — DM Mono**: navigation, filter labels, dates, counts, pay ranges,
  badges and utility actions.

Headlines use tight tracking and weight 600–800. Body copy is 12–14px with
comfortable line height. Metadata is 9–11px, uppercase only where it acts as a
label, with modest tracking.

## Components and content

**Public navigation** — wordmark left, concise company and careers links, and
candidate-focused actions. Active location uses an underline, not a pill. This
is a single-company careers site, not a multi-employer marketplace.

**Search** — title/keyword and location are separate labelled inputs. Search
must remain usable by keyboard and on narrow screens.

**Filters** — department and workplace controls have clear selected states.
Filters update visible results. Provide a useful empty state and a way to clear
filters.

**Job listing** — each row should expose company, title, location, workplace or
employment type, compensation when available, and posting age. Keep save and
open actions separately labelled. Featured status uses a word, not color alone.

**Job detail** — every listing has a stable, human-readable `/jobs/:slug` route.
Lead with company, title, location, work type and pay, then provide a clear role
description, responsibilities, qualifications, company context and application
action. Keep the facts panel adjacent to the description on desktop and above it
on mobile. A missing slug uses the shared not-found page.

**Company identity** — company marks may use brand colors in a small bounded
area; they must not alter the shared page palette or hierarchy.

**Company story** — one dark, high-contrast section near the end of the
discovery flow that introduces the company and points candidates to open roles.

**Footer** — compact links for about, privacy and contact; do not repeat the
primary navigation in full.

## Responsive behavior

- Desktop uses a left filter rail beside a ruled listing column.
- At narrow widths, department filters become horizontally scrollable and the
  listing remains a single readable column.
- Search fields stack while keeping the primary action visible.
- Navigation becomes a labelled, keyboard operable menu button.
- Essential listing facts and save actions remain visible at mobile widths.

## Accessibility

- Maintain 4.5:1 contrast for body text and 3:1 for meaningful borders and
  focus indicators.
- Every interactive control has a visible focus style and a practical touch
  target (40–44px for key actions).
- Inputs have programmatic labels, even when placeholder text is shown.
- Icon-only controls have accessible names.
- Keyboard users can operate search, filters, saved jobs and navigation.
- Honor reduced motion and use semantic `header`, `nav`, `main`, `section`,
  `article` and `footer` landmarks.

## Universal template guidance

Keep the company name configurable and jobs in the Turso database. Public
listings and detail pages use the same records that the owner manages. Avoid
niche industry imagery, geography-specific assumptions or copy that limits the
board to one profession.

The public careers page includes a theme preview for template customers. Theme
presets may change the accent palette, typography and button treatment together;
they should preserve the shared layout, readable contrast, and consistent job
information hierarchy. Keep each preset cohesive rather than exposing unrelated
one-off controls.

The company that owns this site is the only job publisher. Public pages must not
offer job-posting or employer-submission actions. Job creation, publishing and
candidate records stay behind the owner's authenticated dashboard and server
handlers. Candidates can browse published roles and apply to those roles.
