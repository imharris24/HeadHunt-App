# HeadHunt — System Features

> Functional and non-functional requirements for the HeadHunt Android app,
> including the on-device SEO engine, history, monetization, and the full
> edge-case / error-handling matrix.

---

## 1. Functional Requirements

### FR-1 URL Search & Scan

| ID | Requirement |
|----|-------------|
| FR-1.1 | User can type or paste a URL into the search bar. |
| FR-1.2 | URLs without a scheme are auto-prefixed with `https://`. |
| FR-1.3 | Input is validated before scanning (see §7 Input Validation). |
| FR-1.4 | A scan runs entirely on-device; no user data leaves the device except the page fetch itself. |
| FR-1.5 | Scan lifecycle states: `Idle → Validating → Loading → Extracting → Scoring → Success` with `Error` recoverable from any step. |
| FR-1.6 | Scan is cancellable by the user (leaving the scanning state). |
| FR-1.7 | Duplicate of a URL already in history: scan runs fresh; history is updated (no silent reuse of stale results). |

### FR-2 On-Device Analysis Engine

The engine reproduces the CLI (`cli-code/src/scraper.js`) output. Produces:

| ID | Output |
|----|--------|
| FR-2.1 | `overallScore` (0–100) and `grade` (A+…F) with `summary`. |
| FR-2.2 | Per-category scores for all **14** categories with per-category max (below). |
| FR-2.3 | `recommendations` — priority-ranked (CRITICAL→LOW) with `category`, `issue`, `fix`, `impact`, `effort`. |
| FR-2.4 | `quickStats` — title length, meta length, canonical, H1 count, word count, image count, HTTPS, latency. |

### FR-2.2a The 14 scoring categories (mirror of `SCORE_WEIGHTS`)

| # | Category | Max |
|---|----------|-----|
| 1 | Title Tag | 15 |
| 2 | Meta Description | 12 |
| 3 | Heading Structure | 10 |
| 4 | Canonical URL | 5 |
| 5 | Robots Meta | 3 |
| 6 | Open Graph Tags | 8 |
| 7 | Twitter Card | 5 |
| 8 | Structured Data | 8 |
| 9 | Image Optimization | 8 |
| 10 | Mobile Readiness | 5 |
| 11 | Page Performance | 7 |
| 12 | Link Structure | 5 |
| 13 | Security Signals | 5 |
| 14 | Content Quality | 4 |

Grade boundaries: `≥90 A+ · ≥85 A · ≥80 A- · ≥75 B+ · ≥70 B · ≥65 B- · ≥60 C+ · ≥55 C · ≥50 C- · ≥40 D · <40 F`.

### FR-3 Result Presentation

| ID | Requirement |
|----|-------------|
| FR-3.1 | Result renders: score hero, category breakdown, quick stats, recommendations, and scan metadata (URL, final URL if redirected, HTTP status, fetch time, CMS if detected). |
| FR-3.2 | A category row expands to show what was measured (e.g., title = `47 chars`). |
| FR-3.3 | Recommendations open a bottom sheet with full fix text when truncated. |
| FR-3.4 | Redirected scans show `finalUrl` and a `Redirected ↗` chip. |
| FR-3.5 | Scan failure renders a typed error screen (see §8) — never a partial/empty result. |

### FR-4 History

| ID | Requirement |
|----|-------------|
| FR-4.1 | Every successful scan is saved to expo-sqlite automatically. |
| FR-4.2 | Home screen lists latest 50 scans: host, score, grade, relative timestamp. |
| FR-4.3 | Tapping a saved scan re-opens the full result from stored JSON (no re-scan, < 200ms). |
| FR-4.4 | Swipe-to-delete a single item; long-press → clear all (with confirm dialog). |
| FR-4.5 | History is sorted newest-first and persisted across app restarts. |
| FR-4.6 | Failed scans are never saved. |

### FR-5 Monetization

| ID | Requirement |
|----|-------------|
| FR-5.1 | Exactly one ad impression is eligible after each successful scan result. |
| FR-5.2 | Ads are **never** shown on: home, scanning/loading, error, or before a result is committed. |
| FR-5.3 | Frequency caps: ≤ 6 ads / rolling hour; ≤ 40 / rolling day. |
| FR-5.4 | Ad load has a 2s budget; if not ready, the result shows without an ad (never blocks). |
| FR-5.5 | Ad slot is labeled `Sponsored` / content-description `Advertisement`. |

### FR-6 Deep Links & Share

| ID | Requirement |
|----|-------------|
| FR-6.1 | App handles `headhunt://scan?url=<encoded>` deep links. |
| FR-6.2 | App is registered for `ACTION_VIEW` on `http`/`https` (optional user-toggle) so "Share → HeadHunt" and link taps can open a scan. |
| FR-6.3 | Share sheet: share a result as plain text summary (`URL — Score 78/100 (B+)`). |

---

## 2. Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-1 | Scan completes (user-visible result) | ≤ 30s hard cap; median ≤ 10s on mid-tier Wi-Fi |
| NFR-2 | History open latency | < 200ms |
| NFR-3 | App cold start to interactive | < 1.5s (no scan running) |
| NFR-4 | Memory pressure during scan | ≤ 128 MB heap growth; no OOM on pages ≤ 5 MB |
| NFR-5 | App size | ≤ 12 MB AAB (fonts bundled) |
| NFR-6 | Crash-free sessions | ≥ 99.5% |
| NFR-7 | Offline behavior | Home + history fully browsable offline; scans fail fast with offline error |
| NFR-8 | Privacy | Zero analytics of scanned URLs; all data local |
| NFR-9 | Accessibility | WCAG AA for text contrast; TalkBack-compatible |
| NFR-10 | Backward compat | Expo-managed min SDK (Android 7.0+ / iOS 13+ on current SDKs) |

---

## 3. URL Input Validation Rules

| Case | Behavior |
|------|----------|
| Empty input | Block; hint `Enter a URL`. |
| Missing scheme (`example.com`) | Prepend `https://`. |
| `http://` scheme | Accept; show cleartext warning chip; allow via network-security config. |
| `ftp://`, `file://`, `data:` etc. | Reject with copy: `Only http(s) URLs can be scanned`. |
| Trailing/leading whitespace | Trim. |
| Internationalized domains (IDN) | Normalize to punycode (`naïve.com` → `xn--nave-6pa.com`). |
| `localhost`, private IPs (`192.168.*`, `10.*`) | Allowed for developer/testing; shown a note. |
| Malformed (spaces, invalid chars) | Reject with clear error before any network call. |
| Very long URL (> 2048) | Reject. |
| Deeply nested path / query noise | Pass through as-is (page may still scan). |

---

## 4. Feature Deep-Dive — Scan Pipeline

```
validate → preflight(head-check) → webview load → settle → extract(JS) → score(TS) → save → render → [ad]
```

1. **Validate** — FR rules above. (No network.)
2. **Preflight** — optional 5s `fetch` HEAD. Fails fast on DNS/no-route; skips
   if inconclusive (WebView is authoritative).
3. **Load** — hidden `react-native-webview`, 30s timeout, real browser UA,
   redirects followed.
4. **Settle** — if CMS markers (`__next`, `__nuxt`, `__NEXT_DATA__`) are present,
   wait up to 1.5s extra for hydration; otherwise proceed on `onLoadEnd`.
5. **Extract** — inject `seo-extractor.js`; DOM snapshot JSON returned via
   `postMessage`; capped collections (§ARCH 6.4).
6. **Score** — `seoScorer.ts` computes 14 categories, grade, summary, recs.
7. **Save** — `Report` serialized to expo-sqlite.
8. **Render** — result UI + history row updated.
9. **Ad** — adManager checks caps, loads, shows; 2s budget.

---

## 5. Feature Deep-Dive — History

- **Model:** `ScanRecord` (see ARCHITECTURE §7).
- **Listing:** latest 50, `created_at DESC`.
- **Re-open:** parse `report_json` → `Report` → render directly into the result
  state (history re-open and fresh scan share the same result composable).
- **Staleness:** no auto-expiry in v1; users manage via delete/clear-all.
- **Dedup:** re-scanning a URL updates the existing row (keeps one row per
  host+url) or appends new — v1 appends a new row (matches "every successful
  scan is saved").

---

## 6. Feature Deep-Dive — Monetization Rules

- Ad eligibility computed in `useScanStore` after `Success` state committed.
- Caps stored in AsyncStorage (integer counters + rolling timestamps).
- Interstitial vs banner: v1 uses an **adaptive banner embedded in the result
  card** for least-intrusive placement; an interstitial variant is behind a
  flag for A/B.
- Debug builds use test unit IDs from `react-native-google-mobile-ads`;
  release uses store-provided units.
- No personalization requested; `Children` and `Non-personalized` flags as
  default to keep consent light.

---

## 7. Edge Cases

| # | Edge case | Behavior |
|---|-----------|----------|
| E1 | Page redirects (3xx) | Follow; result shows final URL + `Redirected` chip; canonical check uses final URL. |
| E2 | Page is `application/pdf` or non-HTML | Error `Not an HTML page`. |
| E3 | Page is blank / JS-only with no DOM content | Error `Page appears to be JavaScript-only` with hint. |
| E4 | Page > 5 MB | Error `Page too large to analyze` (with size shown). |
| E5 | Charset other than UTF-8 | WebView decodes; extraction reads `document` text (already decoded). |
| E6 | `http://` target | Works via scoped cleartext; warning chip shown on result. |
| E7 | No `<title>` / no meta | Category scores 0; recommendation CRITICAL; UI shows `—` glyphs. |
| E8 | 4xx/5xx status | Typed error (404 not found / 403 blocked / 5xx server). |
| E9 | Self-signed / untrusted cert | WebView default block → error `TLS/certificate` with "retry anyway" not offered (safer). |
| E10 | Huge link/image counts | Capped at 2,000 links / 500 images; counts show `2000+`. |
| E11 | Rate-limited (429) | `Try again in a moment` + retry. |
| E12 | Airplane mode / no network | Offline error; home + history still usable. |
| E13 | Ad not ready | Result renders without ad (FR-5.4). |
| E14 | Scan cancelled by user | WebView unmounted; no persistence; state → Idle. |
| E15 | Process killed mid-scan | Next launch → home; no partial records. |
| E16 | URL re-scanned immediately | Dedup/append per §5; no queue serialization needed (single scan at a time). |
| E17 | `about:blank`, `javascript:` etc. | Rejected at validation. |
| E18 | Page with `<meta name="robots" content="noindex">` | Scored per CLI rubric (still produces a report; note in summary). |

---

## 8. Error Taxonomy (typed errors → UX)

| Error | Trigger | UX copy (title / body) | Action |
|-------|---------|------------------------|--------|
| `NO_NETWORK` | No connectivity / airplane mode | `You're offline` / `Connect and try again` | Retry |
| `DNS_FAIL` | Domain doesn't resolve | `Can't find that domain` / `Check the address` | Edit URL |
| `UNREACHABLE` | Connection refused / reset | `That site refused the connection` / `It may be down or blocking` | Retry / Edit |
| `TLS_ERROR` | Untrusted cert, protocol error | `Secure connection failed` / `The site's certificate couldn't be verified` | Edit URL |
| `HTTP_403` | Bot-blocked | `That site blocks scanners` / `Try again, some sites need a moment` | Retry |
| `HTTP_404` | Not found | `Page not found` / `The URL returned a 404` | Edit URL |
| `HTTP_4xx/5xx` | Other status | `The server responded {code}` / `The page may be unavailable` | Retry |
| `NOT_HTML` | PDF/image/other content-type | `Not an HTML page` / `Only web pages can be analyzed` | Edit URL |
| `BLANK_PAGE` | Empty DOM after render | `Nothing to analyze` / `The page appears to be JavaScript-only` | Retry / Edit |
| `PAGE_TOO_LARGE` | > 5 MB payload | `Page too large` / `This page exceeds the analysis limit` | — |
| `TIMEOUT` | 30s exceeded | `That page took too long` / `It may be very slow` | Retry |
| `EXTRACTION_FAILED` | JS core exception | `Analysis hiccup` / `Something went wrong during parsing` | Retry |
| `UNKNOWN` | Any unexpected | `Unexpected error` / `Please try again` | Retry |

Every error screen includes: typed icon, title, body, primary `Retry`, secondary
`Edit URL`. Failed scans never save and never show ads.

---

## 9. Out of Scope (explicit)

- Multi-URL comparison (`--compare`).
- Crawling beyond a single page / site-wide audits.
- AI-generated advice or "AI" claims in any UI or store copy.
- Accounts, sync, cloud export, sharing history across devices.
- PDF/CSV/JSON export (CLI-only for now).
- Broken-link checking (roadmap).
