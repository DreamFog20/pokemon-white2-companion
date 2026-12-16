# Unova Tactical Dex — Design System Master (`MASTER.md`)

Generated following **UI/UX Pro Max** guidelines (`Dark Mode OLED` + `Data-Dense Bento Dashboard` + `HUD / Tactical Precision`).

## 1. Visual Identity & Aesthetic Direction
- **Product:** Pokémon White 2 Tactical Companion (Web App + Side-Dock Companion for DSi / Emulators).
- **Signature Theme:** White Kyurem / Unova Tactical HUD — crisp glacial cyan (`#38BDF8`) and subtle ember gold (`#F59E0B`) on deep obsidian slate (`#060A14`), paired with a high-contrast Swiss Editorial Light Mode (`#F4F7FB` canvas / `#FFFFFF` cards).
- **Anti-Patterns Avoided:**
  - Zero emojis used as structural UI icons (replaced 100% by consistent 1.75px stroke inline SVGs).
  - Zero generic AI purple/pink gradients.
  - Zero layout-shifting animations; `prefers-reduced-motion` respected globally.
  - Color is never the sole indicator of state (always paired with icon + text label).

## 2. Typography Pairing (Vietnamese-Complete Google Fonts)
- **Heading Font:** `Space Grotesk` (weights 600–700, `text-wrap: balance`).
- **Body Font:** `IBM Plex Sans` (weights 400–600, full Vietnamese diacritics, 1.5 line-height).
- **Data / Monospace Font:** `JetBrains Mono` (`font-variant-numeric: tabular-nums` for levels, IVs, base stats, BST, multipliers, badges).

## 3. Semantic Color Tokens & Contrast (WCAG AA >= 4.5:1)
| Role | Dark Mode | Light Mode |
| :--- | :--- | :--- |
| Canvas (`--bg-canvas`) | `#060A14` | `#F1F5F9` |
| Surface (`--bg-surface`) | `#0C1322` | `#FFFFFF` |
| Elevated Card (`--bg-card`) | `#111B2E` | `#FFFFFF` |
| Input / Well (`--bg-well`) | `#090F1C` | `#F8FAFC` |
| Primary Ink (`--ink-primary`) | `#F1F5F9` (>15:1) | `#0F172A` (>15:1) |
| Secondary Ink (`--ink-secondary`) | `#CBD5E1` (>10:1) | `#334155` (>10:1) |
| Muted Ink (`--ink-muted`) | `#94A3B8` (>6.2:1) | `#475569` (>6.5:1) |
| Border (`--border-subtle`) | `#1E2E4A` | `#CBD5E1` |
| Accent (`--accent`) | `#38BDF8` (8.18:1 AAA) | `#0369A1` (5.93:1 AA) |
| Accent Emphasis (`--accent-solid`) | `#0369A1` (5.93:1 AA) | `#075985` (7.5:1 AAA) |
| Positive (`--status-good`) | `#22C55E` | `#15803D` |
| Warning (`--status-warn`) | `#F59E0B` | `#B45309` |
| Danger (`--status-danger`) | `#EF4444` | `#B91C1C` |

## 4. Spacing, Elevation & Motion Scale
- **Spacing Rhythm (4/8px):** `4px`, `8px`, `12px`, `16px`, `20px`, `24px`.
- **Radius:** `--radius-sm: 8px`, `--radius-md: 12px`, `--radius-lg: 16px`, `--radius-pill: 999px`.
- **Z-Index Layers:** Base `0`, Sticky Header `40`, Sticky Nav `35`, Dropdowns `60`, Toast `100`.
- **Motion:** Fast press/hover `120ms ease-out`, Panel/Tab reveal `180ms cubic-bezier(0.22, 1, 0.36, 1)`. Zero layout-reflow transitions.

## 5. Accessibility & Interaction Contract
- Skip-to-content link + keyboard shortcuts (`1–4` switch tabs, `/` quick search, `Esc` dismiss dropdown).
- 2px high-contrast `:focus-visible` ring + `scroll-margin-top: 120px` so sticky headers never obscure focus.
- Full `role="tablist"` / `role="tab"` / `aria-selected`, `aria-live="polite"` toast notifications, and `aria-hidden="true"` on decorative icons.
- Responsive breakpoints: `375px` (mobile / compact emulator dock), `768px`, `1024px`, `1440px`.
