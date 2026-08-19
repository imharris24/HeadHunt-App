# HeadHunt — Routes

> Navigation model for a **single-screen** app. There is one Activity; "routes"
> are the app's screen **states**, the scan **state machine**, deep links,
> intents, and how ads/history hook into navigation.

---

## 1. Navigation Model Overview

- **One Activity, one Compose screen, multiple states.**
  `MainActivity` hosts a root composable that renders exactly one UI state at a
  time. There is **no** Activity/Fragment navigation graph — navigation is a
  state transition (MVVM `StateFlow`), which keeps the app simple, fast, and
  back-button-correct.

```
            ┌─────────────────────────────────────────────────────┐
            │              MainActivity (single screen)          │
            │  current = NavState from ScanViewModel.StateFlow   │
            └──────────────────────┬──────────────────────────────┘
                                   ▼
        ┌──────────┬──────────┬──────────┬───────────┬───────────┐
        │  HOME    │  LOADING │  RESULT  │  ERROR    │  DETAIL   │
        │ search+  │  scan    │  score+  │  typed    │  bottom   │
        │ history  │  stages  │  recs+ad │  error UX │  sheet    │
        └──────────┴──────────┴──────────┴───────────┴───────────┘
```

## 2. Screen States (the "routes")

| State | Description | Entry | Exit |
|-------|-------------|-------|------|
| `HOME` | Search bar + history list (+ empty state). | App launch; back from any state. | → `LOADING` on submit; → `RESULT` on history tap. |
| `LOADING` | Scanning progress (stages in mono). | URL submitted & validated. | → `RESULT` on success; → `ERROR` on failure; → `HOME` on cancel/back. |
| `RESULT` | Score hero, categories, stats, recs, ad slot. | Fresh scan success **or** history item tap. | → `HOME` on back; → `DETAIL` on card tap. |
| `ERROR` | Typed error + Retry / Edit URL. | Any scan-stage failure. | → `LOADING` on retry; → `HOME` on back/edit. |
| `DETAIL` | Bottom sheet with full recommendation text. | Tap on a rec card in `RESULT`. | Dismiss → `RESULT`. |

**Route table (state → transitions):**

| From | Event | To |
|------|-------|----|
| HOME | Submit URL (valid) | LOADING |
| HOME | Tap history item | RESULT (from saved JSON) |
| LOADING | Success | RESULT |
| LOADING | Typed failure | ERROR |
| LOADING | Back / cancel | HOME |
| RESULT | Back | HOME |
| RESULT | Tap rec card | DETAIL (sheet) |
| RESULT | Ad shown (post-commit) | stays RESULT |
| ERROR | Retry | LOADING |
| ERROR | Edit URL / back | HOME |

---

## 3. Scan State Machine (deep-dive)

Used by `ScanViewModel`. Mirrors `SYSTEM_FEATURES §4`.

```
             submit                  validate fail
 HOME ───────────▶ VALIDATING ───────────────────────▶ ERROR(validation)
                     │ pass
                     ▼
                  PREFLIGHT ──── (optional, fast-fail) ────▶ ERROR(net/dns)
                     ▼
                   LOADING ─────── timeout/status ───────────▶ ERROR(http…)
                     ▼
                  EXTRACTING ──── blank/too-large ────────────▶ ERROR(...)
                     ▼
                   SCORING ────── exception ──────────────────▶ ERROR(unexpected)
                     ▼
                   SUCCESS ──▶ save(Room) ──▶ render ──▶ ad eligible
```

- `SUCCESS` is the **only** terminal state that persists and triggers an ad.
- Every state is cancellable → `HOME`, WebView destroyed.
- Single in-flight scan: submitting while `LOADING` is ignored (button
  disabled), preventing overlapping scans.

---

## 4. Deep Links

App links handled by `MainActivity` via an intent filter:

### 4.1 Custom scheme `headhunt://`

```
headhunt://scan?url=https%3A%2F%2Fexample.com
```

| Route | Params | Behavior |
|-------|--------|----------|
| `headhunt://scan` | `url` (required, URL-encoded) | Validate → push into `LOADING` scan immediately |
| `headhunt://history` | — | Open `HOME` with history focused |
| `headhunt://result/<id>` | `id` (scan row id) | Open `RESULT` from saved record directly |

Manifest (single host for the scheme):

```xml
<intent-filter android:autoVerify="false">
  <action android:name="android.intent.action.VIEW"/>
  <category android:name="android.intent.category.DEFAULT"/>
  <category android:name="android.intent.category.BROWSABLE"/>
  <data android:scheme="headhunt"/>
</intent-filter>
```

### 4.2 `ACTION_VIEW` on http/https (optional toggle)

Lets users "Share → HeadHunt" and tap links with HeadHunt as a handler:

```xml
<intent-filter>
  <action android:name="android.intent.action.VIEW"/>
  <category android:name="android.intent.category.DEFAULT"/>
  <category android:name="android.intent.category.BROWSABLE"/>
  <data android:scheme="http"/>
  <data android:scheme="https"/>
</intent-filter>
```

Handling rules:
- With the toggle **on**: http/https VIEW intents with a non-empty URL route to
  a scan (after a "Scan this URL with HeadHunt?" confirmation sheet, to avoid
  hijacking the browser on shared taps).
- With the toggle **off** (default v1): the filter is disabled at runtime via
  `PackageManager.setComponentEnabledSetting` so HeadHunt never steals links.

### 4.3 Share intent

```
ACTION_SEND (text/plain)  → "Share → HeadHunt" from another app
```

- If the shared text is a valid URL → pre-fill search bar (stays on `HOME`,
  user taps scan). Never auto-scans from other apps without consent.
- If the shared text is HeadHunt result text → handled by the same validator.

---

## 5. In-App "Routes" — Ad Placement

Ads are a **state-conditional region**, not a navigation route:

- `RESULT` state renders an optional `AdHost` card between recommendations and
  the bottom metadata.
- AdManager decides eligibility post-`SUCCESS`; if eligible + ready → render;
  otherwise the slot collapses with zero layout shift.
- No ad region exists in `HOME`, `LOADING`, `ERROR`, or `DETAIL`.

---

## 6. Back & System Navigation

| Context | Back behavior |
|---------|---------------|
| HOME | Exit app (default). |
| LOADING | Cancel scan → HOME (back = cancel, not "wait"). |
| RESULT | HOME. |
| DETAIL sheet | Dismiss sheet → RESULT. |
| ERROR | HOME. |
| Deep-link entry | Same transitions; back from a deep-linked RESULT → HOME. |

Predictive-back / `BackHandler` configured per state; no intermediate screens.

---

## 7. Route Diagram (complete)

```
                      ┌──────────────┐
        launch/share  │              │  history tap
        /deep link    ▼              │  (saved JSON)
        headhunt:// ┌───────┐  submit  ┌─────────┐  success   ┌────────┐
        scan?url ──▶│ HOME  │────────▶│ LOADING │───────────▶│ RESULT │──▶ DETAIL
                    └───────┘          └─────────┘            └────────┘    (sheet)
                       ▲                │     │                    │
                       │  back/cancel   │     │ typed failure      │ ad slot (post-success)
                       │   edit url     ▼     ▼                    │
                    ┌───────┐   retry  ┌─────────┐                 │
                    │ HOME  │◀────────│  ERROR  │◀─────────────────┘
                    └───────┘          └─────────┘
```

---

## 8. Implementation Notes

- State transitions are a sealed `ScanUiState` in the ViewModel — no nav
  library needed; Compose renders `when(state)`.
- Deep links parsed in `MainActivity.onCreate`/`onNewIntent` and forwarded to
  the ViewModel; single-flight handling prevents duplicate scans.
- URL validation is shared between the search bar and every deep-link/shared
  URL entry point (`ValidationUseCase`), so all routes enforce identical rules.
- Route tests: Compose UI tests assert `when(state)` renders the correct
  composable for each state, and that back from LOADING cancels the scan.
