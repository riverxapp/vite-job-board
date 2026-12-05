# Theme preview system

This document describes the reusable theme preview pattern used by the careers
site. It is intended to be copied and adapted in other templates.

## Customer experience

- A floating panel sits on the left side of the page.
- The panel can expand to show theme choices or collapse to a small palette
  button. On narrow screens it stays near the lower left so it does not compete
  with the page header.
- It starts collapsed for new visitors; an explicit expanded state is remembered
  if a visitor opens it.
- Each option is a named preset with a color swatch and a short style label.
- Choosing an option updates the page immediately. The layout and information
  hierarchy stay consistent while the palette, fonts, and button treatment
  change together.
- The selected theme and panel open/closed state persist in `localStorage`.
- The panel starts collapsed. Each stored preference is namespaced by the
  configured company name so two template previews in the same browser do not
  overwrite one another.
- Theme options use button semantics, visible focus styles, and
  `aria-pressed`/`aria-expanded` states for keyboard and screen reader support.

## Presets

| ID | Label | Accent | Body and display type | Button treatment |
|---|---|---|---|---|
| `indigo` | Indigo · Classic | `#3131a4` | Manrope | Square, uppercase, regular weight |
| `forest` | Forest · Soft | `#28634a` | DM Sans | 6px corners, sentence case, bold |
| `clay` | Clay · Editorial | `#a14f38` | DM Sans body, DM Serif Display headings | Pill shape, sentence case, semibold |
| `ocean` | Ocean · Modern | `#27627a` | Space Grotesk | 2px corners, uppercase, bold, spaced letters |

All presets retain the same white ground, ink, rules, responsive layout, and job
content hierarchy. Each accent also has soft and hover tints. Keep text contrast
accessible when adapting colors.

## Implementation map

- `src/pages/home.tsx` owns the selected preset, panel state, persistence, and
  floating switcher markup.
- `src/styles/globals.css` owns the shared base tokens and preset overrides.
- `DESIGN.md` records the design contract and requires cohesive presets.

The root element receives `data-theme="<preset-id>"`. Components consume CSS
custom properties such as `--accent`, `--accent-soft`, `--tint`, `--font-body`,
`--font-display`, and button style tokens. Add new theme values by extending the
preset list in the UI and adding matching root selectors in the stylesheet.

## Vercel deployment

The theme is client-side and works with Vercel's static Vite deployment. Indigo
is the default. Set `VITE_DEFAULT_THEME` to `forest`, `clay`, or `ocean` in the
customer's Vercel project only when they want another starting style. It is a
public build-time setting; changing it requires a new deployment. Returning
visitors can select a different preview, which is stored only in that browser.
No theme preference or credential is written to Turso.

The repository's `vercel.json` pins the Vite build command and `dist` output,
rewrites the server API paths before the final SPA fallback, and sends deep
client routes such as `/jobs/:slug` and `/company/dashboard` to `index.html`.
Keep API rewrites ahead of the catch-all fallback when adding routes.

### Node.js ESM function imports

Vercel runs the `api/` handlers as Node.js ESM. Keep explicit `.js` extensions
on relative imports from an API entry point, even when the source module is
TypeScript. For example, use
`import { handleCareersApi } from "../server/careers-api.js"` in `api/jobs.ts`.
TypeScript's `Bundler` module resolution maps that `.js` specifier to the
`careers-api.ts` source during local checks, while Node ESM can resolve the
emitted `.js` module in the Vercel function bundle. An extensionless relative
import can pass local Vite builds yet fail at invocation with
`ERR_MODULE_NOT_FOUND` / `FUNCTION_INVOCATION_FAILED`.

When adapting this pattern to another template, use explicit runtime extensions
for every relative import crossing into a serverless function's dependency
graph, then run typecheck/build and inspect the deployed function logs after
deployment.

## Replicate in another template

1. Identify the template's global CSS entry point and establish a base palette,
   typography pair, and shared button styles as CSS custom properties.
2. Define a small set of complete presets. Each preset should specify its accent
   palette, body/display fonts, and button shape/case/weight together.
3. Load or bundle the required fonts, then apply the font variables at the root
   and to the intended heading selectors.
4. Add a floating, collapsible theme panel in a shared public layout. Use
   descriptive labels, visible swatches, keyboard-operable buttons, and accessible
   expanded/pressed states.
5. Apply the selected preset through a root `data-theme` attribute. Persist the
   choice and panel state in browser storage, validate stored preset IDs, and
   fall back to the configured default if a stored ID is no longer supported.
6. For Vercel, configure the build-time default per project, confirm `dist` is
   the output directory, and place SPA rewrites after API rewrites.
7. Check desktop and narrow layouts, contrast, focus visibility, reduced motion,
   and all major page types so theme changes do not break forms or navigation.

Keep theme previews as presentation choices. They should not alter content,
permissions, persisted business data, or application behavior.
