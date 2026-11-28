# Bundle B Actionable To-Do List (`e:\my portfolio`)

**Status:** Execution-Ready Checklist (Planning-Only Run — Zero Source/Asset Edits Yet)  
**Companion Plan:** `docs/BUNDLE_B_IMPLEMENTATION_PLAN.md`  
**Primary Domain:** `https://www.jyotirmaybiswas.tech/`  

---

## Explicit Out-of-Scope / Excluded Items (R2 Guardrails)
During Bundle B execution, the following MUST remain completely untouched:
- **`#contact` (`index.html:834–875`):** Do NOT edit `#contact`, add a contact form, convert phone/email links to `tel:`/`mailto:`, add `#contact` copy buttons, or alter `#contact` inline styles.
- **Existing Image & PDF Assets (`profile_picture.png`, `favicon.jpg`, `my_resume.pdf`, `certificates/*.pdf`):** Do NOT modify, resize, convert, or compress any existing image or PDF file.
- **Bundle C Documentation:** Do NOT create `PRD.md`, `DESIGN.md`, or `MEMORY.md`.

---

## Phase 1 — Dead Code Pruning & Structural HTML/Asset-Link Hygiene

- [ ] **B-1.1 — Prune dead CSS selectors, keyframes & unused preconnect**
  - **Priority:** `P2`
  - **Dependencies:** None (safe first cleanup to simplify `style.css` line map).
  - **Target(s):**
    - `style.css:750–768` (`.audio-toggle-btn`)
    - `style.css:2426–2488, 3400–3436` (legacy `.pdf-viewer-container`, `.pdf-viewer-header`, `.pdf-viewer-wrapper`, `.pdf-loading`, `.pdf-error`, `.pdf-controls`, `#pdf-page-info`, `@keyframes slideDown`)
    - `style.css:85` (`.btn-enter-cyber.active { animation: none !important; }` reduced-motion override **only** — **explicitly preserve** `.btn-enter-cyber.active { display: inline-flex; }` at `style.css:493–495`, which `main.js:121` actively executes via `enterBtn.classList.add('active')`), `style.css:86` (`.cyberCore, .innerIco, .particlesMesh`), `style.css:497–501` (`@keyframes pulseBtn` — unused), `style.css:1608–1622` (`.avatar-status-badge`), `style.css:2021–2033` (`.sim-modal-close`), `style.css:2491` (`/* .certificates-section {} */`), `style.css:2686–2692` (`.certificate-body`)
    - `index.html:46` (`<link rel="preconnect" href="https://cdnjs.cloudflare.com">`)
  - **Action:** Remove only the listed unused CSS blocks/comments (`style.css:85` reduced-motion `animation: none !important;` override, `L86`, `L497–501`, `L750–768`, `L1608–1622`, `L2021–2033`, `L2426–2488`, `L2491`, `L2686–2692`, `L3400–3436`) and the unused `cdnjs.cloudflare.com` `<link rel="preconnect">`. Keep `.btn-enter-cyber.active { display: inline-flex; }` (`style.css:493–495`) intact for `#enter-btn` (`main.js:121`).
  - **Acceptance Check:** `Select-String -Path "style.css","index.html","certificates.html","main.js" -Pattern "audio-toggle-btn|pdf-viewer-|pdf-page-info|cyberCore|pulseBtn|avatar-status-badge|sim-modal-close|certificate-body|cdnjs\.cloudflare\.com"` returns 0 matches, AND `Select-String -Path "style.css" -Pattern "\.btn-enter-cyber\.active"` still returns the preserved rule at `style.css:493–495`.

- [ ] **B-1.2 — Prune dead JS legacy recruiter fallbacks & fix `certificates.html` comment numbering**
  - **Priority:** `P2`
  - **Dependencies:** None.
  - **Target(s):**
    - `main.js:849–850, 877` (`recruiter-panel`, `recruiter-toggle`, `.recruiter-panel-link`)
    - `certificates.html:285–788` (duplicate `<!-- 3. -->` at `L333` and `L357`)
  - **Action:** Remove unused fallback selectors (`recruiter-panel`, `recruiter-toggle`, `.recruiter-panel-link`) in `initRecruiterWidget()`, leaving `#recruiter-widget`, `#recruiter-widget-btn`, and `.recruiter-widget-link`. Renumber certificate card comments sequentially `<!-- 1. ... -->` through `<!-- 21. ... -->` across all 21 `.certificate-card` blocks.
  - **Acceptance Check:** `certificates.html` contains exactly 21 sequential comments `1.`–`21.` matching 21 `.certificate-card` nodes; `main.js` has 0 references to `recruiter-panel` or `recruiter-toggle`.

- [ ] **B-1.3 — Add `rel="noopener noreferrer"` to all 27 `.btn-cert-view` links**
  - **Priority:** `P0`
  - **Dependencies:** None.
  - **Target(s):**
    - `index.html:638, 667, 696, 725, 754, 783` (6 links)
    - `certificates.html:304, 328, 352, 376, 400, 424, 448, 472, 496, 520, 544, 568, 592, 616, 640, 664, 688, 712, 736, 760, 784` (21 links)
  - **Action:** Add `rel="noopener noreferrer"` to every `.btn-cert-view` `<a ... target="_blank">` element across both HTML files.
  - **Acceptance Check:** `Select-String -Path "index.html","certificates.html" -Pattern 'target="_blank"' | Where-Object { $_.Line -notmatch 'noopener noreferrer' }` returns 0 matches.

---

## Phase 2 — Security, CSP, Inline Handlers, `innerHTML` & `vercel.json`

- [ ] **B-2.1 — Migrate all 9 inline `onclick` handlers to `main.js` `addEventListener` bindings**
  - **Priority:** `P0`
  - **Dependencies:** None.
  - **Target(s):**
    - `index.html:107, 130, 177, 517, 886`
    - `certificates.html:74, 97, 144, 835`
    - `main.js:364, 403, 439, 461, 484, 512, 815` (`initSimulators`, `initDocPreview`, `window.*` globals)
  - **Action:**
    1. Replace `onclick="closeSimModal()"` (`index.html:107`, `certificates.html:74`) with `id="sim-modal-close"` / `.js-close-sim-modal` bound in `initSimulators()`.
    2. Replace `onclick="closeDocPreview()"` (`index.html:130`, `certificates.html:97`) by binding `.btn-doc-close` inside `initDocPreview()`.
    3. Convert `<div class="status-badge" onclick="openCareerGoalModal()">` (`index.html:177`, `certificates.html:144`) to `<button type="button" class="status-badge" id="career-goal-btn" aria-haspopup="dialog">` and bind click in `initSimulators()`.
    4. Replace `onclick="openDocPreview(...)"` on Resume HUD button (`index.html:517`) and Recruiter Widget Resume links (`index.html:886`, `certificates.html:835`) with `.js-open-doc-preview` + `data-doc-url="my_resume.pdf"` / `data-doc-title` / `data-doc-issuer` handled via delegated listener in `initDocPreview()`.
    5. Remove all obsolete `window.*` exports (`runRarSimulation`, `runGhostSimulation`, `openCareerGoalModal`, `closeSimModal`, `openDocPreview`, `closeDocPreview`, `copyMarkdownResume`) from `main.js`.
  - **Acceptance Check:** `Select-String -Path "index.html","certificates.html" -Pattern '\bon\w+\s*='` returns 0 matches; clicking all 9 UI triggers works identically in browser.

- [ ] **B-2.2 — Move 4 inline Vercel Analytics/Speed Insights `<script>` stubs out of HTML**
  - **Priority:** `P0`
  - **Dependencies:** None.
  - **Target(s):**
    - `index.html:50–64`
    - `certificates.html:17–31`
    - New external file `analytics-init.js` (loaded via `<script defer src="analytics-init.js"></script>` immediately before `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`)
  - **Action:** Extract `window.va` and `window.si` queue stub definitions into `analytics-init.js` and replace the 4 inline `<script>` blocks in `index.html` and `certificates.html` with `<script defer src="analytics-init.js"></script>` preceding the two `/_vercel/` deferred scripts.
  - **Acceptance Check:** Zero inline executable `<script>` tags remain in `index.html` or `certificates.html`; `window.va` and `window.si` are defined before `/_vercel/` scripts run.

- [ ] **B-2.3 — Replace all 11 `innerHTML` calls in `main.js` with safe DOM APIs**
  - **Priority:** `P0`
  - **Dependencies:** None.
  - **Target(s):**
    - `main.js:104` (`bootLogs`), `371` (`runRarSimulation`), `410` (`runGhostSimulation`), `446` (`openCareerGoalModal`), `665–719, 762, 768, 774, 779, 785, 807` (`initTerminal`), `1158–1178` (`initRecentUpdatesWidget` GitHub commits)
    - `style.css` (add semantic text/status utility classes replacing inline `style="..."` inside JS templates)
  - **Action:** Refactor all 11 `innerHTML` assignments to `document.createElement`, `textContent`, `DocumentFragment`, and `replaceChildren()`. Refactor `bootLogs` (`L81–88`), `commands` (`L665–719`), `openCareerGoalModal` (`L446–457`), and GitHub `commits` renderer (`L1158–1178`) to construct DOM nodes without HTML string interpolation (`sanitize()`/`escapeHTML()` are no longer needed once `textContent` is used everywhere).
  - **Acceptance Check:** `Select-String -Path "main.js" -Pattern "innerHTML|outerHTML|insertAdjacentHTML|document\.write"` returns 0 matches; terminal commands, preloader logs, modals, and GitHub live feed render cleanly with zero HTML injection risk.

- [ ] **B-2.4 — Remove invalid `<meta http-equiv="X-Content-Type-Options">` and deprecated HTTP headers**
  - **Priority:** `P1`
  - **Dependencies:** None.
  - **Target(s):**
    - `index.html:36`, `certificates.html:10`
    - `vercel.json:56–58, 64–66`
  - **Action:** Delete `<meta http-equiv="X-Content-Type-Options" content="nosniff">` from both HTML `<head>`s; remove `X-XSS-Protection` (`vercel.json:64–66`) and retired `interest-cohort=()` (`vercel.json:57`) from `Permissions-Policy`.
  - **Acceptance Check:** `Select-String -Path "index.html","certificates.html","vercel.json" -Pattern "X-Content-Type-Options|X-XSS-Protection|interest-cohort"` returns only the valid HTTP header key at `vercel.json:48`.

- [ ] **B-2.5 — Tighten CSP & modernize `vercel.json` routing and caching**
  - **Priority:** `P0`
  - **Dependencies:** Requires `B-2.1` and `B-2.2` complete before removing `'unsafe-inline'` from `script-src` (and `B-5.2` mobile fallback using `<a>`/`<iframe>` rather than `<object>`/`<embed>`).
  - **Target(s):** `vercel.json:1–70` (plus static `404.html`, and optional `api/not-found.js` / `.vercelignore` for strict HTTP `404` probe shielding)
  - **Action:**
    1. Update `Content-Security-Policy` (`vercel.json:40–42`):
       - `script-src 'self' https://cdn.jsdelivr.net https://va.vercel-scripts.com;` (drop `'unsafe-inline'`)
       - `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;` (**must retain `'unsafe-inline'` under R2** because `#contact` at `index.html:841–870` uses inline `style="..."` and cannot be modified)
       - `object-src 'none';`
       - `img-src 'self' data:;`
       - `form-action 'self';`
       - Append `upgrade-insecure-requests;`
    2. Remove legacy `"routes"` array (`vercel.json:6–25`), relying on `"cleanUrls": true` & `"trailingSlash": false`. Note that Vercel `"rewrites"` pointing to static `/404.html` return **HTTP `200 OK` (soft 404)** for existing files (`/package.json`, `/package-lock.json`, `/vercel.json`, `/serve.json`, `/docs/...`), while dotfiles (`/.git`, `/.env`, `/.agents`) are already shielded by Vercel or blocked explicitly. Evaluate the trade-off and choose a strict `404` mechanism: either route probe paths via `"rewrites"` to a tiny Vercel Serverless/Edge 404 endpoint (e.g., `api/not-found.js` returning status `404` with `404.html`) OR exclude non-public files via `.vercelignore` (noting `"redirects"` does not support `404` and `"routes"` is legacy). Add `404.html` and verify exact Vercel `path-to-regexp` `source` syntax via `npx vercel build`.
    3. Expand `"headers"` `Cache-Control` rules for HTML/clean routes (`public, max-age=0, must-revalidate`), static PDFs/images (`public, max-age=604800, stale-while-revalidate=86400`), and `robots.txt`/`sitemap.xml` (`public, max-age=3600, must-revalidate`).
  - **Acceptance Check:** `npx vercel build` succeeds with zero schema warnings (`path-to-regexp` `source` patterns valid); `curl -I /package.json` and `curl -I /vercel.json` return HTTP `404` (not `200` soft-404); browser console shows zero CSP violations on `/` and `/certificates`; `curl -I` confirms `script-src` has no `'unsafe-inline'` and no `X-XSS-Protection`.

---

## Phase 3 — Performance & Idle CPU/GPU Optimization

- [ ] **B-3.1 — Gate `drawMatrix()` on `.active`, `document.hidden`, `prefers-reduced-motion`, and debounced resize**
  - **Priority:** `P1`
  - **Dependencies:** None.
  - **Target(s):** `main.js:557–589, 769–775, 1191` (`initMatrixRain`, terminal `matrix` handler)
  - **Action:** Do NOT start `setInterval(drawMatrix, 40)` on `DOMContentLoaded`. Start the animation loop only when `#matrix-canvas` has `.active`, stop immediately when `.active` is removed, pause/resume via `visibilitychange` (`document.hidden`), skip completely if `prefers-reduced-motion: reduce` matches, and add a debounced `resize` handler recalculating `canvas.width`, `canvas.height`, `columns`, and `drops`.
  - **Acceptance Check:** 10s Chrome DevTools Performance recording on idle page load shows **0** `drawMatrix` executions; toggling `matrix` starts rain and pausing tab stops it.

- [ ] **B-3.2 — Fix `renderTilt()` idle `rAF` drain, timer leak & touch/reduced-motion gating**
  - **Priority:** `P1`
  - **Dependencies:** None.
  - **Target(s):** `main.js:887–949` (`initAvatarInteractiveTilt`)
  - **Action:** Return early unless `matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches`. Start `requestAnimationFrame(renderTilt)` only on `mouseenter` (clearing any pending `leaveTimer`), cancel `rAF` on `mouseleave` and `document.hidden`, and reset `currentRotX = 0; currentRotY = 0;` on `mouseleave`.
  - **Acceptance Check:** 10s idle Performance trace with cursor off `.cyber-avatar-card` shows **0** `renderTilt` frames; rapid hover/leave cycles show zero stale class removal.

- [ ] **B-3.3 — Dynamic Three.js `import()`, visibility/preloader pausing & mobile `NODE_COUNT`**
  - **Priority:** `P1`
  - **Dependencies:** `B-4.4` (one-way dependency on `#cyber-preloader` dismiss event & DOM state).
  - **Target(s):**
    - `main.js:1, 136–359, 1189` (`init3D`, `animate`)
    - `index.html:45` & `certificates.html` `<head>` (`cdn.jsdelivr.net` `preconnect`)
  - **Action:**
    1. Replace top-level static `import * as THREE` (`main.js:1`) with `const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');` inside `async function init3D()`, invoked non-blockingly after synchronous UI setup.
    2. Add `crossorigin` to `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>` in `index.html:45` and add the same tag to `certificates.html` `<head>`.
    3. Lower `NODE_COUNT` on `< 768px` viewports (e.g., `55` vs `135`).
    4. Pause `animate()` (`cancelAnimationFrame`) while `document.hidden` is true or while `#cyber-preloader` is still active; immediately after `await import(...)`, inspect `#cyber-preloader` DOM/class state (`fade-out` / `display === 'none'`) AND listen for `document` `'preloader:dismissed'` so async `init3D()` never misses a synchronous preloader bypass/dismiss. Under `prefers-reduced-motion: reduce`, render a single static frame (`renderer.render(scene, camera)` — hookable by `B-6.3` theme changes) and skip continuous `rAF` + `mousemove` listener.
  - **Acceptance Check:** `main.js` has no top-level static Three.js import; UI handlers bind immediately; `animate()` emits 0 frames when tab is hidden or `prefers-reduced-motion: reduce` is emulated, and starts cleanly even when `initPreloader()` bypasses synchronously before `await import(...)` resolves.

- [ ] **B-3.4 — Move Google Fonts `@import` to `<link>` + prune unused weights + scope `will-change`**
  - **Priority:** `P1`
  - **Dependencies:** None (uses `<link rel="stylesheet">` so CSP `script-src` remains strict).
  - **Target(s):**
    - `style.css:2` (`@import`), `style.css:1471, 1535, 1801, 1862` (`will-change`)
    - `index.html:43–44`, `certificates.html:4–16` (`<head>`)
  - **Action:**
    1. Remove `@import` from `style.css:2`.
    2. Ensure both `index.html` and `certificates.html` include `<link rel="preconnect" href="https://fonts.googleapis.com">`, `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`, and `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Orbitron:wght@400;600;700;900&family=Inter:wght@400;700&display=swap">` (dropping unused `Fira Code:300` and `Inter:300,500,600`).
    3. Remove idle `will-change` from `.cyber-avatar-card`, `.hero-avatar-img`, `.skill-card`, `.project-card` (`style.css:1471, 1535, 1801, 1862`), scoping `will-change: transform` to `.is-tilting` / fine-pointer `:hover` only.
  - **Acceptance Check:** `style.css` has 0 `@import` rules; Network panel shows parallel font stylesheet + `.woff2` fetches for pruned weights only.

---

## Phase 4 — Responsive Layout, Unified Navigation, Preloader & Touch UX

- [ ] **B-4.1 — Fix `.recent-updates-widget` overlap at `<=992px`, `993–1560px` (`certificates.html`) & `1561–1880px` desktop**
  - **Priority:** `P0`
  - **Dependencies:** None.
  - **Target(s):**
    - `style.css:636–655, 1060–1085, 1392–1422, 1755–1759, 2808–2813, 2937–2941`
    - `certificates.html:250` (`#certificates` / `<main>` clearance)
  - **Action:**
    1. Widen `style.css:1392–1397` from `@media (max-width: 1560px) and (min-width: 993px)` to `@media (max-width: 1880px) and (min-width: 993px)` so `.recent-updates-widget` drops to `top: 78px; right: 28px;` across all widths where `(W - 1300)/2 - 28 < 290px`.
    2. Add top clearance on `certificates.html` (`padding-top: 138px` on `#certificates` at `>= 993px`) so the dropped widget at `top: 78px..130px` does not overlap `.section-header`.
    3. At `@media (max-width: 992px)` (`style.css:1400–1409`), change `margin: 10px auto 16px;` to `margin: 76px auto 12px;` (clearing fixed `.navbar` at `top: 10px; height: 52px`), and adjust mobile `.hero-section` (`style.css:2938`) and `#certificates` mobile top padding to `24px`.
  - **Acceptance Check:** Bounding-box overlap test at `375px`, `768px`, `992px`, `1280px`, `1560px`, `1561px`, `1650px`, `1840px`, `1920px` confirms 0px intersection between `.navbar`, `.recent-updates-widget`, and page headings.

- [ ] **B-4.2 — Restore content-first hero ordering on mobile**
  - **Priority:** `P1`
  - **Dependencies:** None.
  - **Target(s):** `style.css:2950–2955` (`.hero-avatar-wrapper` inside `@media (max-width: 992px)`)
  - **Action:** Remove `order: -1;` from `.hero-avatar-wrapper` so `.hero-content` (`<h1>`, subtitle, description, CTAs) renders above `.hero-avatar-wrapper` on mobile, matching DOM and keyboard Tab order.
  - **Acceptance Check:** At `375px` and `768px`, `h1.hero-title` and `.cta-group` appear above `.cyber-avatar-card` (`getBoundingClientRect().top` of `.hero-content` < `.hero-avatar-wrapper`).

- [ ] **B-4.3 — Unify 7-link navigation, switch `.nav-links` to flex with mandatory `993px–1280px` compaction, add `<main>` & `certificates.html` breadcrumbs**
  - **Priority:** `P0`
  - **Dependencies:** Coordinate with `B-4.1` and `B-6.2` (if any HUD theme control lives outside navbar).
  - **Target(s):**
    - `index.html:156–207` (`.navbar`), wrap main content in `<main id="main-content">`
    - `certificates.html:123–174` (`.navbar`), `L250` (breadcrumb), wrap main content in `<main id="main-content">`
    - `style.css:636–748` (`.navbar`, `.nav-menu`, `.nav-links`)
  - **Action:**
    1. Standardize `.nav-links` on both pages to 7 links: `About`, `Skills`, `Projects`, `Resume_HUD` (fixing `Resume` on `certificates.html:139`), `Certificates` (`href="certificates"` with `aria-current="page"` + active class on `certificates.html`), `Terminal` (`#terminal` on both pages), `Contact`.
    2. Replace `.nav-links { position: absolute; left: 50%; transform: translateX(-50%); }` (`style.css:719–728`) with desktop flex alignment inside `#nav-menu`, AND add **mandatory** `@media (min-width: 993px) and (max-width: 1280px)` compaction rules (reducing `.nav-links` `gap` and `font-size`, plus `.navbar`/`.nav-actions`/badge padding) so all 7 links + `.brand-logo` + `.nav-actions` (`~947px` uncompacted) fit inside the `885.4px` inner width budget at `993px` (`993 * 0.94 - 48`) with zero overflow or wrapping.
    3. Wrap primary page sections in `<main id="main-content">` on both pages and insert `<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li aria-current="page">Certificates</li></ol></nav>` at `certificates.html:250` with matching HUD styling.
  - **Acceptance Check:** Both pages expose identical 7-item nav labels, `<main>` landmark, active `Certificates` state & breadcrumb on `certificates.html`, and zero nav overflow, wrapping, or horizontal collision specifically at `993px` and `1280px`.

- [ ] **B-4.4 — Preloader `sessionStorage` skip, subpage/hash bypass, click/Escape skip & auto-dismiss**
  - **Priority:** `P1`
  - **Dependencies:** None (emits `'preloader:dismissed'` event & `#cyber-preloader` DOM state independently).
  - **Target(s):** `main.js:72–134` (`initPreloader`)
  - **Action:** Immediately dismiss `#cyber-preloader` (`preloader.classList.add('fade-out'); preloader.style.display = 'none';`) and dispatch `document.dispatchEvent(new CustomEvent('preloader:dismissed'))` without running the boot interval when `sessionStorage.getItem('jb_preloader_seen') === '1'`, `window.location.pathname.includes('certificates')`, `Boolean(window.location.hash)`, or `prefers-reduced-motion: reduce`. On initial `/` load, support click/Escape/Enter skip, auto-dismiss `400ms` after `100%`, persist `sessionStorage.setItem('jb_preloader_seen', '1')`, set `#cyber-preloader` DOM/class dismissed state, dispatch `document.dispatchEvent(new CustomEvent('preloader:dismissed'))`, and remove listeners on dismiss.
  - **Acceptance Check:** Navigating to `/certificates`, `/#projects`, or reloading `/` skips `#cyber-preloader` immediately (`0ms` block) and emits `'preloader:dismissed'`; first load auto-dismisses cleanly.

- [ ] **B-4.5 — Touch-friendly hover gating, fix `.visitor-tooltip` `<button>` content model, sticky `:focus` & drawer clipping**
  - **Priority:** `P1`
  - **Dependencies:** None.
  - **Target(s):**
    - `style.css:986–994, 1207–1213, 2909–2929` (plus card `:hover` rules at `162, 283, 788, 924, 1491, 1807, 1870, 2528, 2584, 2729, 2758`)
    - `index.html:181–204`, `certificates.html:148–171` (`#visitor-counter-badge`, `.visitor-tooltip`)
    - `main.js:1067–1114` (`initVisitorCounter`, `initRecentUpdatesWidget`)
  - **Action:**
    1. Wrap `.recent-updates-widget:hover .updates-dropdown-menu`, `.visitor-counter-wrapper:hover .visitor-tooltip`, and card lift/hover rules inside `@media (hover: hover) and (pointer: fine)`.
    2. Fix HTML5 `<button>` content-model validity on `#visitor-counter-badge`: move `<div class="visitor-tooltip" id="visitor-tooltip" role="tooltip">` (which contains `<div>` and `<p>` children) **outside `<button>` as a sibling** inside a wrapper `<div class="visitor-counter-wrapper" id="visitor-counter-wrapper">` alongside `<button type="button" class="visitor-counter-badge" id="visitor-counter-badge" aria-expanded="false" aria-describedby="visitor-tooltip">`, never nesting `<div>`/`<p>` inside `<button>`. Remove `:focus` and `:focus-within` tooltip auto-open selectors (`style.css:986–994, 2923–2929`); control `.tooltip-open` on `#visitor-counter-wrapper` solely via click/Enter/Space/Escape in `main.js:1067–1081` (with `e.stopPropagation()` and `aria-expanded` sync).
    3. At `@media (max-width: 992px)` (`style.css:2909–2929`), flip `.visitor-tooltip` to open upward (`top: auto; bottom: calc(100% + 12px);`) inside the mobile `.nav-menu` drawer so it never clips off the bottom edge.
  - **Acceptance Check:** HTML validator confirms zero `<div>`/`<p>` descendants inside `<button>` on `#visitor-counter-badge`; tapping `#visitor-counter-badge` or `#updates-trigger-btn` on touch emulation toggles open and closed on alternating taps; `.visitor-tooltip` stays fully inside mobile viewport bounds.

---

## Phase 5 — Certificates Search/Sort/Scroll Cue & Mobile PDF Fallback

- [ ] **B-5.1 — Add `data-year`, `#cert-search-input`, `#cert-sort`, `#cert-results-status`, and mobile filter scroll cue**
  - **Priority:** `P1`
  - **Dependencies:** `B-1.2` (comment renumbering).
  - **Target(s):**
    - `certificates.html:256–788`
    - `style.css:2494–2556, 3212–3236`
    - `main.js:819–845` (`initCertificateFilters`)
  - **Action:**
    1. Add `data-year` using **completion year** consistently (`2026` for all 18 cards completing in 2026 [12 `2026` + 6 `2025-2026`], `2025` for `2022-2025 | Completed Diploma`, `2020`, and `2018`) plus `data-order="1"`..`"21"` for tie-breaking and default order restoration (and optionally `data-year-range` where a multi-year span exists) across all 21 `.certificate-card` items.
    2. Add `.cert-toolbar` with `#cert-search-input`, `#cert-sort` (`default`, `year-desc`, `year-asc`, `title-asc`, `category`), `#cert-results-status` (`aria-live="polite"`), and `#cert-empty-state` with reset button.
    3. Update `initCertificateFilters()` to combine category chip + search text + sort comparator (`appendChild` reordering) and update live status count/empty state without `innerHTML`.
    4. Wrap `.cert-filter-container` in `.cert-filter-scroll-wrap` with horizontal edge fade masks / scroll chevron cue at `<= 768px` + `scrollIntoView({ inline: 'center', block: 'nearest' })` on chip click.
  - **Acceptance Check:** Typing `"ISRO"` shows 1 matching card & `"Showing 1 of 21 verified records"`; sorting `year-asc` puts `2018` NASA card first; `<= 768px` displays horizontal scroll cue.

- [ ] **B-5.2 — Add mobile-friendly PDF fallback inside `#doc-preview-modal` (no `<object>`/`<embed>`)**
  - **Priority:** `P1`
  - **Dependencies:** `B-2.1` (migrated modal close/open bindings).
  - **Target(s):**
    - `index.html:136–142`, `certificates.html:103–109` (`.doc-modal-body`)
    - `style.css` (`.doc-modal-fallback` styles)
    - `main.js:484–524` (`openDocPreview`, `closeDocPreview`)
  - **Action:** Add `#doc-modal-fallback` inside `.doc-modal-body` with title/issuer summary, mobile PDF notice, **Open PDF in New Tab** (`<a>` with `rel="noopener noreferrer"`), **Download PDF** (`<a download>`), and secondary "Try Embedded Preview" button. Show `#doc-modal-fallback` automatically on coarse-pointer iOS/Android touch environments or if `#doc-modal-iframe` fails/times out after `4500ms`. Do NOT use `<object>` or `<embed>` so `object-src 'none'` (`B-2.5`) remains valid.
  - **Acceptance Check:** Opening any certificate or `my_resume.pdf` under iOS/Android UA + coarse pointer emulation immediately displays styled fallback Open/Download CTAs without hanging spinner.

---

## Phase 6 — Half-Built HUD Wiring

- [ ] **B-6.1 — Wire `.scanline` into `#cyber-preloader`**
  - **Priority:** `P2`
  - **Dependencies:** None.
  - **Target(s):** `index.html:72`, `certificates.html:39` (`style.css:327–343` already complete)
  - **Action:** Insert `<div class="scanline" aria-hidden="true"></div>` inside `#cyber-preloader` on both pages.
  - **Acceptance Check:** `.scanline` animates during preloader on standard motion and hides under `prefers-reduced-motion: reduce`.

- [ ] **B-6.2 — Wire `copyMarkdownResume()` + `#toast-notice` (Resume HUD, Recruiter Widget & Terminal)**
  - **Priority:** `P1`
  - **Dependencies:** `B-2.1` (`window.copyMarkdownResume` removed).
  - **Target(s):**
    - `index.html:516–531` (`#resume` `.resume-header` actions), `index.html:885–917` & `certificates.html:834–866` (`.recruiter-widget-links`)
    - `main.js:609–652, 665–812` (`copyMarkdownResume`, `showToast`, `initTerminal`)
  - **Action:** Add a **Copy Resume (MD)** `<button type="button">` in `#resume` `.resume-header`, a **Copy Resume (MD)** `<button type="button" role="menuitem">` inside `.recruiter-widget-links` on both pages, and `resume`/`copy` terminal commands in `initTerminal()`. Add `navigator.clipboard?.writeText` guard + `.catch()` fallback error toast in `copyMarkdownResume()`. **(R2 check: do NOT add any copy button inside `#contact`.)**
  - **Acceptance Check:** Clicking Copy MD in `#resume` or Recruiter Widget or typing `resume` in `#terminal` copies Markdown and displays `#toast-notice`; `#contact` (`index.html:834–875`) remains untouched.

- [ ] **B-6.3 — Wire `.theme-picker` (`body.theme-*`) with persistence & Three.js/Matrix sync**
  - **Priority:** `P2`
  - **Dependencies:** `B-3.3`, `B-4.3` (keep `.navbar` width unobstructed by placing picker in `.recruiter-widget-menu` or HUD utility bar, plus terminal `theme` command).
  - **Target(s):**
    - `style.css:28–51, 607–633` (`.theme-picker`, `.theme-dot`)
    - `index.html` & `certificates.html` (compact `<div class="theme-picker" role="group" aria-label="HUD Theme">` with 4 `<button type="button" data-theme="...">` dots inside `.recruiter-widget-menu` or HUD bar)
    - `main.js` (theme controller + `localStorage` `jb_portfolio_theme` + `initTerminal()` `theme` command + Three.js/Matrix color refresh)
  - **Action:** Wire accessible `<button type="button">` dots for `cyber` (default), `matrix`, `synth`, and `ultra`; persist selection in `localStorage`; apply `body.theme-*`; update Three.js node/line colors and Matrix text color from computed `--neon-cyan` / `--neon-green` CSS tokens, and trigger `renderer.render(scene, camera)` once after updating Three.js colors when `prefers-reduced-motion: reduce` is active (single static frame mode).
  - **Acceptance Check:** Selecting any theme dot or typing `theme synth` updates CSS variables, Three.js constellation palette (even under `prefers-reduced-motion: reduce`), and persists across page reloads without widening `.navbar`.

- [ ] **B-6.4 — Wire Project Simulators (`runRarSimulation`, `runGhostSimulation`) with interval leak & count fixes**
  - **Priority:** `P2`
  - **Dependencies:** `B-2.1`, `B-2.3` (`innerHTML` replaced), `B-7.3` (modal `role="dialog"` + focus trap).
  - **Target(s):**
    - `index.html:434–436, 482–484` (`#projects` cards)
    - `main.js:364–436, 461–464` (`runRarSimulation`, `runGhostSimulation`, `closeSimModal`)
  - **Action:** Add `<button type="button" class="btn-cyber btn-secondary js-sim-trigger" data-sim="rar">` and `data-sim="ghost"` in the `#projects` card action slots; fix `72,000` -> `71,000` at `main.js:377` to match `index.html:429, 580`; store `activeSimInterval` at module scope and call `clearInterval(activeSimInterval)` inside `closeSimModal()` and before starting a new simulation.
  - **Acceptance Check:** Triggering RAR, closing mid-stream, and opening Ghost Simulation produces zero interleaved output lines and displays `71,000 candidates remaining`.

---

## Phase 7 — SEO, JSON-LD, Sitemap & Accessibility

- [ ] **B-7.1 — Fix `og:image`/`twitter:image`, upgrade `certificates.html` SEO + `<h1>`, add `sitemap.xml` & `robots.txt` `Sitemap:`**
  - **Priority:** `P0`
  - **Dependencies:** None.
  - **Target(s):**
    - `index.html:17, 27`
    - `certificates.html:4–34, 253`
    - `robots.txt:1–26`
    - New file `sitemap.xml`
  - **Action:**
    1. Set `og:image` and `twitter:image` in `index.html:17, 27` to `https://www.jyotirmaybiswas.tech/profile_picture.png`.
    2. Add full `og:*`, `twitter:*`, `theme-color`, `author`, and `robots` meta tags to `certificates.html`, and change `<h2 class="section-title">CERTIFICATES & ACHIEVEMENTS</h2>` (`certificates.html:253`) to `<h1>`.
    3. Create `sitemap.xml` listing `https://www.jyotirmaybiswas.tech/` and `https://www.jyotirmaybiswas.tech/certificates`; add `Sitemap: https://www.jyotirmaybiswas.tech/sitemap.xml` (and `Disallow: /docs/`) to `robots.txt`.
  - **Acceptance Check:** Both pages have one visible `<h1>`, absolute `https://www.jyotirmaybiswas.tech/profile_picture.png` OG/Twitter image URLs, valid `sitemap.xml`, and `Sitemap:` in `robots.txt`.

- [ ] **B-7.2 — Add JSON-LD structured data to `index.html` and `certificates.html`**
  - **Priority:** `P1`
  - **Dependencies:** `B-2.5` (CSP compatible — `application/ld+json` is non-executable metadata).
  - **Target(s):** `index.html` `<head>`, `certificates.html` `<head>`
  - **Action:** Add `<script type="application/ld+json">` blocks using verified facts only: `Person` + `WebSite` on `index.html`, and `CollectionPage` + `BreadcrumbList` on `certificates.html`.
  - **Acceptance Check:** JSON-LD parses cleanly with `JSON.parse()` and passes Schema.org validation with zero CSP console errors.

- [ ] **B-7.3 — Implement ARIA `tablist`/`tab`/`tabpanel`, modal `role="dialog"` + focus traps, and `<button>` styling for `.status-badge`**
  - **Priority:** `P0`
  - **Dependencies:** `B-2.1` (`.status-badge` converted to `<button type="button">`).
  - **Target(s):**
    - `index.html:100, 534–608`, `certificates.html:67`
    - `style.css` (reset native `<button>` styling on `.status-badge` if needed; focus-visible rings)
    - `main.js:362–554, 592–606` (`initSimulators`, `initDocPreview`, `initResumeTabs`)
  - **Action:**
    1. Add `role="tablist"` on `.resume-tabs`, `role="tab"`, `id`, `aria-selected`, `aria-controls`, roving `tabindex` on `.tab-btn`, and `role="tabpanel"`, `aria-labelledby`, `tabindex="0"`, `hidden` on `.tab-content`; add `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard switching in `initResumeTabs()`.
    2. Add `role="dialog" aria-modal="true" aria-labelledby="sim-modal-title"` to `#sim-modal` (`index.html:100`, `certificates.html:67`).
    3. Build shared `openAccessibleModal` / `trapFocus` / `restoreFocus` helper in `main.js` for both `#sim-modal` and `#doc-preview-modal` (`Tab`/`Shift+Tab` cycle + `Escape` close + focus restoration to trigger).
    4. Ensure `<button type="button" class="status-badge">` (`B-2.1`) preserves identical pill styling via CSS reset (`font-family: inherit; cursor: pointer;`).
  - **Acceptance Check:** Keyboard-only walkthrough (`Tab`, `Shift+Tab`, `ArrowLeft`/`ArrowRight`, `Enter`, `Space`, `Escape`) operates `.status-badge`, `#sim-modal`, `#doc-preview-modal`, and `.resume-tabs` with proper focus trapping and restoration.

---

## Phase 8 — End-to-End Verification Gate

- [ ] **B-8.1 — Run automated security, R2 boundary, asset-parity & responsive/a11y regression suite**
  - **Priority:** `P0`
  - **Dependencies:** All Phases 1–7 complete.
  - **Target(s):** Entire workspace (`index.html`, `certificates.html`, `style.css`, `main.js`, `analytics-init.js`, `vercel.json`, `robots.txt`, `sitemap.xml`)
  - **Action:**
    1. Run PowerShell static checks confirming 0 inline `on*=`, 0 inline executable `<script>`s, 0 `innerHTML`, 0 `X-Content-Type-Options` `<meta>` tags, 0 `target="_blank"` links missing `rel="noopener noreferrer"`, and 21:21 PDF-to-card parity.
    2. Diff `#contact` (`index.html:834–875`) and SHA-256 hashes of `profile_picture.png`, `favicon.jpg`, `my_resume.pdf`, and `certificates/*.pdf` to prove zero R2 violations.
    3. Run `npx vercel build` and browser verification across `375px`–`1920px`, touch emulation, idle Performance trace, Console CSP check, and Lighthouse SEO/Accessibility audits.
  - **Acceptance Check:** All checks pass with zero regressions, zero CSP errors, zero idle `rAF`/canvas drain, and 100% R2 boundary preservation.
