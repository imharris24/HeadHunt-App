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
- [ ] **Step 15 — Monetization (ads)**
- [ ] **Step 16 — Deep links & share**
- [ ] **Step 17 — Quality gate (lint · typecheck · test · doctor)**
- [ ] **Step 18 — Build & ship (EAS)**

---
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
