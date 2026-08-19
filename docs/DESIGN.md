# HeadHunt — Design System

> Visual identity for the HeadHunt Android app. Warm-paper light theme with an
> olive-gold core, mint and teal accents — modern techy, deliberately **not**
> the generic purple-gradient "AI" look.

---

## 1. Design Principles

1. **Instrument, not wizard.** The app reads like a precision instrument —
   dense, legible, data-forward. It should feel like a developer tool that
   happens to be an app.
2. **Signal over decoration.** One dominant accent (olive-gold `#C6BF4D`) used
   sparingly. Everything else recedes.
3. **Light-first, warm paper.** The cream background (`#FBFBF3`) is the
   identity — like a well-worn field manual or surveyor's sheet. Dark mode is a
   courtesy, not the default.
4. **Zero generic AI aesthetics.** No purple/violet gradients, no glassmorphism
   glows, no sparkle sparkles. Flat surfaces, hairline strokes, and a crisp
   editorial contrast — a "field instrument" feel.
5. **Numbers are typography.** Scores, stats, and latency read in monospace —
   they are the star of the app.

---

## 2. Brand Personality

- **Voice:** direct, technical, confident. "Solid SEO signals present."
- **Feels like:** a precision instrument, a surveyor's field-guide, a
  targeting reticle 🎯.
- **Avoids:** soft rounded everything, pastel gradients, emoji-driven copy,
  "delightful" confetti.

---

## 3. Color Palette — "Headhunt Signal"

Warm-paper palette built on a cream background (`#FBFBF3`) with an olive-gold
primary, a mint secondary, and a teal accent. All ratios meet WCAG AA for their
text usage.

### 3.1 Core tokens

| Token | Hex | Usage |
|-------|-----|-------|
| `Text` | `#121206` | Warm near-black — all primary text |
| `Background` | `#FBFBF3` | App background — warm cream paper |
| `Primary` | `#C6BF4D` | Olive-gold — main accent, CTA, active states |
| `Secondary` | `#8EDBB6` | Mint — success, positive fills |
| `Accent` | `#64C5CE` | Teal — links, info hints, secondary controls |

### 3.2 Base surfaces (derived)

| Token | Hex | Usage | Contrast vs Text |
|-------|-----|-------|------------------|
| `Bg`        | `#FBFBF3` | App background — warm cream | — |
| `Surface`   | `#FFFFFF` | Cards, search field, history rows | — |
| `SurfaceAlt`| `#F3F3E7` | Nested cards, pressed states | — |
| `Stroke`    | `#DFDFCE` | Borders, dividers, outline fields | — |
| `Overlay`   | `#121206` @ 40% | Scrim behind ad/overlays | — |

### 3.3 Accent variants (use sparingly)

| Token | Hex | Usage |
|-------|-----|-------|
| `Primary` | `#C6BF4D` | CTA, active states, score bar, focus ring, B–C grade |
| `PrimaryPressed` | `#A9A23C` | Pressed / emphasis under primary |
| `OnPrimary` | `#22220B` | Text/icons *on* primary |
| `Secondary` | `#8EDBB6` | Success fills, positive chips |
| `OnSecondary` | `#103D2B` | Text/icons *on* secondary |
| `Accent` | `#64C5CE` | Links, info hints, "scanned by engine" tags |
| `AccentPressed` | `#4FA9B3` | Secondary link pressed |
| `OnAccent` | `#053A40` | Text/icons *on* accent |

### 3.4 Status & grade scale

| Token | Hex | Meaning |
|-------|-----|---------|
| `Ok` / A-tier | `#2F9E72` | A+, A, A- (excellent) — deepened mint for text contrast |
| `Warn` / B–C | `#C6BF4D` | B+, B, B-, C+, C, C- (the primary olive-gold) |
| `Caution` | `#E08A2E` | D (poor) |
| `Danger` | `#D64545` | F (critical) |

Recommendation priority chips map directly:

| Priority | Color |
|----------|-------|
| CRITICAL | `#D64545` (danger) |
| HIGH | `#E08A2E` (caution) |
| MEDIUM | `#C6BF4D` (warn / primary) |
| LOW | `#64C5CE` (accent) |
| PASSED | `#2F9E72` (ok) |

### 3.5 Text

| Token | Hex | Usage |
|-------|-----|-------|
| `TextPrimary` | `#121206` | Headlines, primary copy |
| `TextSecondary` | `#5F5F4E` | Body, labels, meta |
| `TextTertiary` | `#8A8A77` | Placeholders, disabled, captions |
| `OnBg` inverse | `#FBFBF3` | Text on dark/bright chips |

### 3.6 Why this doesn't look "AI-ish"

- No **purple/violet** (the AI-product cliché) anywhere in the palette.
- No **blue-to-purple gradients**; surfaces are flat warm paper with hairline
  strokes.
- The core color is **olive-gold**, not neon-purple — it reads like vintage
  lab equipment, surveyor's tooling, or an instrument panel. The mint
  (`#8EDBB6`) and teal (`#64C5CE`) are organic and editorial, an honest
  extension of HeadHunt-CLI's tool-like character, not a pretender.

### 3.7 Dark mode (courtesy, kept minimal)

| Token | Hex |
|-------|-----|
| Bg | `#121206` |
| Surface | `#1D1D13` |
| SurfaceAlt | `#262618` |
| Stroke | `#34342A` |
| TextPrimary | `#F4F4E6` |
| TextSecondary | `#B0B09A` |
| TextTertiary | `#7C7C68` |
| Primary | `#C6BF4D` |
| Secondary | `#8EDBB6` |
| Accent | `#64C5CE` |
| Ok / A-tier | `#4CC98E` |
| Warn / B–C | `#D4CC5E` |
| Caution | `#FF9A4D` |
| Danger | `#FF6B6B` |

---

## 4. Typography — Font Pair

| Role | Font | Weight | Usage |
|------|------|--------|-------|
| Display / Headings | **Space Grotesk** | 500 / 700 | H1 "SEO Health", section titles, big grade numeral labels |
| Body / UI | **Inter** | 400 / 500 / 600 | Paragraphs, labels, buttons, history rows |
| Data / Numeric / Code | **JetBrains Mono** | 400 / 700 | Score, grade, latency, counts, URLs, technical values |

**Why this pair:** Space Grotesk gives a geometric, engineered headline feel
(slightly techy, not playful). Inter keeps dense UI legible at small sizes.
JetBrains Mono anchors everything data-related — scores, milliseconds, byte
counts — so numbers read like instrument readouts. Together they read "modern
dev tool", which is the exact vibe.

**Sizing scale (sp):**

| Token | Size | Line | Usage |
|-------|------|------|-------|
| Display | 32 | 36 | Page hero (in result state) |
| Headline | 22 | 26 | Section titles |
| Title | 17 | 22 | Card titles, row titles |
| Body | 15 | 21 | Main copy, descriptions |
| Label | 13 | 16 | Field labels, chip text, captions |
| Caption | 11 | 14 | Timestamps, tertiary meta |
| Mono-data | 13 | 16 | Score numerals, stats |
| Mono-hero | 40 | 44 | Big 78/100 score |

---

## 5. Spacing, Shape & Elevation

- **Spacing scale (dp):** 4 / 8 / 12 / 16 / 20 / 24 / 32.
- **Screen gutters:** 16dp sides, 20dp top/bottom.
- **Corner radius:** cards **10dp**, fields **8dp**, chips **6dp**; hero score
  card **14dp**. Sharp-ish, tool-like — no pill buttons except the primary CTA
  (full radius).
- **Elevation:** shadows minimal; separation via `SurfaceAlt` + hairline
  `Stroke` (1dp) rather than big shadows. Selected/active cards get a 1dp
  primary-color left rail or outline.

---

## 6. Component Specs

### 6.1 Search bar (home hero)
- Surface card, 56dp tall, `Stroke` border, focus → `Primary` 1dp border + soft
  primary glow (alpha 12%).
- Icons: scan/play icon (→) on the right, `Primary` fill, `OnPrimary` glyph.
- Placeholder: `Paste a URL to hunt its SEO…` in `TextTertiary`.
- Left: globe/paste icon in `Accent` (teal).

### 6.2 Score hero (result state)
- Card `Surface` with 1dp `Stroke`; top-left small label `OVERALL SEO SCORE`
  (JetBrains Mono, caption, `TextSecondary`).
- Big readout: **`78`** (Mono-hero, 700) over `/100` (body, tertiary) + grade
  badge `B+` (Label, bold, grade color, 2dp border of same color @ 40%).
- Score bar: 4dp track in `SurfaceAlt`, fill in grade color, width = score %.
- One-line summary under it (Body, `TextSecondary`).

### 6.3 Category breakdown
- List of 14 rows: category label (Body), right-aligned `13/15` (Mono-data),
  thin 2dp progress bar per row (grade-colored fill, `SurfaceAlt` track).
- Row status glyph: `✓` passed (ok / mint `#2F9E72`), `~` partial (primary
  `#C6BF4D`), `—` failed/na (danger/tertiary), echoing the CLI's `✓ / ~`
  language.
- Full-width row → tap expands to show the raw score justification.

### 6.4 Quick stats strip
- Horizontal scroller of stat chips: each a small `SurfaceAlt` card with
  Mono-data value + Caption label: Title `47c`, Meta `155c`, H1 `1`, Words
  `~1.2k`, Images `12`, HTTPS `Yes`, Latency `420ms`.

### 6.5 Recommendation cards
- Stack of priority-ranked cards. Left rail = priority color (4dp).
- Header: `01` (Mono, tertiary) · priority chip · category label (Label).
- Body: Issue (Body, 600) + Fix (Body, `TextSecondary`).
- Impact / Effort tags at bottom (Caption, chip outline): `Very High`, `Low`.
- Card opens a bottom sheet with the full fix text when truncated.

### 6.6 History list (home)
- Rows: host (Title, 600), grade badge (Mono), score chip `78/100` (Mono-data),
  relative timestamp (Caption, tertiary), host initial in a `Secondary`-tinted
  avatar.
- Swipe to delete; long-press → menu (delete / clear all).
- Re-tap row → instantly renders from saved JSON (no re-scan).

### 6.7 Ad host
- Reserved `SurfaceAlt` card with `Sponsored` caption label; adaptive banner
  unit centered. Only rendered on the result state after a successful scan.

### 6.8 States
| State | Treatment |
|-------|-----------|
| Empty home | Centered reticle glyph 🎯 (vector) + `No hunts yet` + hint caption |
| Loading | Scan progress card: pulsing `Primary` bar + stage ticker (`Fetching → Parsing → Scoring` in Mono) |
| Error | Icon per error class + title + copy + `Retry` (primary) + `Edit URL` (accent) |
| Offline | Full-screen banner + retry |

---

## 7. Motion

- **Duration:** 150ms micro-interactions, 250ms state transitions.
- **Curves:** standard decelerate for reveals; linear for the scan progress bar.
- **Scan feel:** indeterminate bar + stage text advancing in Mono
  (`Fetched ✓ / Parsing…`). Conveys "a real engine is working".
- **Result reveal:** score number counts up (800ms, eased), category rows
  stagger in 40ms. No bounces, no springs — keeps the instrument feel.

---

## 8. Iconography

- **Style:** 24dp outline icons, 1.75 stroke, rounded joins (Material-default
  icons are fine, bundled as an icon font or SVGs). No filled/duotone icons for primary actions.
- **Only decorative glyphs:** reticle/target for branding, `✓/~/—` status
  glyphs, scan arrow. No emojis in UI copy.

---

## 9. Accessibility

- **Contrast:** all body text ≥ 4.5:1 (see tokens); grade colors used *with*
  shape/label, never color-only (grade always includes letter + bar).
- **Touch targets:** ≥ 48dp.
- **Dynamic type:** all sizes are `sp`, layouts use `FontScale`-safe constraints.
- **TalkBack:** content descriptions on score ring, grade badge, ad slot
  (`"Advertisement"`), and icon-only buttons.
- **Motion safety:** respect `reduceMotion`; skip count-up animation.
- **Reduced translucency:** glow effects degrade to flat borders.

---

## 10. Theming Implementation Notes (React Native)

- A single theme object (`src/theme/`) maps the tokens above: `colors.ts`
  (light + dark variants), `typography.ts` (the three font families), and
  `spacing.ts`/`shadows.ts`. Exposed to components via a React `ThemeProvider`
  + `useTheme()` hook.
- Fonts (**Space Grotesk**, **Inter**, **JetBrains Mono**) are bundled with
  `expo-font` so rendering is identical on every device — Google Fonts
  download is optional and not relied upon.
- No heavy UI kit: components are plain `View`/`Text`/`Pressable` with
  `StyleSheet.create` referencing semantic tokens, never raw hex values.
- `useColorScheme()` (React Native) drives the light/dark variants; light
  (warm paper) stays the default.