# HeadHunt — Google Stitch Prompt

> How to use: open [stitch.withgoogle.com](https://stitch.withgoogle.com/),
> log in with a Google account, set the layout to **Mobile**, keep **Standard
> mode**, then paste the prompt below. Generate once, then use follow-up
> prompts (Annotate / chat) to refine. For best results, paste the **Design
> System** section first as one prompt, then add screens one at a time.

---

## Master prompt (paste this)

```
CONTEXT
Design a mobile app UI for "HeadHunt", an on-device SEO auditing tool. A user
pastes any website URL, the phone analyzes the page locally, and the app shows
a 100-point SEO score, a letter grade, a 14-category breakdown, and
priority-ranked fix recommendations. Every successful scan is saved to a local
history list. The app is a precision instrument, not a toy: it should feel like
a surveyor's field guide or a developer tool. Copy tone is direct and technical
("Solid SEO signals present", "78/100").

Design it for a mobile screen. Keep every screen flat, warm, and readable at a
glance. Do NOT use purple, violet, blue-to-purple gradients, glassmorphism,
glows, sparkles, or generic "AI app" aesthetics.

-------------------------------------------------------------------------
DESIGN SYSTEM — apply to every screen
-------------------------------------------------------------------------
COLOR PALETTE (exact hex values, use exactly these):
- Background: #FBFBF3 (warm cream paper)
- Surface (cards, fields): #FFFFFF
- SurfaceAlt (nested cards, chips, pressed): #F3F3E7
- Stroke (borders, dividers, hairlines): #DFDFCE
- TextPrimary: #121206
- TextSecondary: #5F5F4E
- TextTertiary: #8A8A77 (placeholders, captions, disabled)
- Primary (accent): #C6BF4D (olive-gold)
- PrimaryPressed: #A9A23C
- Secondary (mint, success fills): #8EDBB6
- Accent (teal, links/info): #64C5CE
- Ok / A-tier green: #2F9E72
- Caution (D grade): #E08A2E
- Danger (F grade): #D64545

TYPOGRAPHY (three fonts):
- Display/Headings: Space Grotesk (weight 500/700)
- Body/UI: Inter (400/500/600)
- Data/Numbers/Code: JetBrains Mono (400/700) — every score, grade, count,
  latency, byte size, and URL must render in a monospace font
Sizes: Display 32, Headline 22, Title 17, Body 15, Label 13, Caption 11,
Mono-data 13, Mono-hero 40. Uppercase labels with letter-spacing for section
titles like "OVERALL SEO SCORE" and "CATEGORY BREAKDOWN".

SPACING & SHAPE:
- Spacing scale: 4/8/12/16/20/24/32
- Screen gutters: 16px sides, 20px top/bottom
- Corner radius: cards 10px, fields 8px, chips 6px, hero score card 14px.
  No pill buttons except the single primary CTA (full radius).
- Elevation: minimal shadows. Separate layers with SurfaceAlt fills and 1px
  Stroke hairlines instead of big shadows. Active/selected cards get a 1px
  primary-color left rail or outline.

ICONOGRAPHY:
- 24px outline icons, thin 1.75 stroke, rounded joins. Flat, no filled
  duotones. Acceptable glyphs: a target/reticle, a scan arrow, checkmark,
  tilde, dash, globe, clipboard, trash, chevron.

MOTION NOTE:
- Subtle 150–250ms transitions, no bounces, no springs. The scan screen uses an
  indeterminate progress bar with mono stage text (Fetching → Parsing →
  Scoring).

-------------------------------------------------------------------------
SCREEN 1 — HOME (search + history)
-------------------------------------------------------------------------
Layout, top to bottom:
1. Small brand header: a minimal target/reticle glyph icon in teal next to
   "HEADHUNT" in Space Grotesk, bold, small.
2. Search card (white surface, 8px radius, 1px Stroke border, ~56px tall):
   teal globe/clipboard icon on the left, centered placeholder text in
   TextTertiary "Paste a URL to hunt its SEO…", and on the right a scan/play
   arrow icon inside a filled Primary (#C6BF4D) rounded button with a dark
   (#22220B) glyph.
3. "HISTORY" label in mono, uppercase, TextSecondary.
4. History list of saved scans, newest first. Each row (white surface, 10px
   radius, 1px Stroke, 16px vertical padding):
   - Left: a round avatar with the host's first initial, mint (#8EDBB6) tinted
     fill, dark text.
   - Middle: host domain in Title/600 (e.g. "example.com"), below it a Caption
     timestamp in TextTertiary ("2h ago").
   - Right: grade badge in mono bold (e.g. "B+") colored by grade
     (A=green #2F9E72, B/C=olive #C6BF4D, D=orange #E08A2E, F=red #D64545),
     and below it a mono score "78/100" in TextSecondary.
   Show 4–5 rows of believable dummy data: example.com 78/100 B+,
   blog.site.org 91/100 A-, shop.store.net 54/100 C-, news.portal.io 43/100 D,
   app.dev.org 85/100 A.
5. Empty-state variant (design it as an alternate state): centered target/
   reticle outline icon, "No hunts yet" in Title, caption below "Scan your
   first URL to see its SEO health" in TextTertiary.

-------------------------------------------------------------------------
SCREEN 2 — SCANNING (loading)
-------------------------------------------------------------------------
A single centered card (white surface, 14px radius, 1px Stroke) on the cream
background:
- Top: label "ANALYZING" in mono uppercase, TextSecondary.
- Middle: an indeterminate progress bar — a 4px track in SurfaceAlt with a
  moving Primary (#C6BF4D) fill segment.
- Below: stage ticker in JetBrains Mono, one line that advances
  "Fetching →"  then "Parsing →"  then "Scoring", with completed stages shown
  with a small green check glyph.
- Optional small caption with the target URL in TextTertiary (mono).
- No buttons. No ad. Clean, calm, instrument-like.

-------------------------------------------------------------------------
SCREEN 3 — RESULT (score hero + breakdown + recommendations + ad slot)
-------------------------------------------------------------------------
Scrollable result, top to bottom:
1. Scan metadata row: target URL in mono (TextSecondary), and if redirected a
   small "Redirected ↗" chip (SurfaceAlt, mono label, teal text). Also show a
   mono caption line "HTTP 200 · 420ms · WordPress" in TextTertiary.
2. Score hero card (white surface, 14px radius, 1px Stroke):
   - Top-left: "OVERALL SEO SCORE" in mono, caption, uppercase, TextSecondary.
   - Center-left: huge mono score "78" in Mono-hero weight 700 in TextPrimary,
     with "/100" smaller in TextTertiary beside it, and a grade badge "B+"
     (mono bold, colored by grade, 1px border of the same color at 40%
     opacity).
   - Below: a 4px score bar — SurfaceAlt track, fill in the grade color at
     78% width.
   - One line summary below in Body, TextSecondary: "Solid SEO signals present.
     Primary opportunities in Title Tag and Link Structure."
3. QUICK STATS: a horizontal scrollable strip of small SurfaceAlt chips, each
   with a mono value over a Caption label: "47c / Title", "155c / Meta",
   "1 / H1", "~1.2k / Words", "12 / Images", "Yes / HTTPS", "420ms / Latency".
4. "CATEGORY BREAKDOWN" section: 14 compact rows (white surface, 10px radius,
   1px Stroke, 12px vertical padding). Each row:
   - Left: status glyph colored by result — green check for passed, olive
     tilde for partial, red dash for failed.
   - Middle: category label (Body 500) — Title Tag, Meta Description, Heading
     Structure, Canonical URL, Robots Meta, Open Graph Tags, Twitter Card,
     Structured Data, Image Optimization, Mobile Readiness, Page Performance,
     Link Structure, Security Signals, Content Quality.
   - Right: mono score "13/15" in TextPrimary.
   - Bottom of the row: a 2px progress bar (SurfaceAlt track, grade-colored
     fill at score percentage).
   Show believable dummy values, e.g. Title 13/15, Meta Description 9/12,
   Heading Structure 7/10, Canonical 5/5, Robots 3/3, Open Graph 6/8,
   Twitter Card 3/5, Structured Data 2/8, Image Optimization 6/8, Mobile 5/5,
   Performance 4/7, Link Structure 3/5, Security 4/5, Content Quality 2/4.
5. "RECOMMENDATIONS" section: stacked cards, priority-ranked. Each card
   (white surface, 10px radius, 1px Stroke) with:
   - A 4px left rail in the priority color: CRITICAL = #D64545,
     HIGH = #E08A2E, MEDIUM = #C6BF4D, LOW = #64C5CE, PASSED = #2F9E72.
   - Header: mono index "01", a small priority chip (colored label on
     SurfaceAlt), and the category label in Label uppercase.
   - Body: the issue in Body/600, the fix in Body/TextSecondary.
   - Footer: impact and effort tags as small outline chips (mono, Caption):
     "Very High · Low".
   Provide 4 example cards: (01 CRITICAL, Title Tag — "No H1 tag found on the
   page"), (02 HIGH, Open Graph — "No Open Graph tags found"), (03 MEDIUM,
   Performance — "3 render-blocking scripts in <head>"), (04 LOW, Security —
   "HSTS header not detected").
6. AD SLOT: a reserved SurfaceAlt card with a small mono caption "Sponsored"
   in TextTertiary and an empty centered rectangle placeholder for an adaptive
   banner. Only present on this screen after a successful scan.

-------------------------------------------------------------------------
SCREEN 4 — ERROR (typed failure)
-------------------------------------------------------------------------
Centered layout on cream background:
- A status icon per error class (outline, 1.75 stroke): e.g. a broken-link /
  globe glyph in Caution #E08A2E or Danger #D64545.
- Title in Headline (Space Grotesk 700), e.g. "That site blocks scanners".
- Body copy in Body, TextSecondary, e.g. "Try again, some sites need a moment."
- Primary action: a filled Primary (#C6BF4D) pill button "Retry" with dark
  text.
- Secondary action: an outlined (teal text, 1px teal border) button "Edit URL".
- No ad, no history. Simple, calm, actionable.

-------------------------------------------------------------------------
DESIGN A STATE, NOT A BROCHURE
-------------------------------------------------------------------------
Make the app feel like a working instrument: dense but legible, warm paper
background, hairline strokes, monospace numbers as the visual hero, olive-gold
used sparingly as the single dominant accent. Light theme by default. Avoid
illustrations, avoid emoji, avoid gradients, avoid rounded-everything. This is
the mobile face of a terminal tool.
```

---

## Refinement follow-up prompts

After the first generation, refine with short follow-ups, e.g.:

- "Make the score hero number use JetBrains Mono and the grade badge bordered,
  not filled."
- "Increase the contrast of the category progress bars — fill should use the
  grade color per row."
- "The history rows look too rounded; use 10px radius and add a 1px Stroke
  border instead of shadows."
- "Switch the app to a dark variant: background #121206, surfaces #1D1D13,
  text #F4F4E6, keep the same accent colors."
- "Remove any purple or gradient anywhere."
- "Make the scanning stage ticker mono and left-aligned like a terminal log."

## Tips

- Generate screens one at a time (Home first, then Result, Scanning, Error).
- Set layout to **Mobile** and stay in **Standard mode**.
- Use the **Theme** panel to lock primary `#C6BF4D`, background `#FBFBF3`, and
  radius before generating, so every screen inherits the palette.
- Numbers must render in the mono font — call that out in every follow-up if
  Stitch drifts.
- After the visuals look right, open **Interactive** mode to link Home → Scan →
  Result and add the URL-input behavior.