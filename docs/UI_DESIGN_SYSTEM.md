# GeoStudio Pro UI Design System (`docs/UI_DESIGN_SYSTEM.md`)

GeoStudio separates **Studio Workspace UI** (`app/design/tokens.ts`, `app/styles.css`) from **Documentary Composition Typography & Palette** (`src/theme/brand.ts`, `src/theme/themes.ts`).

## 1. Dual-Theme Studio Palette (`app/design/tokens.ts`)

| Token | Pro Dark (Default) | Studio Light (`[data-theme="light"]`) | Usage |
| --- | --- | --- | --- |
| `--bg` | `#101216` | `#FFFFFF` | Main shell, topbar, stage background, timeline dock |
| `--surface` | `#191C22` | `#F7F8FA` | Left resource drawer, right inspector, modals |
| `--surface-elevated` | `#22262E` | `#FFFFFF` | Property cards, inputs, selects |
| `--surface-hover` | `#2A2F3A` | `#F0F2F5` | Hover feedback across buttons & rows |
| `--border` | `#303540` | `#E6E8EC` | Hairline panel and control borders |
| `--ink` | `#F0F2F6` | `#111318` | Primary UI labels and headings |
| `--muted` | `#9CA5B5` | `#5C626C` | Secondary labels, frame readouts, hints |
| `--accent` | `#6578E8` | `#2563EB` | Interactive accent, focus rings, active timeline track |

## 2. Typography & Spacing

- **Primary UI Font**: locally bundled `@fontsource-variable/inter` (`Inter Variable`, system fallback).
- **Tabular Monospace**: `JetBrains Mono` / monospace with `font-variant-numeric: tabular-nums` for frame clocks, durations, and render queue percentages.
- **Spacing Scale**: `0, 4, 8, 12, 16, 24, 32, 48, 64` px.
- **Radii**: `6px` (`--r-sm` inputs/buttons), `8px` (`--r-md` cards/track clips), `12px` (`--r-lg` property groups/popovers), `999px` (`--r-pill` badges/CTAs).

## 3. Consistent SVG Icon Contract (`app/components/Icons.tsx`)

All studio icons share a `24x24` `viewBox`, `stroke="currentColor"`, `strokeWidth={1.75}`, `strokeLinecap="round"`, `strokeLinejoin="round"`, and `aria-hidden="true"`.

## 4. Reusable Primitives (`app/components/ui/Primitives.tsx`)

- `Button` (`default`, `ink`, `accent`, `ghost`, `danger`; `sm`/`md`; `pill`; `iconOnly`)
- `NumericScrubber` (pointer-capture horizontal drag + keyboard numeric editing via `clampScrubberValue`)
- `SliderControl`, `ColorPickerControl`
- `PropertyGroup` (collapsible inspector accordion with `aria-expanded`)
- `SegmentedTabs`, `ProgressBar`, `ToastBanner`, `EmptyState`, `LoadingState`, `ErrorState`
