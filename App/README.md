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

- [x] **Step 1 — Scaffold the Expo app**
- [x] **Step 2 — Install core dependencies**
- [x] **Step 3 — Design tokens & fonts**
- [x] **Step 4 — Domain models & URL validation**
- [x] **Step 5 — Engine: DOM extractor (`seo-extractor.js`)**
- [x] **Step 6 — Engine: TypeScript scorer (`seoScorer.ts`)**
- [x] **Step 7 — Golden parity tests against the CLI**
- [x] **Step 8 — Scan state machine (store)**
- [x] **Step 9 — Acquisition: hidden WebView fetcher**
- [x] **Step 10 — Persistence: `expo-sqlite`**
- [x] **Step 11 — Home screen**
- [x] **Step 12 — Scanning screen**
- [x] **Step 13 — Result screen**
- [x] **Step 14 — Error screen**
- [x] **Step 15 — Monetization (ads)**
- [x] **Step 16 — Deep links & share**
- [x] **Step 17 — Quality gate (lint · typecheck · test · doctor)**

---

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

---

## Pre-Launch Issues Checklist

> All issues discovered during codebase audit. Sorted by priority.
> P0 = launch blocker, P1 = high impact, P2 = polish, P3 = nice-to-have.

### P0 — Launch Blockers

- [ ] **iOS ad App ID is a placeholder** — `app.json:50` has `ca-app-pub-4954868264164761~XXXXXXXXXX`. No ads will ever load on iOS. Replace with real AdMob unit ID.
- [ ] **Production ad unit ID hardcoded with no debug/release switching** — `adManager.ts:4` bakes in `ca-app-pub-4954868264164761/3790936691`. Debug builds will show real ads. Need `__DEV__` gating with test unit IDs.
- [ ] **No frequency capping on ads** — `SYSTEM_FEATURES.md` FR-5.3 specifies ≤6 ads/hour and ≤40/day. Zero implementation exists. No AsyncStorage counters, no rolling windows. This violates AdMob policy.
- [ ] **`rowToReport()` has no try/catch** — `scanMapper.ts:40` calls `JSON.parse(row.report_json)` with no error handling. Corrupted DB data crashes history re-open.
- [ ] **Console.log statements in production code** — 13 `console.log`/`console.warn` calls across `adManager.ts` (10), `webViewFetcher.tsx` (2), `networkQuality.ts` (1). Strip or gate behind `__DEV__`.

### P1 — High Impact

- [ ] **No cancel button on ScanScreen** — iOS users cannot cancel a running scan. Only Android back button works. Add a visible cancel `Pressable`.
- [ ] **No share button on ResultScreen** — SEO pros need to share reports. `SYSTEM_FEATURES.md` FR-6.3 requires share-as-plain-text. Not implemented.
- [ ] **No "compare with previous scan"** — Retention killer. Re-scanning a URL creates a new entry with no before/after diff.
- [ ] **Tab switching resets Home screen** — `MainTabs.tsx` uses `key={tab}` which unmounts/remounts `HomeScreen` on every tab switch. Typed URL is lost.
- [ ] **Ad type mismatch** — Docs say "adaptive banner embedded in result card" (FR-5.1, §6). Code implements interstitial ads. `AdHost.tsx` is dead code, never rendered.
- [ ] **Zero UI component tests** — No `.test.tsx` files exist. No React Native Testing Library coverage for any screen or component.
- [ ] **Design spec radius values don't match implementation** — `DESIGN.md` says cards 10dp, code uses 18dp. Hero: spec 14dp, code 26dp.

### P2 — Polish

- [ ] **Swipe-to-delete not implemented** — `SYSTEM_FEATURES.md` FR-4.4 requires swipe-to-delete. Current implementation uses long-press → Alert dialog. Less discoverable.
- [ ] **No pull-to-refresh on HistoryScreen** — Only initial `useEffect` refresh. Standard mobile pattern missing.
- [ ] **`punycode` package is deprecated** — Consider replacing with Node.js built-in `punycode` module to reduce bundle size.
- [ ] **User-Agent string is Chrome 120 (late 2023)** — `cli-code/src/constants.js`. Newer sites may flag it as a bot. Update to current Chrome version.
- [ ] **No pre-commit hooks** — No `husky` or `lint-staged` for automated quality checks before commits.
- [ ] **`window.close()` in WebView cleanup is a no-op** — `webViewPool.ts:95`. WebView context doesn't support `window.close()`. Remove misleading code.
- [ ] **Mutation observer timeout/debounce hardcoded** — `jsExtractor.ts` line 78: 500ms debounce, 8s max wait. Should be configurable constants.
- [ ] **`GOOD` vs `PASSED` priority naming inconsistency** — `scoreConstants.ts` defines both with value 4. CLI only has `GOOD`. Harmless but inconsistent.
- [ ] **HistoryScreen delete uses `setTimeout` hack** — `confirmClearAll` uses 450ms `setTimeout` to simulate delay instead of actual async operation.

### P3 — Nice-to-Have

- [ ] **No onboarding** — Non-SEO-experts won't understand what the 14 categories mean or how to interpret scores.
- [ ] **No PDF/CSV export** — Professional use case for sharing with clients.
- [ ] **No score history/trends chart** — Shows improvement over time.
- [ ] **No premium tier (remove ads + export)** — Actual monetization path beyond ad revenue.
- [ ] **No batch scanning** — Scan multiple URLs at once.
- [ ] **No custom rules or scoring weights** — Power users want to focus on specific categories.

---

## Future Updates (Implemented)

The following improvements have been implemented to enhance competitiveness, robustness, and user experience:

### UX Polish
| Feature | Description |
|---------|-------------|
| **Haptic feedback** | Light impact on scan start; success notification on completion; error notification on failure (`expo-haptics`) |
| **Animated score ring on history re-open** | ScoreHero re-triggers count-up animation when opening a saved scan from history |
| **Inline URL validation** | SearchBar shows green check/red X as user types; scan button disabled until URL is valid |

### Robustness & Reliability
| Feature | Description |
|---------|-------------|
| **SPA hydration detection** | MutationObserver waits for dynamic content to settle (500ms debounce, 8s max) before extraction, improving SPA/Next.js/Nuxt support |
| **Cache-buster retry** | Auto-retries (max 2×) on 403/429/5xx with `?hunt=<timestamp>` cache-buster query param |
| **WebView pooling** | Reuses up to 2 WebView instances; clears Cache API/localStorage/sessionStorage between scans; auto-cleans idle instances after 60s |
| **Network quality adaptation** | Detects connection (WiFi/cellular/offline) via `@react-native-community/netinfo`; 5 quality tiers adjust timeouts (20–45s), payload caps (1–5MB), settle delays (200–800ms) |

### New Dependencies
- `expo-haptics` — haptic feedback
- `@react-native-community/netinfo` — network quality detection

### Technical Details
- **MutationObserver**: Injected into WebView after initial load; debounces DOM mutations (500ms) with 8s hard timeout
- **Retry logic**: Triggers on HTTP 403, 429, 5xx and WebView error equivalents; adds unique cache-buster param
- **WebView pool**: Acquires/releases pooled instances; clears all browser storage between scans to prevent cross-scan contamination
- **Network configs**: 
  - `excellent` (WiFi/4G/5G): 20s load, 5MB HTML, 300ms settle
  - `good` (3G): 25s load, 4MB HTML, 400ms settle
  - `fair` (2G/weak WiFi): 35s load, 3MB HTML, 500ms settle
  - `poor` (slow-2G/very weak): 45s load, 2MB HTML, 800ms settle
  - `offline`: fails fast with 5s timeout
