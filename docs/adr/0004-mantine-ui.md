# ADR 0004: Mantine as the Frontend UI Layer

## Status

Accepted

## Context

The frontend hand-rolled every UI element with native HTML and CSS Modules: 16 stylesheets, about 2,560 lines.
The same button, card, form-field, modal and loading/error blocks were copy-pasted between pages (two 410-line
page stylesheets were byte-identical). The custom modals had no focus trap, no Escape handling and, with one
exception, no dialog semantics. Confirmations and errors used the browser's `confirm()` and `alert()`.

`docs/architecture.md` had left the styling choice open ("CSS Modules or Tailwind CSS — decision deferred").

We want a maintained component library to supply behaviour and accessibility, without changing how the app
looks: the whisky-brown / gold / cream palette, Georgia headings and the general layout stay.

## Decisions

### Mantine 8 on React 18

The UI uses `@mantine/core` (with `@mantine/hooks`), `@mantine/modals` and `@mantine/notifications`, all `^8.3`.
Mantine 9 requires React 19.2+; the app is on React 18.3 and a React upgrade is a separate piece of work, so
Mantine 8 is the target. Moving to Mantine 9 later is expected to be mostly mechanical.

### The palette lives in one theme file

`frontend/src/theme.ts` holds the palette that used to be CSS custom properties in `index.css`:

- `whisky` is the primary colour. Mantine fills with shade 6 and hovers with shade 7, so `#8B4513` and
  `#6B3410` sit at those indices and existing hover colours are unchanged.
- `gold` carries the secondary `#D4A853`.
- `gray` is overridden with warm neutrals. Mantine draws borders, placeholders and dimmed text from `gray`, so
  this keeps them in the brown family (`#E8D5C4` borders, `#6B5B52` muted text) without per-component styling.
- `red` shade 6 is the existing error red `#DC2626`.
- Headings use the Georgia stack, body text the system stack, default radius is 8px and the two shadows are
  the previous `--shadow` / `--shadow-lg`.

The one remaining CSS Module (`hoverCard.module.css`, a hover shadow) and any future one must reference `--mantine-*` variables, not its own colour values.

### Native `confirm()` / `alert()` are replaced

`frontend/src/lib/confirm.ts` exposes `confirmAction(message, onConfirm)`, a thin wrapper over
`modals.openConfirmModal` with translated labels. Errors that used `alert()` are shown with
`notifications.show({ color: 'red', message })`.

### What was deliberately left out

- **Dark mode.** The app had none; the provider stays on the light scheme.
- **`postcss-preset-mantine`.** It is only needed for Mantine mixins in our own CSS, and almost no custom CSS
  remains. No PostCSS config is added.
- **`AppShell`.** Its header and footer are fixed-position; the app has a sticky header and an in-flow footer.
  `Layout` composes `Container` / `Group` directly.
- **`@mantine/form`, `@mantine/dates`, an icon library.** Forms keep `useState` and their existing validation,
  date fields stay native `type="date"`, number fields stay native `type="number"` (the form state already
  holds the values in that shape), and icons stay emoji.

### Testing

`frontend/src/test/renderWithProviders.tsx` wraps tests in the same three providers with `env="test"`, which
disables Mantine transitions and portals so dialogs open and close synchronously. `frontend/src/test/setup.ts`
adds the jsdom shims Mantine needs (`ResizeObserver`, `scrollIntoView`, a `getComputedStyle` passthrough) and
clears the global notification store after each test.

Tests keep querying by role, label and text. Where a test depended on a CSS class name (the 0–10 score picker's
`selected` class) it now asserts `aria-pressed`, which is also what assistive technology sees.
