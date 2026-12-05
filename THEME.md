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
   fall back to the base theme if a stored ID is no longer supported.
6. Check desktop and narrow layouts, contrast, focus visibility, reduced motion,
   and all major page types so theme changes do not break forms or navigation.

Keep theme previews as presentation choices. They should not alter content,
permissions, persisted business data, or application behavior.
