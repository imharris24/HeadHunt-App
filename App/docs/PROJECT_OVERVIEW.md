# HeadHunt — React Native (Expo) App

> The on-device SEO hunter. Paste a URL, get a full SEO health audit in seconds — computed entirely on the user's phone.

This document is the product-level overview for the mobile companion to
[`HeadHunt-CLI`](https://github.com/imharris24/HeadHunt-CLI). The CLI is the
terminal-first SEO metadata hunter; this app is its mobile face, built with
React Native + Expo.

---

## 1. Elevator Pitch

HeadHunt for mobile is a **single-screen** SEO auditing app. A user pastes or
types any website URL, the device fetches and analyzes the page **on-device**,
and the app presents a 100-point SEO score, a letter grade, a 14-category
breakdown, and priority-ranked fix recommendations. Every successful scan is
saved to a local history list for instant re-opening. One non-intrusive ad is
shown per successful scan.

No account. No backend. No AI dependency. The analysis is a deterministic,
transparent rule engine — fast, private, and free to run.

---

## 2. Why This Product

### 2.1 Problem
- Website owners, marketers, and devs want a quick "is my SEO OK?" answer.
- Existing tools require accounts, upload the URL to a server, or cost money.
- Desktop SEO audits (like the CLI) aren't available on mobile.

### 2.2 Opportunity
- HeadHunt-CLI already implements a **complete, battle-tested audit engine**
  (14 weighted scoring categories, letter grades, recommendations).
- On-device analysis means **zero server cost**, **instant privacy**, and
  **works offline-free** — a genuine differentiator versus cloud SEO tools.

### 2.3 Fit with the CLI
The app reuses the CLI's analysis **logic** (extraction, scoring, grade,
recommendations) as its core, adapted for a mobile UX. This keeps behavior
consistent between the two products and future-proofs both.

---

## 3. Product Goals (v1)

| Goal | Description |
|------|-------------|
| G1 | Analyze any user-supplied URL entirely on-device within ~10s. |
| G2 | Produce a result matching the CLI's output: score, grade, 14 categories, recommendations. |
| G3 | Persist every successful scan locally; re-open instantly with one tap. |
| G4 | Monetize with one ad per successful scan — never during failures or loading. |
| G5 | Feel premium, "modern techy", and *not* like a generic AI-tool aesthetic. |
| G6 | Fail gracefully on blocked, broken, huge, or JS-only pages with actionable error copy. |

## 4. Non-Goals (v1)

- No user accounts, sync, or cloud.
- No AI-generated content or claims.
- No multi-URL comparison (CLI `--compare` is out of scope for v1).
- No crawling beyond a single page.
- No PDF/CSV export (possible later).
- No build below the Expo SDK's minimum OS versions (Android 7.0+ / iOS 13+ on
  current SDKs).

---

## 5. Core User Flow

```
┌───────────────┐   ┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  Home         │──▶│  Scanning     │──▶│  Result       │──▶│  History item │
│  Search bar   │   │  (spinner)    │   │  Score + recs │   │  re-opens     │
│  History list │   │               │   │  Ad slot      │   │  result       │
└───────────────┘   └───────────────┘   └───────────────┘   └───────────────┘
       ▲                                      │
       └──────────────────────────────────────┘   saved automatically
```

1. User opens app → sees search bar + previous scans.
2. User enters/selects a URL → app normalizes & validates it.
3. App fetches the page in a hidden `react-native-webview` (browser-grade rendering).
4. App injects an extractor script → gathers metadata → scores it natively.
5. App renders the result; the scan is auto-saved to history.
6. One ad is shown (only on success). User can re-open any scan later.

---

## 6. Key Product Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| D1 | **Single screen, stateful** (home → scanning → result are states, not screens) | Matches the requested UX; trivial back-navigation; no navigation graph complexity. |
| D2 | **WebView-based acquisition** (`react-native-webview`, not raw `fetch`) | Handles JS-rendered SPAs, avoids CORS entirely, sends a real browser user-agent, and reuses the CLI's JS extraction selectors almost verbatim. |
| D3 | **Extraction in JS, scoring in TypeScript** | Extraction is DOM-dense (best in JS); scoring is pure logic (best in TS, unit-testable with Jest). |
| D4 | **expo-sqlite for history** | Local-only, free, schema'd; survives process death; cheap to query. |
| D5 | **One rewarded/interstitial-equivalent ad per success, frequency-capped** | Monetizes without destroying the scanning flow; capped to prevent churn. |
| D6 | **Warm-paper, field-instrument design** (light-first) | Distinct "modern techy" identity; avoids the cliché purple-gradient "AI" look. |
| D7 | **No AI claims** | The engine is deterministic; we position it as "deep technical analysis", not AI, to stay honest and store-safe. |

---

## 7. Monetization

- **Model:** `react-native-google-mobile-ads`. One ad impression per
  **successful** scan.
- **Placement rule:** An ad is eligible to show **only after** a result is
  rendered. Failed scans, loading screens, and the home screen never show ads.
- **Frequency cap:** Max **1 ad per scan**, plus a global cap (e.g., no more
  than 6 rewarded-style interstitials per rolling hour) to protect retention.
- **Failure handling:** If the ad fails to load, the result screen still
  renders — ads are additive, never blocking.
- **Future:** Rewarded "pro preview" or removing ads is a later option; v1 keeps
  it simple.

---

## 8. Success Metrics

| Metric | Target |
|--------|--------|
| Scan success rate | ≥ 70% of user-entered URLs return a full result |
| Median scan duration | ≤ 10s on mid-tier devices (Wi-Fi) |
| Retention (D7) | ≥ 35% |
| Ad fill + shown | ≥ 90% of successful scans |
| History re-open rate | ≥ 20% of sessions open a saved scan |

---

## 9. Constraints & Known Risks (summary)

See `ARCHITECTURE.md §11` for the full risk register. Headline items:

1. **Scrape fragility** — blocked/bot-protected/JS-only sites. Mitigated by
   WebView rendering + retry + clear error copy.
2. **Cleartext HTTP & TLS quirks** — handled via scoped cleartext config and a
   permissive-but-sane TLS policy (mirroring the CLI's `httpsAgent`).
3. **Large pages** — payload caps + DOM snapshot limits to protect memory.
4. **Process death during scan** — results are persisted only on success; UI
   state is preserved via the app-level store.
5. **Ad policy** — ads are disclosed and standard, never on failure.

---

## 10. Roadmap

| Phase | Scope |
|-------|-------|
| **P0 — Scaffold** | Expo app + TypeScript + single-screen shell, theme, search bar, state store. |
| **P1 — Engine** | JS extractor port, TypeScript scoring engine, unit tests against CLI fixtures. |
| **P2 — Acquisition** | `react-native-webview` fetch flow, timeouts, redirects, retry, error mapping. |
| **P3 — Result UI** | Score hero, category breakdown, recommendations, quick stats. |
| **P4 — History** | expo-sqlite persistence, list UI, delete, re-open. |
| **P5 — Monetization** | `react-native-google-mobile-ads`, frequency cap, failure fallback. |
| **P6 — Polish** | Accessibility, edge-case copy, deep links, share-to-app intent, store listing. |

---

## 11. Related Documents

- `ARCHITECTURE.md` — system design, layers, data flow, risk register.
- `DESIGN.md` — visual identity, palette, typography, components.
- `SYSTEM_FEATURES.md` — functional & non-functional requirements, edge cases.
- `ROUTES.md` — screen states, deep links, intents, scan state machine.
- `STITCH_PROMPT.md` — the Google Stitch prompt used to generate the UI.
- CLI source — `cli-code/src/scraper.js` is the source of truth for analysis
  logic.
