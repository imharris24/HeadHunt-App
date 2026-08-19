<div align="center">

# HeadHunt — On-Device SEO Hunter

Paste a URL, get a full SEO health audit in seconds — computed entirely on your phone.

![Expo](https://img.shields.io/badge/React%20Native-Expo-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

**No account · No backend · No telemetry.** The analysis is a deterministic,
transparent rule engine — fast, private, and free to run.

</div>

---

## What it does

| | |
|---|---|
| 🔍 | 100-point SEO score + letter grade (`A+` … `F`) |
| 📊 | 14 weighted category breakdown (Title Tag → Content Quality) |
| 🎯 | Priority-ranked recommendations (`CRITICAL` → `LOW`) with impact & effort |
| ⚡ | Quick-stats strip — title length, meta, H1, word count, images, HTTPS, latency |
| 🕓 | Local history with instant re-open (`expo-sqlite`) |
| 📣 | One frequency-capped ad per **successful** scan (`react-native-google-mobile-ads`) |
| 🔗 | Deep links (`headhunt://…`) + share-sheet entry |

The analysis engine is a faithful port of
[`HeadHunt-CLI`](https://github.com/imharris24/HeadHunt-CLI), which lives in
[`cli-code/`](cli-code). The app and the CLI always report **the same score for
the same page** — verified by golden-file tests (see [Step 7](#step-7--golden-parity-tests-against-the-cli)).

## Tech stack

React Native (Expo SDK) · TypeScript (strict) · `react-native-webview` ·
`expo-sqlite` · Zustand · Jest · EAS Build

## Documentation

| File | Covers |
|------|--------|
| [`docs/PROJECT_OVERVIEW.md`](docs/PROJECT_OVERVIEW.md) | Product goals, decisions, roadmap |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | System design, layers, data flow, risk register |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Visual identity, palette, typography, components |
| [`docs/ROUTES.md`](docs/ROUTES.md) | Screen states, deep links, scan state machine |
| [`docs/SYSTEM_FEATURES.md`](docs/SYSTEM_FEATURES.md) | Functional requirements, edge cases, error matrix |
| [`docs/STITCH_PROMPT.md`](docs/STITCH_PROMPT.md) | The prompt to generate the UI in Google Stitch |

## Repository layout

```
.
├── docs/          Product & engineering specs (source of truth for behavior)
├── cli-code/      The Node.js CLI — cli-code/src/scraper.js is the analysis engine
└── <app files>    The Expo app you build below (app.json, App.tsx, src/, …)
```

---

# Build the app from scratch

Every step ends with a **✅ Check** — a command with its expected output or a
concrete on-screen criterion. Tick the box when the check passes. If a check
fails, don't move on; the next step depends on it.

> **One-time setup:** you'll need **Node.js 20+** (LTS) and Git. For native
> builds you also need Android Studio (Android) and/or Xcode (macOS, iOS).
> Quick testing works in the **Expo Go** app until [Step 15](#step-15--monetization-ads),
> which needs a development build.

- [ ] **Step 1 — Scaffold the Expo app**
- [ ] **Step 2 — Install core dependencies**
- [ ] **Step 3 — Design tokens & fonts**
- [ ] **Step 4 — Domain models & URL validation**
- [ ] **Step 5 — Engine: DOM extractor (`seo-extractor.js`)**
- [ ] **Step 6 — Engine: TypeScript scorer (`seoScorer.ts`)**
- [ ] **Step 7 — Golden parity tests against the CLI**
- [ ] **Step 8 — Scan state machine (store)**
- [ ] **Step 9 — Acquisition: hidden WebView fetcher**
- [ ] **Step 10 — Persistence: `expo-sqlite`**
- [ ] **Step 11 — Home screen**
- [ ] **Step 12 — Scanning screen**
- [ ] **Step 13 — Result screen**
- [ ] **Step 14 — Error screen**
- [ ] **Step 15 — Monetization (ads)**
- [ ] **Step 16 — Deep links & share**
- [ ] **Step 17 — Quality gate (lint · typecheck · test · doctor)**
- [ ] **Step 18 — Build & ship (EAS)**

---

## Step 1 — Scaffold the Expo app

Run from the repo root:

```bash
npx create-expo-app@latest . --template blank-typescript
```

This generates `app.json`, `App.tsx`, `index.ts`, `package.json`,
`tsconfig.json`, `assets/` and `.gitignore`.

> The repo already contains `docs/` and `cli-code/`, which don't collide with
> the template. If `create-expo-app` refuses a non-empty directory, scaffold to
> a temp folder (`npx create-expo-app@latest tmp-app --template blank-typescript`)
> and move the generated files into the repo root.

✅ **Check**

```bash
ls app.json App.tsx package.json tsconfig.json index.ts   # all present
npx tsc --noEmit                                          # exit code 0, no output
npx expo start                                            # Metro boots, shows a QR code
```

Open the QR in the **Expo Go** app → the default template screen renders.

## Step 2 — Install core dependencies

```bash
npx expo install expo-font expo-sqlite expo-linking @react-native-async-storage/async-storage react-native-webview
npm install zustand
```

`npx expo install` pins SDK-compatible versions for you.

✅ **Check**

```bash
npx expo-doctor    # "Didn't find any issues with the project"
```

## Step 3 — Design tokens & fonts

1. Create the theme from [`docs/DESIGN.md`](docs/DESIGN.md) §3–§5:

   - `src/theme/colors.ts` — all hex tokens (light + dark): `bg #FBFBF3`,
     `primary #C6BF4D`, `secondary #8EDBB6`, `accent #64C5CE`, text levels,
     grade colors (ok/warn/caution/danger).
   - `src/theme/typography.ts` — font families + sizes (Display 32, Headline 22,
     Title 17, Body 15, Label 13, Caption 11, Mono-data 13, Mono-hero 40).
   - `src/theme/spacing.ts` — `4/8/12/16/20/24/32` and radii
     (cards 10, fields 8, chips 6, hero 14).
   - `src/theme/index.ts` — exports a `ThemeProvider` + `useTheme()`.

2. Bundle the fonts via `expo-font` (identical rendering on every device):

```bash
npx expo install expo-font @expo-google-fonts/space-grotesk @expo-google-fonts/inter @expo-google-fonts/jetbrains-mono
```

```tsx
// App.tsx
import { useFonts } from 'expo-font';
import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { JetBrainsMono_400Regular, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';

const [loaded] = useFonts({
  'SpaceGrotesk-500': SpaceGrotesk_500Medium,
  'SpaceGrotesk-700': SpaceGrotesk_700Bold,
  'Inter-400': Inter_400Regular,
  'Inter-500': Inter_500Medium,
  'Inter-600': Inter_600SemiBold,
  'JetBrainsMono-400': JetBrainsMono_400Regular,
  'JetBrainsMono-700': JetBrainsMono_700Bold,
});
if (!loaded) return null;
```

✅ **Check**

```bash
npx tsc --noEmit   # exit 0
```

On screen: the app background is warm cream `#FBFBF3`, and a heading styled
`fontFamily: 'SpaceGrotesk-700'` renders in Space Grotesk (not the system font).

## Step 4 — Domain models & URL validation

1. `src/domain/model/types.ts` — `Report`, `CategoryScore`,
   `Recommendation`, `QuickStats`, and the `ScanUiState` union
   (`Idle | Validating | Loading | Extracting | Scoring | Success | Error`).
   Match the Snapshot/Report contract in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) §6.3.
2. `src/domain/validate/validateUrl.ts` — implement every rule in
   [`docs/SYSTEM_FEATURES.md`](docs/SYSTEM_FEATURES.md) §3: trim, prepend
   `https://` when missing, reject non-`http(s)` schemes, IDN → punycode,
   reject `> 2048` chars, allow `localhost`/private IPs with a note.
3. Set up Jest:

```bash
npx expo install jest-expo jest @types/jest -- --save-dev
```

Add to `package.json`:

```json
{
  "scripts": { "test": "jest" },
  "jest": { "preset": "jest-expo" }
}
```

4. `src/domain/validate/validateUrl.test.ts` — table tests for each rule
   (`example.com` → `https://example.com`, `ftp://x` → rejected, ` data:` →
   rejected, `about:blank` → rejected, IDN → punycode).

✅ **Check**

```bash
npm test          # all validateUrl table cases pass
npx tsc --noEmit  # exit 0
```

## Step 5 — Engine: DOM extractor (`seo-extractor.js`)

Create `src/engine/seo-extractor.js` — a **direct DOM port** of the CLI's
extractors in [`cli-code/src/scraper.js`](cli-code/src/scraper.js)
(`extractBasicMetadata`, `extractOpenGraphMetadata`, `extractTwitterMetadata`,
`extractSchemaMetadata`, `extractTechnicalMetadata`, `extractHeadings`,
`extractImages`, `extractLinks`, `extractContentMetadata`,
`extractPerformanceMetrics`).

- Export a single function `extractSnapshot(doc, url)` returning the compact
  **Snapshot JSON** defined in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) §6.3.
- Apply the payload caps from §6.4: **2,000 links / 500 images**, refuse
  extraction above ~5 MB.
- Use the same truncation limits as the CLI (`src ≤ 300`, `text ≤ 100`, …) so
  numbers match.
- The cheerio→DOM mapping table in §6.2 shows each selector translation.

✅ **Check** — add `src/engine/seo-extractor.test.js` (jsdom):

```js
/** @jest-environment jsdom */
```

Load a tiny fixture HTML, call `extractSnapshot(document, url)`, and assert the
snapshot has the expected shape (title, meta description, h1 count, image alt
coverage). `npm test` → green.

## Step 6 — Engine: TypeScript scorer (`seoScorer.ts`)

Port the scoring half of the engine (this is the "pure logic" the app must
never drift from):

- `src/domain/score/grade.ts` — `computeGrade` (boundaries from
  `docs/SYSTEM_FEATURES.md` §FR-2.2a: `≥90 A+ … <40 F`).
- `src/domain/score/seoScorer.ts` — `computeScores` for all **14 categories**
  with the exact weights from [`cli-code/src/constants.js`](cli-code/src/constants.js)
  (`SCORE_WEIGHTS`), plus `computeSummary` and `generateRecommendations`.
- Mirror `cli-code/src/scraper.js:computeScores` **line-for-line** — same
  branches, same thresholds, same recommendation copy.

✅ **Check**

```bash
npx tsc --noEmit
```

Add `src/domain/score/seoScorer.test.ts` asserting grade boundaries
(90→A+, 85→A, 80→A-, 75→B+, 40→D, 39→F) and a couple of score cases.
`npm test` → green.

## Step 7 — Golden parity tests against the CLI

Prove app == CLI by running the real CLI and asserting your scorer matches.

1. Make sure the CLI runs:

```bash
cd cli-code && npm install
node headhunt.js --score-only https://example.com
# → Score: 78/100  Grade: B+
```

2. Generate fixtures:

```bash
mkdir -p ../src/__fixtures__/cli
node headhunt.js --json https://example.com > ../src/__fixtures__/cli/example.com.json
node headhunt.js --json https://en.wikipedia.org/wiki/SEO > ../src/__fixtures__/cli/wikipedia.json
cd ..
```

3. `src/domain/score/seoScorer.parity.test.ts` — for each fixture, feed its
   `seo` snapshot into your `seoScorer.ts` and assert:
   `overallScore`, `grade`, `summary`, and recommendation
   `priority/category` order are **identical** to the fixture.

✅ **Check**

```bash
npm test    # parity suite green: score/grade/recs match the CLI for every fixture
```

## Step 8 — Scan state machine (store)

Create `src/store/scanStore.ts` (Zustand) implementing the state machine in
[`docs/ROUTES.md`](docs/ROUTES.md) §3:

`Idle → Validating → Preflight → Loading → Extracting → Scoring → Success | Error`

- `Success` is the **only** terminal state that persists and triggers an ad.
- Single in-flight scan: submitting while `Loading` is ignored.
- A `cancel()` returns to `Idle` and aborts the fetch (see Step 9).
- `src/hooks/useScan.ts` — thin React binding.

✅ **Check** — `src/store/scanStore.test.ts` with `act()`:
`Idle → Loading → Success`, `Loading → Error`, and `Loading → Idle` on cancel.
`npm test` → green.

## Step 9 — Acquisition: hidden WebView fetcher

Create the acquisition layer per [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) §5:

- `src/data/source/web/webViewFetcher.tsx` — a hidden `react-native-webview`:
  - 30s hard timeout (matches CLI `timeout: 30000`);
  - on `onLoadEnd` (plus a settle delay when `__next`/`__nuxt` markers are
    detected) inject `seo-extractor.js` and call `extractSnapshot`;
  - the result is sent back via `window.ReactNativeWebView.postMessage(JSON.stringify(snapshot))`.
- `src/data/source/web/jsExtractor.ts` — injection + `message` handler that
  validates the origin and parses the snapshot.
- **Preflight** — `fetch(url, { method: 'HEAD', signal })` with a 5s
  `AbortController` budget; fails fast on dead hosts.
- Wire it into the scan store: `Preflight → Loading → Extracting → Scoring`.
- In `app.json`, allow scanning `http://` targets (with the app's cleartext
  warning chip):

```json
{
  "expo": {
    "android": { "usesCleartextTraffic": true }
  }
}
```

✅ **Check** — in Expo Go: enter `https://example.com` → the stage ticker
advances `Fetching → Parsing → Scoring` and the result screen appears. Kill the
network (airplane mode) and scan → the preflight fails fast with an offline
error instead of hanging.

## Step 10 — Persistence: `expo-sqlite`

Create `src/data/local/db.ts` with the schema from
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) §7 (same SQL — SQLite):

```sql
CREATE TABLE scans (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  url           TEXT NOT NULL,
  final_url     TEXT,
  host          TEXT NOT NULL,
  score         INTEGER NOT NULL,
  grade         TEXT NOT NULL,
  summary       TEXT,
  report_json   TEXT NOT NULL,
  created_at    INTEGER NOT NULL
);
CREATE INDEX idx_scans_created_at ON scans(created_at DESC);
```

- `scanRepository.saveScan(report)` — **only** on success; failed scans are
  never saved.
- `historyRepository` — latest 50 (`created_at DESC`), delete one, clear all.
- `src/data/repository/*` mappers handle `Report ⇄ JSON row`.

✅ **Check** — scan a URL → the history row appears. Reload the app (kill and
reopen) → history persists. Swipe/delete works.

## Step 11 — Home screen

Create `src/screens/HomeScreen.tsx` per [`docs/DESIGN.md`](docs/DESIGN.md) §6:

- **SearchBar** (§6.1) — 56dp card, `Stroke` border, teal globe icon left,
  scan arrow in a filled `Primary` button right, focus → `Primary` border,
  placeholder `Paste a URL to hunt its SEO…`.
- **HistoryList** (§6.6) — host (Title/600), grade badge, `78/100` in mono,
  relative timestamp, mint initial avatar. Tap → re-open from saved JSON
  (no re-scan). Long-press → clear all (confirm dialog).
- **EmptyState** — reticle glyph + `No hunts yet`.

✅ **Check** — empty state shows on first launch; typing
`example.com` and submitting starts a scan (auto-prefixed with `https://`);
focused field shows the `Primary` border; history rows render host, grade,
score and time.

## Step 12 — Scanning screen

Create `src/screens/ScanScreen.tsx` (§6.8 Loading):

- Pulsing `Primary` progress bar (4dp track in `SurfaceAlt`).
- Stage ticker in **JetBrains Mono**: `Fetching →` `Parsing →` `Scoring`,
  completed stages get a green ✓.
- Back press cancels the scan and returns Home (via `BackHandler`).

✅ **Check** — submitting a URL shows the progress + advancing mono stages.
Press back mid-scan → returns Home, the WebView is unmounted, and **no** history
row or ad is shown.

## Step 13 — Result screen

Create `src/screens/ResultScreen.tsx` (§6.2–§6.5, §6.7):

- **ScoreHero** — `OVERALL SEO SCORE` mono label; big `78` (Mono-hero 700)
  over `/100`; grade badge `B+` bordered in grade color; 4dp score bar;
  one-line summary.
- **QuickStats** (§6.4) — horizontal chips: `47c Title`, `155c Meta`, `1 H1`,
  `~1.2k Words`, `12 Images`, `Yes HTTPS`, `420ms Latency`.
- **CategoryList** (§6.3) — 14 rows, `✓ / ~ / —` status glyphs, `13/15`
  mono, 2dp per-row progress bar, tap-to-expand with the measured value.
- **RecCards** (§6.5) — priority left-rail color, `01` mono index, priority
  chip, issue/fix, `Impact · Effort` chips; tap → bottom sheet with full text.
- **AdHost** (§6.7) — `Sponsored` SurfaceAlt card, adaptive banner centered
  (placeholder until Step 15).
- Metadata row: URL, `Redirected ↗` chip when final ≠ original, `HTTP 200 ·
  420ms · WordPress`.

✅ **Check** — scan `https://example.com` → hero score/grade match the CLI
(`node headhunt.js --score-only`), category rows show correct glyphs, rec
cards are priority-ordered with colored rails, the ad slot is present on
success only.

## Step 14 — Error screen

Create `src/screens/ErrorScreen.tsx` mapping every `ScanError` in
[`docs/SYSTEM_FEATURES.md`](docs/SYSTEM_FEATURES.md) §8 to copy + icon +
`Retry` (primary) + `Edit URL` (accent):

| Error | Title | Body |
|-------|-------|------|
| `NO_NETWORK` | You're offline | Connect and try again |
| `DNS_FAIL` | Can't find that domain | Check the address |
| `UNREACHABLE` | That site refused the connection | It may be down or blocking |
| `TLS_ERROR` | Secure connection failed | The site's certificate couldn't be verified |
| `HTTP_403` | That site blocks scanners | Try again, some sites need a moment |
| `HTTP_404` | Page not found | The URL returned a 404 |
| `HTTP_4xx/5xx` | The server responded {code} | The page may be unavailable |
| `NOT_HTML` | Not an HTML page | Only web pages can be analyzed |
| `BLANK_PAGE` | Nothing to analyze | The page appears to be JavaScript-only |
| `PAGE_TOO_LARGE` | Page too large | This page exceeds the analysis limit |
| `TIMEOUT` | That page took too long | It may be very slow |
| `EXTRACTION_FAILED` | Analysis hiccup | Something went wrong during parsing |
| `UNKNOWN` | Unexpected error | Please try again |

Failed scans are **never** saved and **never** show ads.

✅ **Check** — airplane mode + scan → `You're offline`; `https://thisdomaindoesnotexist.invalid` → `Can't find that domain`; reconnect + `Retry` → scan succeeds; no history row for any failure.

## Step 15 — Monetization (ads)

> ⚠️ `react-native-google-mobile-ads` does **not** run in Expo Go — it needs a
> development build.

```bash
npx expo install react-native-google-mobile-ads expo-dev-client
```

Add the config plugin to `app.json` (test IDs shown):

```json
{
  "expo": {
    "plugins": [
      [
        "react-native-google-mobile-ads",
        {
          "androidAppId": "ca-app-pub-3940256099942544~3347511713",
          "iosAppId": "ca-app-pub-3940256099942544~1458002511"
        }
      ]
    ]
  }
}
```

- `src/data/ads/adManager.ts` — load a banner **on demand** right after
  `Success` commits; `TestIds.BANNER` in dev.
- `src/data/ads/frequencyCapStore.ts` — AsyncStorage counters:
  ≤ 1 ad/scan, ≤ 6/hour, ≤ 40/day.
- **Fallback:** 2s budget — if the ad isn't ready, show the result anyway.
- `AdHost` renders only on the result state after a successful scan — never on
  home, loading, or error.

Build and run the dev client:

```bash
npx expo run:android        # or: eas build --profile development --platform android
```

✅ **Check** — after a successful scan the `Sponsored` banner appears; on home,
loading and error screens there is no ad; rapid repeat scans stop showing ads
once the hourly cap is hit; a failed ad load still shows the result.

## Step 16 — Deep links & share

1. Add the scheme to `app.json`:

```json
{ "expo": { "scheme": "headhunt" } }
```

2. In `App.tsx`, handle links with `expo-linking`
   ([`docs/ROUTES.md`](docs/ROUTES.md) §4):

   - `headhunt://scan?url=<encoded>` → validate → scan immediately.
   - `headhunt://history` → Home with history focused.
   - `headhunt://result/<id>` → render saved record.
   - Shared text (from another app) that is a valid URL → pre-fill the search
     bar only (never auto-scan without consent).

```ts
import * as Linking from 'expo-linking';

Linking.getInitialURL().then(handleLink);
Linking.addEventListener('url', ({ url }) => handleLink(url));
```

✅ **Check** — Android emulator:

```bash
adb shell am start -a android.intent.action.VIEW -d "headhunt://scan?url=https%3A%2F%2Fexample.com"
# app opens and starts scanning example.com
```

iOS simulator: `xcrun simctl openurl booted "headhunt://scan?url=https%3A%2F%2Fexample.com"`.
Sharing a URL from the browser pre-fills the search bar and does **not**
auto-scan.

## Step 17 — Quality gate (lint · typecheck · test · doctor)

Run all four before any build:

```bash
npm run lint        # eslint (expo config) — 0 errors
npx tsc --noEmit    # strict typecheck — exit 0
npm test            # all suites green (validation, extractor, scorer, parity, store)
npx expo-doctor     # "Didn't find any issues with the project"
```

✅ **Check** — all four commands exit clean. The parity suite is the most
important: it guarantees the app matches the CLI.

## Step 18 — Build & ship (EAS)

Export a release bundle and/or build store binaries:

```bash
npx expo export --platform android        # smoke-test the JS bundle builds
npx eas-cli build --platform android --profile preview   # installable APK/AAB
npx eas-cli build --platform ios --profile preview       # (macOS + paid account)
```

Install the preview APK on a device → the app runs the full scan flow in
release mode.

✅ **Check** — the exported bundle builds without errors; the built APK
installs and the Home → Scan → Result → History flow works end to end;
store-listing copy is honest (no "AI" claims — see
[`docs/PROJECT_OVERVIEW.md`](docs/PROJECT_OVERVIEW.md) D7).

---

## Testing

```bash
npm test          # unit + parity suites (Step 4, 5, 6, 7, 8)
```

The golden parity suite (`seoScorer.parity.test.ts`) is the app's contract with
the CLI: if a future change breaks score parity, CI fails.

## Run it

```bash
npm install
npx expo start        # scan the QR in Expo Go (steps 1–14)
npx expo run:android  # development build (steps 15+ / native modules)
```