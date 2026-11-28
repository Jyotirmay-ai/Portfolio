# Bundle B Implementation Plan — Portfolio Website (`e:\my portfolio`)

**Status:** Planning Deliverable (Planning-Only Run — Zero Source/Asset Edits)  
**Primary Domain:** `https://www.jyotirmaybiswas.tech/`  
**Target Codebase:** `index.html`, `certificates.html`, `style.css`, `main.js`, `vercel.json`, `robots.txt`  

---

## 1. Overview & Baseline Inventory

### 1.1 Repository & Asset Baseline
Direct inspection of `e:\my portfolio` establishes the following verified baseline:

| File / Directory | Size / Lines | Verified Role & Notes |
|---|---|---|
| `index.html` | 944 lines | Main single-page portfolio & interactive HUD |
| `certificates.html` | 893 lines | Credentials archive page with **21** `.certificate-card` entries (`L284–788`) |
| `style.css` | 3,647 lines | Shared Cyberpunk HUD stylesheet |
| `main.js` | 1,200 lines | Shared ES module (`<script type="module" src="main.js?v=6.2">`) |
| `vercel.json` | 70 lines | Vercel v2 config (`cleanUrls`, legacy `routes`, security/cache `headers`) |
| `robots.txt` | 26 lines | Crawler allow/disallow policy (missing `Sitemap:` directive) |
| `package.json` | 28 lines | Static scripts (`build`, `start`: `npx serve .`), `@vercel/analytics` `^2.0.1`, `@vercel/speed-insights` `^2.0.0` |
| `serve.json` | 7 lines | Local `serve` config |
| `README.md` | 89 lines | Project documentation (note: `README.md:72` cites `20 records`, whereas verified count is **21**) |
| `certificates/` | 21 PDFs | Exact 1:1 match with all 21 `.certificate-card` `href` links in `certificates.html` (and 6 featured cards in `index.html:638, 667, 696, 725, 754, 783`) |
| `my_resume.pdf`, `profile_picture.png`, `favicon.jpg` | Static assets | Root resume PDF and portfolio imagery |
| `docs/BRIEFING.md` | 1,306 bytes | Existing repository briefing |

### 1.2 Explicit Out-of-Scope / Excluded Items (R2 Boundaries)
The following items are **strictly excluded** from Bundle B implementation:
1. **`#contact` Section (`index.html:834–875`):** Leave completely untouched. Do NOT add a contact form, do NOT convert plain-text phone (`L855`) or Gmail compose link (`L859–860`) to `tel:`/`mailto:`, do NOT add copy buttons inside `#contact`, and do NOT alter `#contact` inline `style="..."` attributes (`index.html:841–870`).
   - *Note:* `copyMarkdownResume()` (`main.js:609–642`) is wired exclusively to `#resume`, `.recruiter-widget-links`, and `#terminal` — never inside `#contact`.
2. **Existing Image & PDF Assets (`profile_picture.png`, `favicon.jpg`, `my_resume.pdf`, `certificates/*.pdf`):** Leave completely untouched. Do NOT schedule or perform any resizing, format conversion, compression, or re-encoding of existing images or PDFs.
3. **Bundle C Documentation:** Do NOT create `PRD.md`, `DESIGN.md`, `MEMORY.md`, or other Bundle C architectural docs during Bundle B planning/execution.

---

## 2. Workstream 1 — UI/UX, Header, Mobile Layout & Navigation

### 2.1 `.recent-updates-widget` Overlap Under Fixed `.navbar` & Desktop `1561–1840px` Collision
- **Verified Root Cause:**
  - `style.css:64–71`: `body` has `padding-bottom: 70px;` and **no `padding-top`**.
  - `style.css:636–655`: `.navbar` is `position: fixed; top: 15px; left: 50%; transform: translateX(-50%); width: 94%; max-width: 1300px; height: 52px; z-index: 100;`.
  - `style.css:1060–1085`: `.recent-updates-widget` base rule is `position: fixed; top: 15px; right: 28px; z-index: 100;`, with `.updates-trigger-btn` (`height: 52px; padding: 0 18px; gap: 10px;`) measuring **~210–250px** wide depending on dynamic timestamp text (`"UPDATES // OCT 29, 2026"` or `"UPDATES // 14M AGO"`).
  - **Desktop Collision Math (`1561–1650px` extending through `~1840px`):** At viewport widths `W > 1383px`, `.navbar` is capped at `max-width: 1300px` and centered. The available right-side gutter between the right edge of `.navbar` and `.recent-updates-widget` (`right: 28px`) is `(W - 1300) / 2 - 28`:
    - At `W = 1561px`: `(1561 - 1300) / 2 - 28 = 102.5px` (severe overlap with ~210–250px widget).
    - At `W = 1650px`: `(1650 - 1300) / 2 - 28 = 147px` (overlap).
    - At `W = 1750px`: `(1750 - 1300) / 2 - 28 = 197px` (overlap).
    - Clear non-overlapping gutter (`>= 260px`) is not reached until `W >= ~1840–1876px`.
    - Because `style.css:1392–1397` drops `.recent-updates-widget` to `top: 78px; right: 28px;` **only** inside `@media (max-width: 1560px) and (min-width: 993px)`, any viewport from `1561px` through `~1840px` snaps `.recent-updates-widget` back to `top: 15px`, colliding horizontally with `.navbar` (covering `.visitor-counter-badge` / `.status-badge`).
  - **Medium Desktop (`993–1560px`) on `certificates.html`:** `.section-container` (`style.css:1755–1759`) has `padding: 80px 8%;`, so at `top: 78px; height: 52px` (`y = 78..130px`), `.recent-updates-widget` floats over the top-right header area of `#certificates` on `certificates.html`.
  - **Mobile (`<= 992px`):** `style.css:2808–2813` positions `.navbar` at `top: 10px; height: 52px; z-index: 100;` (`y = 10..62px`), while `style.css:1400–1409` sets `.recent-updates-widget` to `position: relative; top: auto; right: auto; margin: 10px auto 16px; z-index: 50;`. Because `body` has `padding-top: 0`, `.recent-updates-widget` renders at `y = 10..62px` **directly underneath fixed `.navbar`**.
- **Implementation Design:**
  1. **Desktop (`993px–1880px`):** Widen the `@media (max-width: 1560px) and (min-width: 993px)` breakpoint in `style.css:1392–1397` to `@media (max-width: 1880px) and (min-width: 993px)` (or dock `.recent-updates-widget` below `.navbar` at `top: 78px; right: 28px` across all medium/wide-laptop widths until `(W - 1300)/2 - 28 >= 270px` at `>= 1881px`).
  2. **`certificates.html` top clearance (`993–1880px`):** Add top clearance to `#certificates` on `certificates.html` (e.g., `padding-top: 138px;` on `main.page-certificates #certificates` or `padding-top: 138px;` on `<main>` in `certificates.html`) so `.recent-updates-widget` at `top: 78px..130px` never overlaps `.section-header` or filter controls.
  3. **Mobile (`<= 992px`):** Update `style.css:1400–1409` from `margin: 10px auto 16px;` to `margin: 76px auto 12px;` (clearing fixed `.navbar` at `10px + 52px = 62px` by `14px`), and reduce `.hero-section` top padding inside `@media (max-width: 992px)` (`style.css:2937–2941`) from `100px` to `24px` (since `.recent-updates-widget` now sits in normal flow above `<main>`), while setting `#certificates` mobile top padding (`<= 992px`) to `24px` so `certificates.html` has balanced spacing below the widget.

### 2.2 Mobile Hero Avatar Ordering
- **Verified Issue:** `index.html:283–320` orders `.hero-container` with `.hero-content` first (`L285–304`) and `.hero-avatar-wrapper` second (`L306–319`). (Note: actual class names are `.hero-container` and `.hero-avatar-wrapper`, not `.hero-grid` or `.hero-avatar`.) At `style.css:2950–2955` (`@media (max-width: 992px)`), `.hero-avatar-wrapper { order: -1; }` visually moves the ~360–400px tall avatar card above `<h1>JYOTIRMAY BISWAS</h1>` and `.cta-group`, pushing the primary headline and CTAs below the mobile fold and diverging visual order from DOM/Tab focus order.
- **Implementation Design:** Remove `order: -1;` from `.hero-avatar-wrapper` at `style.css:2950–2955` so mobile renders `.hero-content` (`<h1>`, role subtitle, description, CTAs) first, followed naturally by `.hero-avatar-wrapper` (matching DOM and keyboard focus order). Keep `.cyber-avatar-card` max-width (`320px` / `280px` at `<= 480px`) centered below CTAs.

### 2.3 Unified Navigation, Flex Navbar Layout & Breadcrumbs
- **Verified Gaps:**
  - `index.html:168–175` has 6 links (`About`, `Skills`, `Projects`, `Resume_HUD`, `Terminal`, `Contact`) and **omits `Certificates`**.
  - `certificates.html:135–142` has 6 links (`About`, `Skills`, `Projects`, `Resume` [inconsistent label vs `Resume_HUD`], `Terminal` -> `index.html#terminal` even though `#terminal` exists at `certificates.html:796–824`, `Contact`) and **omits an active `Certificates` link** and **lacks breadcrumbs** (only a bottom return button at `certificates.html:790–792`).
  - `style.css:719–728` positions `.nav-links` with `position: absolute; left: 50%; transform: translateX(-50%);`, which risks horizontal collision with `.brand-logo` and `.nav-actions` at `993–1280px` once a 7th link (`Certificates`) is added.
  - Neither `index.html` nor `certificates.html` wraps primary content in a semantic `<main>` landmark.
- **Implementation Design:**
  1. **Unified 7-Link `.nav-links`:**
     - `index.html`: `About` (`#about`), `Skills` (`#skills`), `Projects` (`#projects`), `Resume_HUD` (`#resume`), `Certificates` (`certificates`), `Terminal` (`#terminal`), `Contact` (`#contact`).
     - `certificates.html`: `About` (`index.html`), `Skills` (`index.html#skills`), `Projects` (`index.html#projects`), `Resume_HUD` (`index.html#resume`), `Certificates` (`certificates` with `class="nav-link-active"` and `aria-current="page"`), `Terminal` (`#terminal` — targets local `#terminal` at `certificates.html:796`), `Contact` (`index.html#contact`).
  2. **Flex `.navbar` Layout & Mandatory `993px–1280px` Compaction (`style.css:636–748`):** Replace `position: absolute; left: 50%; transform: translateX(-50%);` on `.nav-links` (`style.css:719–728`) with a responsive flex row (`#nav-menu.nav-menu` with `display: flex; align-items: center; justify-content: space-between; flex: 1; margin-left: 24px;` on desktop `>= 993px`, centering `.nav-links` via `margin: 0 auto;`). Because `.navbar` has `width: 94%; padding: 0 24px;` (`style.css:641–647`), its inner content budget at `993px` is `993 * 0.94 - 48 = 885.4px` while uncompacted widths (`.brand-logo` `~115px` + 7 `.nav-links` at `0.85rem`/`gap: 18px` `~510px` + `.nav-actions` `~322px`) total `~947px > 885.4px`. Therefore, `@media (min-width: 993px) and (max-width: 1280px)` compaction rules are **mandatory** (not optional): reduce `.nav-links` `gap` (e.g., `10px–12px`) and `font-size` (`0.78rem–0.8rem`), tighten `.navbar` horizontal padding and `.nav-actions`/badge padding, so all 7 links + `.brand-logo` + `.nav-actions` fit inside `885.4px` without overflow or wrapping.
  3. **`<main>` Landmarks & Breadcrumbs:** Wrap main page sections (between `.recent-updates-widget` and `.recruiter-widget` / `<footer>`) in `<main id="main-content">` on both `index.html` and `certificates.html`. Add `<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li aria-current="page">Certificates</li></ol></nav>` at `certificates.html:250` immediately above `<div class="section-header">`.

### 2.4 `#cyber-preloader` Skip & Auto-Dismiss
- **Verified Issue (`index.html:72–97`, `certificates.html:39–64`, `main.js:72–134`):** `initPreloader()` runs unconditionally on every load (~1.0–1.5s interval at `75ms`), requires manual click/`Enter` on `#enter-btn`, and never skips on repeat/subpage/hash visits.
- **Implementation Design:**
  - At the top of `initPreloader()` (`main.js:72`):
    - Check `sessionStorage.getItem('jb_preloader_seen') === '1'`, subpage (`window.location.pathname.includes('certificates')`), hash-anchor entry (`Boolean(window.location.hash)`), or `prefers-reduced-motion: reduce`. If any is true, immediately hide/dismiss `#cyber-preloader` (`preloader.style.display = 'none'; preloader.classList.add('fade-out');`) and dispatch `document.dispatchEvent(new CustomEvent('preloader:dismissed'))` without running the boot interval.
  - On first visit to `/`:
    - Allow instant skip via clicking anywhere on `#cyber-preloader` (or `#enter-btn`) or pressing `Escape` / `Enter`.
    - When `progress >= 100`, automatically call `dismiss()` after a short `400ms` grace pause (storing `sessionStorage.setItem('jb_preloader_seen', '1')`, setting `fade-out` / `display: none`, dispatching `document.dispatchEvent(new CustomEvent('preloader:dismissed'))`, and removing all attached key/click listeners cleanly on dismiss).

### 2.5 Touch-Friendly Dropdowns, Tooltips & Interactive Tilt
- **Verified Issues:**
  - `[data-tooltip]` is unused across the entire repository; the actual tooltip is `.visitor-tooltip` inside `#visitor-counter-badge` (`index.html:181–204`, `certificates.html:148–171`, `style.css:986–994, 2909–2929`, `main.js:1067–1081`).
  - `style.css:986–994` & `2923–2929` reveal `.visitor-tooltip` on `:hover`, `:focus`, `:focus-within`, `:focus-visible`, AND `.tooltip-open`. On touch devices, tapping focuses the badge so removing `.tooltip-open` on a second tap leaves `:focus` active, trapping the tooltip open. Inside the mobile `.nav-menu` drawer (`style.css:2887`), `.nav-actions` sits at the bottom (`margin-top: auto`), so opening `.visitor-tooltip` downward (`top: calc(100% + 12px)`) clips off the bottom edge.
  - `style.css:1207–1213` opens `.updates-dropdown-menu` on `.recent-updates-widget:hover`, which sticks after tap on touchscreens and conflicts with JS `.open` toggling (`main.js:1094–1106`).
  - Interactive card `:hover` rules (`style.css:162, 283, 788, 924, 1491, 1807, 1870, 2528, 2584, 2729, 2758`) lack `@media (hover: hover) and (pointer: fine)` guards, and `initAvatarInteractiveTilt()` (`main.js:887–949`) binds mouse/rAF tilt unconditionally on touch devices.
- **Implementation Design:**
  1. **Hover Gating:** Wrap `:hover` reveal/transform rules for `.recent-updates-widget:hover .updates-dropdown-menu` (`style.css:1207–1213`), `.visitor-counter-wrapper:hover .visitor-tooltip` (`style.css:986–994`), and hover lift/glow selectors inside `@media (hover: hover) and (pointer: fine)`.
  2. **Fix Sticky `.visitor-tooltip`, HTML5 `<button>` Content Model & Drawer Clipping:**
     - Restructure `#visitor-counter-badge` (`index.html:181–204`, `certificates.html:148–171`) for valid HTML5 content-model semantics: move `<div class="visitor-tooltip" id="visitor-tooltip" role="tooltip">` (which contains block `<div>` and `<p>` children) **outside `<button>` as a sibling** inside a wrapper `<div class="visitor-counter-wrapper" id="visitor-counter-wrapper">` alongside a dedicated `<button type="button" class="visitor-counter-badge" id="visitor-counter-badge" aria-expanded="false" aria-describedby="visitor-tooltip">` (never nesting `<div>` or `<p>` inside `<button>`). Remove `:focus` / `:focus-within` CSS auto-open from `style.css:986–994` & `2923–2929` (keep `:focus-visible` outline for keyboard focus and toggle `.tooltip-open` on `#visitor-counter-wrapper` via click/Enter/Space/Escape in `main.js:1067–1081` with `e.stopPropagation()`).
     - Inside `@media (max-width: 992px)` (`style.css:2909–2929`), anchor `.visitor-tooltip` **upward** (`top: auto; bottom: calc(100% + 12px);`) and flip `.visitor-tooltip::before` arrow to the bottom (`top: auto; bottom: -7px;`) so it never clips below the mobile drawer.
  3. **Touch-Safe Avatar Tilt:** Return early in `initAvatarInteractiveTilt()` (`main.js:887`) if `!window.matchMedia('(hover: hover) and (pointer: fine)').matches`.

---

## 3. Workstream 2 — Certificates Page & `#doc-preview-modal` Enhancements

### 3.1 `certificates.html` Metadata, Search, Sort, Status & Scroll Cue
- **Verified Baseline (`certificates.html:256–788`, `style.css:2494–2556, 3212–3236`, `main.js:819–845`):**
  - 21 `.certificate-card` nodes only have `data-category` (`ds`: 3, `hackathon`: 8, `industry`: 4, `science`: 3, `academic`: 3).
  - Year distribution from `.certificate-date` (standardized by **completion year**): `2026` (**18** total: 12 dated `2026 | ...` + 6 dated `2025-2026 | ...`), `2025` (**1**: `2022-2025 | Completed Diploma`), `2020` (**1**: `2020 (Completed)`), `2018` (**1**: `2018 | International Challenge`).
  - Comment numbering has a duplicate `<!-- 3. -->` at `certificates.html:333` and `357`, ending at `<!-- 20. -->` (`L765`) for 21 cards.
  - Mobile filter bar (`<= 768px`, `style.css:3213–3228`) uses `overflow-x: auto; scrollbar-width: none;` with no scroll indicator.
- **Implementation Design:**
  1. **Card Attributes & Comment Fix (`certificates.html:284–788`):** Add `data-year` using **completion year** consistently (`2026` for all 18 cards completing in 2026, `2025` for `2022-2025 | Completed Diploma`, `2020`, `2018`), plus `data-order="1..21"` for tie-breaking and default order restoration (and optionally `data-year-range` where a multi-year span exists), to all 21 `.certificate-card` elements; fix duplicate `<!-- 3. -->` comment numbering (`1.` through `21.`).
  2. **Search & Sort Toolbar (`certificates.html:256`):** Add a `.cert-toolbar` container above `.cert-filter-container` with:
     - `#cert-search-input` (`<input type="search" aria-label="Search certificates by title, issuer, year, or keyword">`) + clear button.
     - `#cert-sort` (`<select aria-label="Sort certificates">`) with options: `default` (Curated Order), `year-desc` (Newest First), `year-asc` (Oldest First), `title-asc` (Title A–Z), `category` (Category).
     - `#cert-results-status` (`<p role="status" aria-live="polite">Showing 21 of 21 verified records</p>`) and a styled empty-state panel (`#cert-empty-state`, hidden unless 0 matches) with a "Reset Filters" button.
  3. **Unified Filter + Search + Sort Engine (`main.js:819–845`):** Combine active category chip, normalized search query (matching `.certificate-title`, `.certificate-issuer`, `.certificate-date`, `.certificate-description`, `.cert-category-tag`), and sort comparator (`appendChild` reordering in `.certificates-grid`), updating `#cert-results-status` and `#cert-empty-state` without `innerHTML`.
  4. **Mobile Filter Scroll Cue (`style.css:3212–3236`, `main.js:819–845`):** Wrap `.cert-filter-container` in `.cert-filter-scroll-wrap` with left/right gradient fade masks and a subtle chevron button/indicator toggled via JS `scroll` & `ResizeObserver` (`has-scroll-left`, `has-scroll-right`), and call `btn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })` on chip click.

### 3.2 Mobile-Friendly PDF Fallback Inside `#doc-preview-modal`
- **Verified Baseline (`index.html:113–144`, `certificates.html:80–111`, `main.js:483–554`):**
  - `#doc-preview-modal` uses `<iframe id="doc-modal-iframe">` exclusively (`src = url + '#toolbar=1&navpanes=0'`). On iOS Safari and many Android browsers, inline PDF iframes fail to render or hang `#doc-modal-loader` indefinitely.
  - Note CSP constraint: `vercel.json:41` should tighten `object-src` to `'none'`, so the fallback **must NOT use `<object>` or `<embed>`**.
- **Implementation Design:**
  - Inside `.doc-modal-body` (`index.html:136–142`, `certificates.html:103–109`), add a hidden-by-default `.doc-modal-fallback` panel (`#doc-modal-fallback`) containing document title/issuer summary, mobile browser notice, and two prominent CTA links/buttons wired to the current PDF URL: **Open PDF in New Tab** (`target="_blank" rel="noopener noreferrer"`) and **Download PDF** (`download`), plus a "Try Embedded Preview Anyway" secondary toggle button.
  - In `openDocPreview()` (`main.js:484–510`):
    - Detect coarse-pointer touch / mobile PDF-challenged environments (`window.matchMedia('(pointer: coarse)').matches && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)`), OR set a `4500ms` iframe load timeout / `onerror` fallback.
    - When triggered, hide `#doc-modal-loader` & `#doc-modal-iframe` and display `#doc-modal-fallback` with populated URLs (strictly validated relative `.pdf` path or same-origin URL) — using zero `<object>`/`<embed>` elements so `object-src 'none'` stays valid.

---

## 4. Workstream 3 — Half-Built HUD Features & Dead Code Triage (Wire vs. Prune)

### 4.1 Wire-vs-Prune Decision Matrix

| Item | Verified Locations | Decision | Implementation Rationale & Action |
|---|---|---|---|
| **Preloader Scanline** (`.scanline`) | `style.css:84, 327–343`; `index.html:72–97`; `certificates.html:39–64` | **WIRE** | CSS overlay animation & `prefers-reduced-motion` guard are complete. Add `<div class="scanline" aria-hidden="true"></div>` inside `#cyber-preloader` on both HTML pages. |
| **Copy Markdown Resume** (`copyMarkdownResume()`, `#toast-notice`) | `main.js:609–652, 815`; `style.css:2331–2345`; `index.html:153`; `certificates.html:120` | **WIRE** | Complete implementation with `#toast-notice` already in DOM. Add a **Copy Markdown** button in `#resume` `.resume-header` (`index.html:516–531`), a menu item in `.recruiter-widget-links` (`index.html:885–917`, `certificates.html:834–866`), and terminal `resume` / `copy` command in `initTerminal()`. Add `navigator.clipboard?.writeText` guard + `.catch()` error toast (with `execCommand` or manual copy notice fallback). **Never add to `#contact`.** |
| **Theme Picker** (`.theme-picker`, `.theme-dot`, `body.theme-*`) | `style.css:28–51, 607–633` | **WIRE** | 4 complete CSS themes (`default` cyber, `theme-matrix`, `theme-synth`, `theme-ultra`). Wire accessible `<button type="button" class="theme-dot ...">` controls inside a compact HUD/navbar-safe container (specifically inside `.recruiter-widget-menu` header/footer or a compact HUD utility bar — **not** inside `.navbar` where width is already constrained at `993–1840px`) + terminal `theme [cyber\|matrix\|synth\|ultra]` command + `localStorage` persistence (`jb_portfolio_theme`) + `Three.js` / `Matrix` accent color sync (calling `renderer.render(scene, camera)` once after updating colors when `prefers-reduced-motion: reduce` is active). |
| **Project Simulators** (`runRarSimulation()`, `runGhostSimulation()`, `#sim-modal`) | `main.js:364–436, 461–464`; `index.html:100–110, 434–436, 482–484`; `certificates.html:67–77`; `style.css:1990–2047` | **WIRE (with bug fixes)** | Both functions and `#sim-modal` already exist and `#projects` cards have matching blank slots at `index.html:434–436` & `482–484`. Add `"Run Pipeline Simulation"` / `"Run Protocol Simulation"` buttons in `#projects` cards (`data-sim="rar"` / `data-sim="ghost"`), store module-level `activeSimInterval`, `clearInterval(activeSimInterval)` in `closeSimModal()` and at start of each simulation to fix the interval leak (`main.js:389, 425`), and fix `72,000` -> `71,000` at `main.js:377` to match `index.html:429, 580`. *(Alternative if scope needs trimming: prune `runRarSimulation` & `runGhostSimulation` cleanly while retaining `openCareerGoalModal`.)* |
| **Audio Toggle** (`.audio-toggle-btn`) | `style.css:750–768` | **PRUNE** | Zero HTML button, zero audio files, zero Web Audio API engine. Remove `style.css:750–768`. |
| **Legacy PDF.js Canvas Viewer** (`.pdf-viewer-*`, `#pdf-page-info`, `@keyframes slideDown`) | `style.css:2426–2488, 3400–3436` | **PRUNE** | Obsolete canvas viewer replaced by `#doc-preview-modal`. Remove both desktop (`2426–2488`) and mobile (`3400–3436`) CSS blocks. |
| **Dead CSS Selectors & Keyframes** | `style.css:85` (`.btn-enter-cyber.active { animation: none !important; }` reduced-motion override **only**), `86` (`.cyberCore, .innerIco, .particlesMesh`), `497–501` (`@keyframes pulseBtn`), `1608–1622` (`.avatar-status-badge`), `2021–2033` (`.sim-modal-close`), `2491` (`/* .certificates-section {} */`), `2686–2692` (`.certificate-body`) | **PRUNE** | Only the reduced-motion `animation: none !important;` override at `style.css:85` is redundant (since `@keyframes pulseBtn` at `style.css:497–501` is unused) and can be pruned — **explicitly preserve** `.btn-enter-cyber.active { display: inline-flex; }` at `style.css:493–495` because `main.js:121` actively executes `enterBtn.classList.add('active')` on `#enter-btn`. All other listed selectors/keyframes (`L86`, `L497–501`, `L1608–1622`, `L2021–2033`, `L2491`, `L2686–2692`) are unreferenced across HTML/JS and can be removed cleanly. |
| **Unused `cdnjs` Preconnect** | `index.html:46` | **PRUNE** | `<link rel="preconnect" href="https://cdnjs.cloudflare.com">` serves zero resources. Remove line. |
| **Legacy Recruiter Panel Selectors** | `main.js:849–850, 877` (`recruiter-panel`, `recruiter-toggle`, `.recruiter-panel-link`) | **PRUNE** | IDs/classes do not exist in HTML; only `#recruiter-widget`, `#recruiter-widget-btn`, `.recruiter-widget-link` exist. |
| **Obsolete `window.*` Globals** | `main.js:364, 403, 439, 461, 484, 512, 815` | **PRUNE** | Once all 9 inline `onclick` handlers are migrated to `addEventListener`, remove global `window.*` attachments to keep module scope encapsulated. |

---

## 5. Workstream 4 — Performance & Idle CPU/GPU Drain

### 5.1 Matrix Rain (`main.js:557–589`)
- **Problem:** `setInterval(drawMatrix, 40)` runs unconditionally on `DOMContentLoaded` (`main.js:1191`) on both pages even though `#matrix-canvas` starts at `opacity: 0` (`style.css:583`). Continues drawing 25 FPS when `document.hidden === true` or `prefers-reduced-motion: reduce` is active, and never recalculates `columns`/`drops` on resize.
- **Fix:**
  - Do NOT start the draw loop on load. Expose `startMatrix()` / `stopMatrix()` (toggled by terminal `matrix` command when `#matrix-canvas.active` is present).
  - Replace `setInterval` with a throttled `requestAnimationFrame` loop (~40ms step) or managed timer that immediately pauses when `!canvas.classList.contains('active')`, `document.hidden`, or `prefers-reduced-motion: reduce`.
  - Add a debounced `window.addEventListener('resize', ...)` handler (active only or updating dimensions/drops safely) and sync rain color with the active theme CSS variable (`--neon-green` / `--neon-cyan`).

### 5.2 Avatar Interactive Tilt (`main.js:887–949`)
- **Problem:** `requestAnimationFrame(renderTilt)` runs infinitely every frame even when `isHovered === false`, `document.hidden === true`, on touch devices, or under `prefers-reduced-motion: reduce`. Also `currentRotX` and `currentRotY` are not reset on `mouseleave`, and the `850ms` `setTimeout` (`L931–936`) is not cleared if the cursor re-enters.
- **Fix:**
  - Guard `initAvatarInteractiveTilt()` with `window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
  - Store `rafId = null` and `leaveTimer = null`. Start rAF **only** on `mouseenter` (clearing `leaveTimer` if pending).
  - On `mouseleave`, set `targetRotX = 0; targetRotY = 0; currentRotX = 0; currentRotY = 0;`, stop `rafId` (`cancelAnimationFrame(rafId); rafId = null;`), and run the CSS return transition safely.
  - Pause/stop active rAF on `visibilitychange` (`document.hidden`).

### 5.3 Three.js Neural Constellation (`main.js:1, 136–359`)
- **Problem:** Top-level static `import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'` (`main.js:1`) stalls all critical UI initialization (`initHamburgerMenu`, `initPreloader`, `initDocPreview`, `initTerminal`) on external CDN latency. `animate()` (`L266–343`) executes an $O(N^2)$ edge loop over `NODE_COUNT = 135` every frame even when `document.hidden`, while `#cyber-preloader` covers the viewport, or under `prefers-reduced-motion: reduce`. `index.html:45` preconnect for `cdn.jsdelivr.net` lacks `crossorigin`, and `certificates.html` lacks it altogether.
- **Fix:**
  - Replace top-level static `import` (`main.js:1`) with dynamic `const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');` inside `async function init3D()`, invoked non-blockingly after synchronous UI initializers on `DOMContentLoaded`.
  - Add `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>` to both `index.html:45` and `certificates.html` `<head>`.
  - Reduce `NODE_COUNT` on mobile/narrow viewports (e.g., `window.innerWidth < 768 ? 55 : 135`) and reduce `devicePixelRatio` cap (`Math.min(window.devicePixelRatio, 1.5)` on mobile / `2` on desktop).
  - Pause `animate()` (`cancelAnimationFrame`) whenever `document.hidden` is true or `#cyber-preloader` is visible (`!preloader.classList.contains('fade-out')` and `display !== 'none'`). Because `init3D()` runs `await import(...)` asynchronously while `initPreloader()` runs synchronously (`main.js:1188–1189`), `init3D()` MUST check `#cyber-preloader` DOM/class state immediately after `await import(...)` AND listen for `'preloader:dismissed'` (plus `visibilitychange`) so it never misses a synchronous preloader bypass/dismiss.
  - Under `prefers-reduced-motion: reduce`, render **one** static constellation frame (`renderer.render(scene, camera)`) without starting the continuous `rAF` loop, skip `mousemove` parallax listener on touch/reduced-motion devices, and re-invoke `renderer.render(scene, camera)` once whenever the active theme changes.

### 5.4 Google Fonts & Compositor `will-change` Optimization
- **Problem:** `style.css:2` uses `@import url(...)` inside render-blocking CSS, causing a sequential network waterfall and loading unused font weights (`Fira Code:300`, `Inter:300,500,600`). `certificates.html` lacks Google Fonts `preconnect` hints. `style.css:1471, 1535, 1801, 1862` apply permanent `will-change` to `.cyber-avatar-card`, `.hero-avatar-img`, `.skill-card`, and `.project-card` even when idle.
- **Fix:**
  - Remove `@import` from `style.css:2`.
  - Add `<link rel="preconnect" href="https://fonts.googleapis.com">`, `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`, and `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Orbitron:wght@400;600;700;900&family=Inter:wght@400;700&display=swap">` to `<head>` of **both** `index.html` and `certificates.html`. (Using standard `<link rel="stylesheet">` avoids inline `onload="..."` handlers that would conflict with strict CSP `script-src`.)
  - Remove permanent `will-change` from idle `.cyber-avatar-card`, `.hero-avatar-img`, `.skill-card`, `.project-card` (`style.css:1471, 1535, 1801, 1862`), scoping `will-change: transform` strictly to `.is-tilting` or `@media (hover: hover) and (pointer: fine)` `:hover` states. Pause `.ambient-glow-mesh` animation under `prefers-reduced-motion: reduce` (already covered by global rule, plus explicit `animation: none` / `will-change: auto`).

---

## 6. Workstream 5 — Security, CSP, DOM XSS Hardening & Vercel Modernization

### 6.1 Migrate Inline `onclick` Handlers & Inline Analytics `<script>` Stubs
- **9 Inline `onclick` Handlers to Remove:**
  - `index.html:107` & `certificates.html:74`: `#sim-modal` close button -> give `id="sim-modal-close"` / `.js-close-sim-modal` and bind in `main.js`.
  - `index.html:130` & `certificates.html:97`: `#doc-preview-modal` close button -> bind `.btn-doc-close` in `main.js`.
  - `index.html:177` & `certificates.html:144`: `.status-badge` -> convert `<div class="status-badge" onclick="...">` to `<button type="button" class="status-badge" id="career-goal-btn" aria-haspopup="dialog">` and bind in `main.js`.
  - `index.html:517`: Resume HUD Preview button -> add `class="js-open-resume-preview"` / `data-doc-url="my_resume.pdf"` (with title/issuer data attributes) and bind in `main.js`.
  - `index.html:886` & `certificates.html:835`: Recruiter widget "Preview Resume" link -> add `class="js-open-resume-preview"` / `data-doc-url="my_resume.pdf"` and call `e.preventDefault(); openDocPreview(...)` via `main.js`.
- **4 Inline Analytics `<script>` Stubs to Remove (`index.html:51–55, 59–63`; `certificates.html:18–22, 26–30`):**
  - Move `window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };` and `window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };` into an external non-module script `analytics-init.js` loaded before the two `<script defer src="/_vercel/...">` tags (or at the top of `main.js` before deferred Vercel scripts execute, noting `defer` vs `type="module"` execution order — a small external `<script defer src="analytics-init.js"></script>` placed immediately before `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js` guarantees synchronous/defer queue initialization order without inline `<script>`).

### 6.2 Replace All 11 `innerHTML` Calls in `main.js` with Safe DOM APIs
Replace every `innerHTML` usage (`main.js:104, 371, 410, 446, 762, 768, 774, 779, 785, 807, 1178`) with `document.createElement`, `textContent`, `DocumentFragment`, and `replaceChildren()`, and move inline `style="..."` strings inside JS into CSS utility classes in `style.css` (e.g., `.text-neon-cyan`, `.text-neon-green`, `.text-neon-pink`, `.text-accent-purple`, `.text-accent-amber`, `.sim-heading`, `.sim-body`, `.sim-status`, `.update-item--live`):

1. `main.js:104` (`bootLogs` in `initPreloader`): represent each log line as structured token segments `{ text, className }` and build `<span>` elements with `textContent`.
2. `main.js:371` (`runRarSimulation`): `output.replaceChildren(createSimLine('[STARTING RAR PIPELINE SIMULATION...]'))`.
3. `main.js:410` (`runGhostSimulation`): `output.replaceChildren(createSimLine('[INITIALIZING ZERO-TRUST EPHEMERAL MESH...]'))`.
4. `main.js:446` (`openCareerGoalModal`): build structured DOM elements (`createElement` + `textContent` + CSS classes) via `DocumentFragment` + `output.replaceChildren(frag)`.
5. `main.js:762` (`initTerminal` command echo): build `<span class="terminal-prompt">` + `document.createTextNode(' ' + rawVal)` (no `escapeHTML` + `innerHTML` needed).
6. `main.js:768` (`clear` command): `body.replaceChildren()`.
7. `main.js:774` (`matrix` toggle output): build `<span class="text-neon-green">` + text node.
8. `main.js:779` (`commands[val]` dictionary `L665–719`): refactor `commands` entries from raw HTML strings to structured descriptor arrays or builder functions returning `DocumentFragment` using `createElement` + `textContent` (including the `/certificates` `<a>` link in `certs`/`certificates`).
9. `main.js:785` (unrecognized command error): build text nodes + `<span class="text-neon-cyan">help</span>` safely using `textContent` on `val` (eliminating XSS sink on user input).
10. `main.js:807` (Tab autocomplete matches): `outLine.textContent = matches.join('  ')`.
11. `main.js:1178` (`initRecentUpdatesWidget` GitHub commits feed): replace template literal string interpolation (`L1158–1178`, where `timeStr` and `shaShort` were unescaped alongside `sanitize(rawMsg)`) with `createElement` + `textContent` for every `.update-item` (`timeStr`, `shaShort`, `rawMsg`, `<code>main</code>`) and `updatesList.replaceChildren(frag)`.

### 6.3 External Link Security (`rel="noopener noreferrer"`) & Deprecated Header / Meta Cleanup
- **`.btn-cert-view` Links (27 total):** Add `rel="noopener noreferrer"` alongside `target="_blank"` on all **6** links in `index.html` (`L638, 667, 696, 725, 754, 783`) and all **21** links in `certificates.html` (`L304, 328, 352, 376, 400, 424, 448, 472, 496, 520, 544, 568, 592, 616, 640, 664, 688, 712, 736, 760, 784`).
- **Invalid `<meta>` Removal:** Remove `<meta http-equiv="X-Content-Type-Options" content="nosniff">` from `index.html:36` and `certificates.html:10` (already delivered as HTTP header in `vercel.json:48–50`).
- **Deprecated HTTP Headers in `vercel.json`:**
  - Remove `X-XSS-Protection` (`vercel.json:64–66`).
  - Remove `interest-cohort=()` from `Permissions-Policy` (`vercel.json:57`), keeping `camera=(), microphone=(), geolocation=(), payment=(), usb=()`.

### 6.4 Tightening CSP & Modernizing `vercel.json`
- **CSP Hardening (`vercel.json:40–42`):**
  - `script-src`: remove `'unsafe-inline'` -> `script-src 'self' https://cdn.jsdelivr.net https://va.vercel-scripts.com;` (after Task 6.1 migrates all 9 `onclick` handlers and 4 inline analytics `<script>` stubs).
  - `object-src`: tighten `'self'` -> `object-src 'none';` (valid because `#doc-preview-modal` uses `<iframe>` + `<a>` fallback, zero `<object>`/`<embed>`).
  - `img-src`: tighten `'self' data: https:` -> `img-src 'self' data:;` (all images are local).
  - `form-action`: tighten `'self' https://mail.google.com` -> `form-action 'self';`.
  - Add `upgrade-insecure-requests;`.
  - **CRITICAL R2 `style-src` Caveat:** `#contact` (`index.html:841–870`) contains inline `style="..."` attributes, and R2 prohibits editing `#contact`. Therefore, `style-src` **MUST retain `'self' 'unsafe-inline' https://fonts.googleapis.com`** under R2 so `#contact` layout/colors are not blocked by CSP in browsers. (Document this explicitly in `vercel.json` comments/docs; non-`#contact` JS `style` strings can still be cleaned up into classes.)
- **Modernizing `vercel.json` Routing & Caching (`vercel.json:6–35`):**
  - Remove the legacy `"routes"` array (`vercel.json:6–25`), which is incompatible with top-level `"cleanUrls": true`, `"trailingSlash": false`, and `"headers"`.
  - With `"cleanUrls": true`, `/certificates` automatically serves `certificates.html` and `/certificates.html` redirects cleanly to `/certificates`.
  - For probe-path shielding (`/.git`, `/.env`, `/.agents`, `/package.json`, `/package-lock.json`, `/vercel.json`, `/serve.json`, and `/docs/`): note that Vercel `"rewrites"` pointing to static `/404.html` return **HTTP `200 OK` (soft 404)** for existing files (`/package.json`, `/package-lock.json`, `/vercel.json`, `/serve.json`, `/docs/...`), whereas dotfile paths (`/.git`, `/.env`, `/.agents`) are already shielded by Vercel's dotfile rules or need explicit blocking. Evaluate the trade-off and choose a strict HTTP `404` mechanism: either route those paths via `"rewrites"` to a tiny Vercel Serverless/Edge 404 endpoint (e.g., `api/not-found.js` returning status `404` with `404.html` body) OR exclude non-runtime files (`/docs`, `README.md`, `serve.json`, etc.) via `.vercelignore` (noting `"redirects"` only supports `301`/`302`/`307`/`308` rather than `404`, and legacy `"routes"` is incompatible with top-level `"cleanUrls"`/`"headers"`). Add a static `404.html` page, verify exact `path-to-regexp` `source` syntax via `npx vercel build`, and verify real HTTP `404` status codes via `curl -I /package.json` and `curl -I /vercel.json`.
  - Expand `"headers"` `Cache-Control` rules beyond `/(.*)\\.(css|js)` (`L27–35`):
    - HTML / clean routes (`/`, `/index.html`, `/certificates`): `public, max-age=0, must-revalidate`
    - CSS & JS (`/style.css`, `/main.js`, `/analytics-init.js`): `public, max-age=0, must-revalidate` (or versioned immutable if hashed)
    - Static PDFs & Images (`/(.*)\\.(pdf|png|jpg|jpeg|webp|svg|ico)`): `public, max-age=604800, stale-while-revalidate=86400`
    - `/(robots\\.txt|sitemap\\.xml)`: `public, max-age=3600, must-revalidate`

---

## 7. Workstream 6 — SEO & Accessibility

### 7.1 Absolute Social Images, `certificates.html` SEO & `<h1>`, `sitemap.xml`, `robots.txt`
- **Fix Relative OG/Twitter Image (`index.html:17, 27`):** Update `content="profile_picture.png"` to `content="https://www.jyotirmaybiswas.tech/profile_picture.png"`.
- **Update `certificates.html` `<head>` (`certificates.html:4–34`) & `<h1>` (`L253`):**
  - Add complete `og:*` (`type`, `url`, `title`, `description`, `image` -> `https://www.jyotirmaybiswas.tech/profile_picture.png`, `site_name`, `locale`) and `twitter:*` (`card`, `url`, `title`, `description`, `image`, `creator`) meta tags.
  - Add `<meta name="theme-color" content="#05070f">`, `<meta name="author" content="Jyotirmay Biswas">`, `<meta name="robots" content="index, follow">`, and `preconnect` hints (`fonts.googleapis.com`, `fonts.gstatic.com`, `cdn.jsdelivr.net`).
  - Convert `<h2 class="section-title">CERTIFICATES & ACHIEVEMENTS</h2>` (`certificates.html:253`) to `<h1 class="section-title">CERTIFICATES & ACHIEVEMENTS</h1>` (also ensuring modal `<h3>` titles in `index.html:102, 118` and `certificates.html:69, 85` don't confuse outline hierarchy — or use `<h2 class="doc-modal-title">` / `<p>` or keep semantic `<h2>` inside hidden `role="dialog"`).
- **Add `sitemap.xml` & Update `robots.txt`:**
  - Create `sitemap.xml` at repository root listing canonical URLs `https://www.jyotirmaybiswas.tech/` and `https://www.jyotirmaybiswas.tech/certificates` (`<changefreq>`, `<priority>`).
  - Append `Sitemap: https://www.jyotirmaybiswas.tech/sitemap.xml` (and optionally `Disallow: /docs/`) to `robots.txt`.

### 7.2 JSON-LD Structured Data
- Add `<script type="application/ld+json">` (does **not** execute as JS and does **not** require `script-src 'unsafe-inline'`):
  - **`index.html`:** `@graph` containing `Person` (`name`: `"Jyotirmay Biswas"`, `jobTitle`: `"Aspiring AI Engineer & Data Scientist"`, `url`: `"https://www.jyotirmaybiswas.tech/"`, `image`: `"https://www.jyotirmaybiswas.tech/profile_picture.png"`, `email`: `"mailto:jyotirmaybiswas.workspace@gmail.com"`, `address`: `Kolkata, India`, `sameAs`: GitHub & LinkedIn, `alumniOf`: `"Dr. Sudhir Chandra Sur Institute of Technology and Sports Complex"` & `"K. G. Engineering Institute"`, `knowsAbout`: verified AI/ML/Data Science skills) + `WebSite` (`url`, `name`, `author`).
  - **`certificates.html`:** `@graph` containing `CollectionPage` (`url`: `"https://www.jyotirmaybiswas.tech/certificates"`, `name`, `about`, `numberOfItems`: `21`) + `BreadcrumbList` (`Home` -> `Certificates`).

### 7.3 ARIA `tablist`/`tab`/`tabpanel`, Modal Focus Traps & Semantic `.status-badge`
- **Resume Tabs (`index.html:534–608`, `main.js:592–606`):**
  - Add `role="tablist" aria-label="Resume Sections"` to `.resume-tabs` (`L534`).
  - Add `role="tab"`, `id="tab-btn-objective"` (etc.), `aria-selected="true|false"`, `aria-controls="tab-objective"` (etc.), and roving `tabindex="0|-1"` on `.tab-btn` elements (`L535–538`).
  - Add `role="tabpanel"`, `aria-labelledby="tab-btn-objective"` (etc.), `tabindex="0"`, and `hidden` attribute on inactive `.tab-content` panels (`L542, 550, 569, 600`).
  - Update `initResumeTabs()` (`main.js:592–606`) to update `aria-selected`, `tabindex`, and `hidden` on switch, and handle `ArrowLeft`, `ArrowRight`, `Home`, and `End` keys with focus movement.
- **Dialogs & Shared Focus-Trap Utility (`index.html:100, 113`, `certificates.html:67, 80`, `main.js:362–538`):**
  - Add `role="dialog" aria-modal="true" aria-labelledby="sim-modal-title"` to `#sim-modal` (`index.html:100`, `certificates.html:67`).
  - Implement a shared `trapFocus(modalEl, openerEl)` / `releaseFocus()` utility in `main.js` used by both `#sim-modal` (`runRarSimulation`, `runGhostSimulation`, `openCareerGoalModal`, `closeSimModal`) and `#doc-preview-modal` (`openDocPreview`, `closeDocPreview`):
    - Save `document.activeElement` before opening.
    - Move initial focus to the first focusable element (or close button) inside the active modal.
    - Intercept `Tab` / `Shift+Tab` to wrap within visible focusable elements inside the modal.
    - Restore focus to the saved opener element when closed via button, backdrop click, or `Escape`.
- **Semantic `<button>` for `.status-badge` (`index.html:177–180`, `certificates.html:144–147`):**
  - Replace `<div class="status-badge" onclick="openCareerGoalModal()" ...>` with `<button type="button" class="status-badge" id="career-goal-btn" aria-haspopup="dialog" title="Click to view Career Goal & Learning Roadmap">`. Ensure `style.css` resets button border/font inheritance cleanly without changing visual appearance.

---

## 8. End-to-End Verification Matrix (For Implementation Run)

| Verification Area | Tool / Command | Pass Criteria |
|---|---|---|
| **Scope & R2 Boundary Guard** | `git diff -- index.html` (or file hash/section diff on `index.html:834–875` and asset SHA-256 hashes) | Zero changes inside `#contact` (`index.html:834–875`); zero changes to `profile_picture.png`, `favicon.jpg`, `my_resume.pdf`, `certificates/*.pdf`. |
| **Certificate 1:1 Integrity** | PowerShell `Compare-Object` between `certificates/*.pdf` and `certificates.html` hrefs | Zero diff; all 21 `.certificate-card` nodes have `data-category` & `data-year`. |
| **Security & Static Hygiene** | PowerShell `Select-String` across `index.html`, `certificates.html`, `main.js` | 0 `on\w+=` handlers; 0 inline executable `<script>` tags; 0 `X-Content-Type-Options` `<meta>` tags; 0 `innerHTML`/`outerHTML`/`insertAdjacentHTML` in `main.js`; 0 `target="_blank"` links missing `noopener noreferrer`. |
| **Vercel Schema & Headers** | `npx vercel build` + `curl -I` on preview/local server (`/` , `/certificates`, `/package.json`, `/vercel.json`) | Zero `routes`+`headers` schema errors; `Content-Security-Policy` excludes `script-src 'unsafe-inline'`, sets `object-src 'none'`, `img-src 'self' data:`, `form-action 'self'`, `upgrade-insecure-requests`, retains `style-src 'unsafe-inline'` for R2 `#contact`; zero `X-XSS-Protection` / `interest-cohort`; `curl -I /package.json` and `curl -I /vercel.json` return HTTP `404` (no `200` soft-404). |
| **Responsive & Touch Matrix** | Headless/DevTools viewport sweep at `375px`, `768px`, `992px`, `1280px`, `1560px`, `1561px`, `1650px`, `1840px`, `1920px` + touch emulation | Zero `.navbar`/`.recent-updates-widget` overlap at all widths; content-first hero on mobile; preloader skips on `/certificates` & repeat visits; `.updates-dropdown-menu` & `.visitor-tooltip` toggle cleanly on tap without sticking or clipping; mobile PDF fallback renders in `#doc-preview-modal`. |
| **Idle Performance & Fonts** | Chrome DevTools Performance (10s idle trace) & Network tab | 0 `drawMatrix` calls and 0 `renderTilt` frames when idle; `animate()` pauses on `document.hidden` and `prefers-reduced-motion`; dynamic Three.js load after UI init; parallel `<link>` Google Fonts (`Fira Code 400,500,600,700`, `Orbitron 400,600,700,900`, `Inter 400,700`). |
| **SEO & Accessibility** | Lighthouse / axe DevTools / W3C validator / keyboard-only walkthrough | Zero console CSP errors; `<h1>` present on both pages; valid JSON-LD; absolute `og:image`/`twitter:image`; `/robots.txt` + `/sitemap.xml` valid; arrow-key `.resume-tabs` navigation; modal focus trap & focus restoration; `.status-badge` reachable via `Tab`. |
