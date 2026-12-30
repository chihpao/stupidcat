# DESIGN.md — Stupid Cat (Warm Analog Photo Zine)

> Replacement visual system on branch `design/editorial-zine`. Replaces the legacy scrapbook look (`#ffda50` lemon yellow, `#c6adff` lilac, `2px` heavy ink outlines, `3px 4px 0` hard offset shadows, `Arial Black`, `Consolas`, fake tape, dot grids, and sticker decorations).

## 1. Visual World & Mode

- **Direction**: Warm Analog Photo Zine with Subtle Hand-Drawn Wit（溫潤米白紙本攝影誌 × 輕量手繪幽默）.
- **Modes**:
  - `/` (Home): **Experience** — TaTa's home photographs lead; interface chrome recedes to near-zero buttons.
  - `/fun`, `/aiagent`: **Restrained Operate** — calm, legible, high-contrast paper surfaces with subtle interaction affordances.
- **Hard Content Rules**:
  - Zero visible `AI` text anywhere in the UI, `/help`, dialogs, error messages, or `backend-chatbot/persona.json`. Route path `/aiagent` remains unchanged for bookmark compatibility.
  - Zero decorative arrows (`↗`, chunky `←` / `→` text buttons, pseudo-element arrows).

## 2. Color Palette

Sampled from TaTa's natural calico/tabby home photography (soft cream sofa, dark brown-black tabby coat, warm ginger patches, olive-moss crocheted collar):

| Token | Value | Role |
|---|---|---|
| `--bg-paper` | `#F7F4EC` | Primary unbleached rice-paper background |
| `--bg-surface` | `#FBF9F4` | Elevated sheet for lightbox, dialogs, inputs, bot bubbles |
| `--bg-tint` | `#EFEAE0` | Warm linen wash for image placeholders, card backs, user bubbles |
| `--ink-primary` | `#231F1D` | Deep roasted-coffee ink (~14.8:1 contrast on `--bg-paper`) |
| `--ink-secondary` | `#5E5650` | Secondary copy and inactive nav (~6.7:1) |
| `--ink-muted` | `#6E655E` | Captions, metadata, placeholders (~5.2:1 on paper, ~4.7:1 on tint) |
| `--hairline` | `rgba(35, 31, 29, 0.13)` | Subtle structural dividers |
| `--hairline-strong` | `rgba(35, 31, 29, 0.24)` | Active/input outlines and interactive rules |
| `--accent-ginger` | `#B86535` | Caramel-tabby accent for active underlines & indicators |
| `--accent-ginger-deep` | `#964B22` | Accessible text & focus-visible ring (~5.8:1 on paper) |
| `--accent-ginger-soft` | `rgba(184, 101, 53, 0.11)` | Subtle selection and whisper highlight wash |
| `--accent-moss` | `#5B6B44` | Matched-pair confirmation (from TaTa's knitted collar) |
| `--danger` | `#9B3A32` | Destructive action text (e.g., clear chat history) |

## 3. Typography

- **Display / Editorial Serif**: `'Instrument Serif', 'Noto Serif TC', 'Songti TC', Georgia, serif`
  - Hero title (`Stupid Cat`): `clamp(3.6rem, 7.6vw, 6rem)`, weight `400`, line-height `0.94`, letter-spacing `-0.025em`.
  - Section & page headings: `clamp(1.75rem, 3vw, 2.5rem)`, weight `400`–`600`, `text-wrap: balance`.
- **Body / UI Sans**: `'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', system-ui, sans-serif`
  - Body text: `1rem` (`16px`), line-height `1.7`, measure ≤ `70ch`, `text-wrap: pretty`.
  - Captions / metadata: `0.875rem`, line-height `1.5`.
- **Numerals**: `font-variant-numeric: tabular-nums` on years, lightbox counters, move counters, and draft meters.

## 4. Layout & Rhythm

- **Container**: `width: min(1240px, 90%)`, centered with generous vertical breathing room.
- **Navigation**: Single minimal editorial masthead (`NavBarCat01.png` blended via `mix-blend-mode: multiply` + `Stupid Cat` wordmark + three plain text links: 隨機樂趣, 小保聊天, 部落格).
- **Home Gallery**: 12-column editorial spread showcasing all 10 TaTa photographs (`album[0]` in the hero, `album[1..9]` in natural reading order matching lightbox stepping). Spread rhythm: pair (02/03) → pair bottom-aligned (04/05) → annotated plate 06 (photo + caption set large in the display serif beside it) → full-width centerfold 07 → staggered pair (08/09) → mirrored annotated plate 10. Followed by the 5-column chronological Growth Diary (`2021–2025`).
- **Plate numbers**: every caption starts with its plate number (`01`–`10`, Instrument Serif italic, `--accent-ginger-deep`, tabular numerals). The numbers are the same sequence the lightbox counter shows, so they carry information, not decoration. This is the main place the ginger accent appears on Home.
- **Mobile (≤760px)**: the gallery becomes a 6-column grid with narrow/wide alternation (squares inset, 08/09 side by side, 07 full-bleed to the viewport edge); annotated plates fall back to normal captions. The Growth Diary becomes a horizontally swipeable, scroll-snapped film strip so no year is orphaned.
- **Fun index (`/fun`)**: a contents page — large display-serif rows (title left, hint right, hairline rules) beside a 4:5 TaTa print; collapses to a single column with the print below on mobile. Category pages keep the quiet tabs + grid.
- **Footer**: Quiet hairline colophon with copyright on the left and three monochrome fine-line social icon links (Spotify, LinkedIn, Instagram) on the right.

## 5. Hand-Drawn Wit & Motion

- `public/NavBarCat01.png` stays as the clean seated cat brand mark.
- `src/styles/tata-doodle.svg` and the chatroom `Avatar` are refined monochrome fine-nib ink linework (`fill="none"`, zero saturated patches).
- Motion answers user interaction only (`transform`, `opacity`, `border-color`, `color`, `background-color` listed explicitly — never `transition: all`), with one exception: the single authored page-load moment on Home, where the hero print "develops" (clip-path unroll from the top + a warm washed-out sepia cast settling into the real photo, ~1.2–1.9s expo-out) while the hero copy settles in a short stagger. It only runs under `prefers-reduced-motion: no-preference`. Full `@media (prefers-reduced-motion: reduce)` support.

## 6. Refused Habits

- No eyebrow/kicker labels above headings.
- No hard offset shadows or `2px` heavy ink outlines.
- No striped tape, dotted backgrounds, or sticker-style hover rotations.
- No decorative `↗` arrows or bulky text arrow buttons.
- No card walls wrapping every photo or link.
