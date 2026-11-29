# Abshirou Umrah platform

Pilgrim Companion at `/` and Supervisor Mission Control at `/supervisor` (also reachable through `/supervisor.html`). Built with TypeScript and Vite, with Cloudflare Pages Functions and a D1 database.

## Run and validate

Use Node.js 24 LTS (Node 22.18+ is also supported).

```sh
npm ci
npx playwright install chromium
npm run check
npm run test:e2e
npm audit
```

`check` runs the unit tests, type-checks both the browser application and Pages Functions, and builds `dist`. `test:e2e` starts its own production preview on port 4199 and includes automated Axe accessibility scans in Arabic/English, light/dark themes and mobile/desktop layouts. `npm run dev` starts the development server; `npm run preview` previews the built static app.

To exercise the real Functions runtime locally:

```sh
npx wrangler d1 migrations apply umrah-db --local
npm run pages:dev
```

Without `SYNC_SECRET`, database-backed supervisor APIs deliberately return 401. For local authenticated testing, put a development-only `SYNC_SECRET` in an ignored `.dev.vars` file. Alternatively, `ALLOW_INSECURE_LOCAL_DEV=1` permits unauthenticated requests exclusively on localhost. Never set that flag in production.

## Deploy to Cloudflare Pages

1. Authenticate with `npx wrangler login` using the account that owns the existing `umrah-supervisor` Pages project and `umrah-db` D1 database. Confirm the database ID in `wrangler.toml` belongs to that account.
2. Export an application JSON backup and take a database backup before applying remote migrations. Inspect pending migrations with `npx wrangler d1 migrations list umrah-db --remote`, then apply them with `npx wrangler d1 migrations apply umrah-db --remote`. Both migrations, including `0002_normalized_ledger_and_crm.sql`, are required for cloud revision control.
3. In the Pages project's Variables and Secrets settings, configure a strong random `SYNC_SECRET` as a **secret** for the intended deployment environment. Enter the matching token in the supervisor app under Settings → Security → Save Sync Token. Never put the value in a URL, committed file, or build-time `VITE_*` variable.
4. Run the validation commands above, then `npm run deploy`. The deploy script runs unit tests and rebuilds before uploading. For a Git-integrated Pages build, use Node 24, build command `npm run check`, output directory `dist`, and this repository as the root. Keep the root `functions` directory alongside the build configuration; uploading `dist` alone through a static-only host omits the APIs.
5. Use a separate database binding and secret for preview deployments. Confirm the chosen preview configuration before publishing any preview; top-level bindings identify the existing database.
6. On the deployed origin, verify authenticated sync/pull, stale-write rejection (409), badge sharing/import, and rejection of unauthenticated supervisor requests (401). Open both portals online, wait for service-worker installation, then reload both with the network disabled. Production account settings and remote migrations remain unverified until these checks are run against that account.

Pages Functions responses explicitly set `Cache-Control: no-store`; static assets use `public/_headers`. Only `/api/*` invokes Functions, through `public/_routes.json`.

## Review status — 28 November 2026

The review started with 88 passing unit tests and a production build blocked by two unused declarations. The release work adds regression coverage for authentication, opaque badge tokens, private share-link import, SQLite conflict control, outbox preservation, and atomic service-worker installation.

Final validation: **105 unit tests passed**, **10 browser tests passed** (including Axe scans), browser and Functions type checks passed, Functions compiled in Wrangler, and `npm audit` reported **zero vulnerabilities**. Both D1 migrations applied locally. Local Cloudflare-runtime smoke checks confirmed authenticated writes, coherent workspace/revision reads, 409 conflicts, badge retrieval, 401 access rejection, oversized request rejection (413), malformed JSON rejection (400), offline portal reloads, offline Excel export, optional-coordinate SOS entry, private fragment import, and browser Back navigation. Additional browser checks verified cross-section Atlas search (including Arabic gate numerals and no-results feedback), and Settings showed all 19 required offline files present.

Production publication completed on **28 November 2026**:

- Public site: https://umrah-supervisor.pages.dev/
- Supervisor portal: https://umrah-supervisor.pages.dev/supervisor
- Production deployment: `cd8d4f3b-9f18-4862-aa86-2e4589411c2c`, branch `main`.
- Immutable deployment URL: https://cd8d4f3b.umrah-supervisor.pages.dev
- Remote D1 migration inspection found no pending migrations. A pre-publication database export is saved in the ignored `output/deployment/umrah-db-before-publish-2026-11-28.sql` file.
- A strong `SYNC_SECRET` is configured as an encrypted production Pages secret. Its local handoff file is `%USERPROFILE%/.codex/secrets/umrah-supervisor-production.env`, outside this repository. Enter only its value in Supervisor Settings → Security → Save Sync Token. It is never included in browser bundles or this documentation.
- `npm run verify:deployment -- https://umrah-supervisor.pages.dev` passed all 12 checks when `UMRAH_VERIFY_SECRET` was supplied through the process environment. These cover both portal responses, security headers, exact service-worker and JS/CSS content, unauthenticated API rejection, legacy badge rejection, D1 binding and authenticated database access. The check makes no database writes.
- Live browser checks confirmed all 19 offline files, both portals loading with the network disabled, 57px mobile headers and zero horizontal overflow at 390px. Existing installed apps need all app tabs closed and reopened online to activate the new worker.
- Cloudflare skills are installed in `%USERPROFILE%/.agents/skills`, and the OAuth-authenticated `cloudflare` MCP server is configured in `%USERPROFILE%/.codex/config.toml`. New Codex sessions can load the installed skills and connection. This existing Wrangler project continues to use its project-local Wrangler CLI.

| Audit area | Current result |
| --- | --- |
| Build and dependencies | Browser and Functions type checks enabled; Vite, Vitest and Wrangler explicitly installed; dependency audit clean in this review. |
| Offline PWA | Every built JS/CSS chunk is injected into the cache list; build-derived cache revisions include public file contents; required downloads fail installation atomically. Canonical Cloudflare URLs avoid redirected-response failures. Settings verifies actual cached files and reports device storage. Photos cache when visited. |
| Profile sharing | Successful cloud uploads produce opaque-token-only links. Offline fallback data uses URL fragments. Imported private query/fragment fields are removed from the address bar. Enumerable legacy badge endpoints are rejected. Reissue legacy links to use the new scheme. |
| Cloud conflicts | Local revisions and acknowledged cloud revisions are separate. SQLite compare-and-swap rejects simultaneous, stale and inflated writes. Conflicting queued edits are retained without automatic retries; confirmed cloud pull clears that group's pending queue. Export JSON before replacing local edits. |
| Mobile/tablet navigation | Both portals have a 57px header at 390px and 768px in the checked browser. SOS stays visible; group selection is outside sticky chrome. No horizontal page overflow at 390, 768 or 1280px. |
| Forms and ritual flows | Optional SOS coordinates work and unknown locations are labelled explicitly. Existing CRM details and custom hotel profiles are preserved. Shared modal validation, top-layer feedback and reset guards are present. |
| IA and performance | Prayer cards start collapsed; other tabs use a compact prayer strip. Atlas defaults to a focused city-aware section; bilingual search filters landmarks, visits, Miqat routes, benefits and field guides, with Arabic numeral support and no-results feedback. Browser Back restores tabs. Hidden pilgrim content renders on first visit. Prayer ticks use lightweight countdown updates while visible. Settings open with Display, Group and Security sections separated. |

Further follow-up work includes splitting large UI/domain modules and CSS, replacing repeated full supervisor renders, and loading English guidance only when needed. Later releases below address dynamic translations, brand-photo compression, offline photos and the Excel bundle. The full fiqh quiz content has not received a new scholarly review in this engineering pass.

## Everyday essentials — 29 November 2026

Trip Wallet now begins with one closed “Everyday essentials” guide. Five topics separate SIMs/payments, hotel power/charging, food/shops, useful phrases, and help. Nine short problem-solving cards use a takeaway, numbered actions and expandable sources. Search reaches across topics, including prices, comparison cards, phrases and help numbers. Shop searches switch between Makkah and Madinah; they are labelled as map searches rather than verified branch pins. Arabic, English, Urdu and Indonesian phrases can be shown in large text. A labelled SVG identifies a Type G socket.

Research distinguishes official/operator sources, retailer listings, and individual visitor accounts. Operator examples are linked to stc and Mobily; Zain has no invented price. Grocery examples are retail listings, while tea/meal allowances are explicitly editorial planning estimates, not measured averages. Quotes disappear after their offer expiry or editorial refresh deadline, using Saudi local time. Room-power advice explains the supplied key card and reception assistance; it does not promise that any card will work. External sources and maps require internet access.

Cited hadith and key fatwas now have direct reading links, including both resuming and restarting views after losing wudu during Tawaf. An unavailable compilation is labelled as such and its related reading is distinguished from the original cited book. One existing hadith grading label was corrected to reflect the linked edition. This is a citation and presentation update, not an independent scholarly certification of all existing guidance.

Validation: 110 unit tests and browser/Functions type checks passed. Additional browser checks covered all five expanded topics in Arabic/mobile/light and English/desktop/dark with no WCAG A/AA Axe violations after fixing the topic-button contrast transition. Layout checks found no horizontal overflow at 390, 768 or 1280 pixels; city switching preserves the expanded panel and keyboard focus.

Published to production on 29 November 2026 as deployment `12db4eb2-cb17-4777-bd73-4c882b0b08c0` (branch `main`), immutable URL https://12db4eb2.umrah-supervisor.pages.dev. The public origin https://umrah-supervisor.pages.dev passed all 12 deployment checks, including exact JS/CSS/service-worker hashes and authenticated read-only D1 access. All 10 existing browser tests passed. A live mobile browser confirmed the new hotel-power guide, all 19 required files cached, and an offline reload followed by opening an Urdu phrase. No database schema or data changes were needed for this release.

## Learning path and editorial maintenance — 29 November 2026

My Umrah now begins with one expandable “Start here” path: before departure, arrival, performing Umrah and daily needs. Each stage has a learning goal, short actions, a readiness question and buttons to the existing checklist, quiz, ritual tracker or practical guide. Contextual navigation opens the correct topic and moves keyboard focus to the destination. This is a learning overview; it does not mark worship as valid or claim that opening a page completes a ritual.

Every women's fiqh card and situational ruling now links directly to relevant reading, with dedicated Ibn Baz fatwas and Dar al-Ifta views where they differ. Unverified clothing-colour restrictions and blanket majority claims were corrected, the exact hair-trimming centimetre requirement was removed, and unexpected-bleeding guidance avoids classification by travel stress or timing alone. The Zain link now points to an official product card. See [the editorial decisions and owner review protocol](docs/RELEASE-REVIEW.md).

`content/review-register.json` assigns maintenance to the site publisher, records the owner's deferred review and sets review deadlines. `npm run content:check` validates review windows and expired quotes as part of `npm run check`. `npm run content:links` probes source reachability separately and writes an ignored report; bot challenges and timeouts are reported for manual verification. Read each source before renewing a factual review date. Review prices/services before each trip and within 30 days, and religious source links within 90 days.

The owner requested Codex's editorial/technical sign-off and publication before their own later review. Qualified scholarly approval and sessions with actual pilgrims are explicitly pending; a ready-to-run participant protocol is included. Automated checks are recorded separately from human approvals.

Validation for this update: **113 unit tests**, **10 browser tests**, browser and Functions type checks, production build, content review-window checks and `npm audit` all passed (zero reported vulnerabilities). All nine learning actions were exercised on mobile, including destination focus and browser Back. The expanded path passed Axe WCAG A/AA scans in Arabic/light/mobile and English/dark/desktop; keyboard Enter toggled its disclosure and no horizontal overflow appeared at 390, 768 or 1280 pixels. Evidence screenshots are in ignored `output/playwright/learning-ar-mobile.png` and `learning-en-dark.png`. HTTP probes covered 52 source URLs with no confirmed 404/410 after replacing Zain; 24 bot/timeout responses were recorded for manual verification rather than mislabelled as successful content checks. New religious source pages were also read through web research; the record does not certify every legacy platform statement.

Production publication: deployment `c41bec61-1d9e-4f7b-a34a-f8f30cfa7f22`, application source commit `486e922`, branch `main`, immutable URL https://c41bec61.umrah-supervisor.pages.dev. The public origin https://umrah-supervisor.pages.dev passed all **12 deployment checks**, including learning/essentials entry points, exact release assets, security headers and authenticated read-only D1 access. Live mobile checks confirmed that Arrival → Hotel opens the correct practical topic, all **19/19 required files** are cached, and an offline reload supports Daily needs → Useful phrases → Indonesian. The published fiqh list exposes 13 direct Ibn Baz links in its default rendered state. No database migrations or data writes were needed.

## Editorial UI decluttering & completion pass — 29 November 2026

- **Cleaner, low-card visual hierarchy**: Replaced stacked `.card` wrappers, triple dark-emerald banners on Home, and nested `.info-box-*` / `.ref-disclosure` / modal boxes across both Pilgrim (`/`) and Supervisor (`/supervisor`) portals with open `.page-section` layouts, hairline dividers, start-accented callouts, a compact horizontal prayer bar across all viewports, and a unified single-surface KPI strip.
- **Complete dynamic English localization & eLearning integrity**: Fixed remaining dynamic Arabic strings in English mode (including Makkah male stage guidance, Tawaf/Sa’i completion modals and toasts, live SOS alerts, EGP currency formatting, and supervisor multi-group board), removed the leftover centimetre hair-trimming string in the Sa’i completion modal, separated explicit ritual self-confirmation from viewing photos/certificates, and reframed the quiz around an honest Practice Score with targeted review cards and sources for missed scenarios.
- **Asset optimization & offline photo pack**: Compressed the three JPEG brand portraits by ~48% via progressive mozjpeg without resolution loss, and added a one-tap offline photo-pack downloader (`23` images) in Settings alongside core app-shell verification (`114` unit tests and `10` Playwright + Axe E2E tests passing).

## Pilgrim visual hierarchy and focused ritual workspace — 29 November 2026

The ritual page now shows one active counter with keyboard-accessible Tawaf/Sa'i tabs. Changing tabs never changes either counter's progress; focus-mode entry selects its matching panel. Supplication/audio and guidance remain available in native disclosures. Stage guidance, the learning overview, five-step checklist and Talbiyah use quieter supporting rows below or beside the active task. Desktop prayer context uses a compact bar; its full dated schedule remains expandable. Numerical lap fractions have explicit left-to-right direction in both interface languages.

Fiqh opens with reference browsing, with the practice quiz available in a separate disclosure. Learning-path links open any containing disclosures before focusing their destination. Wallet and Fiqh share concise section introductions. Styles for the focused pilgrim layout live in `src/ui/styles/pilgrim-workspace.css`; they preserve the established emerald/gold theme, touch targets, high-contrast modes, offline assets and five main navigation destinations.

In the same fresh Arabic 390×844 browser state, the ritual document decreased from 4,295 to 2,919 CSS pixels (about 32%) and default visible button count fell from 33 to 20. The main lap-completion button fits above the mobile bottom navigation in that viewport. These are layout measurements, not measured improvements in task success. Browser checks verified independent counter progress, RTL arrow keys/Home, focus navigation, collapsed practice discovery, selected Arabic/light and English/dark states, and no horizontal overflow at 320, 390, 768 and 1280 pixels. Selected Axe scans reported no violations. `npm run check` passed 114 unit tests and both type checks/build; all 10 browser tests passed, including new counter-switching regression assertions.

Screenshots are saved in ignored `output/playwright/design-before-mobile.png`, `design-final-mobile.png`, `design-final-desktop.png` and `design-fiqh-desktop.png`. Real-pilgrim usability sessions and qualified accessibility evaluation remain separate from these engineering checks.

Published application source `bea9392` as production deployment `4251a8e6-bcac-4e5c-b11a-d867ade70df0`, immutable URL https://4251a8e6.umrah-supervisor.pages.dev. All **13 live deployment checks** passed against https://umrah-supervisor.pages.dev, including exact release JS/CSS/service-worker content and authenticated read-only database access. A live 390×844 browser confirmed one visible counter, correct numerical direction, no horizontal overflow and the lap-completion button above the bottom navigation. All **20/20 core files** were cached; an offline reload retained the new styling and functioning counter tabs. No database changes were needed.

## Offline and operational notes

The app becomes available offline after a successful first installation; new photos require an online visit before they are available offline. New releases wait for existing tabs to close before activation so the shell and bundles remain compatible. Close all app tabs and reopen online to take an update.

Cloud badge links require a network connection on first import; an imported profile remains saved locally. A badge URL grants access to that badge and should only be shared with its intended recipient. Offline fragment links still contain personal data for the recipient, although fragments are not sent in HTTP requests. Local PIN protection is a device privacy screen, separate from cloud API authentication.

Supervisor sample data is present on a fresh device. Prepare the actual group and export a backup before field use. Browser storage can be cleared by the browser or device owner; retain regular JSON backups outside the browser. To roll back an application deployment, restore a previous Pages deployment and close/reopen installed app tabs; coordinate any database rollback separately.

## Offline reliability, portable builds and smaller exports — 29 November 2026

Downloaded photos now live in a persistent cache separate from the application release. During activation, the worker migrates photos from older release caches before deleting their app shells; if migration cannot write to storage, it keeps the previous copies. The downloader verifies stored image responses, rejects HTML fallback pages, resumes missing photos, shows progress and reports unavailable/full storage without claiming a successful save. Photo results have a separate status area so delayed app-shell checks cannot overwrite them. Runtime cache writes are attached to the service worker's lifetime.

Release hashing normalises and sorts public paths before hashing, producing the same revision on Windows and Linux. Preview CORS is disabled to match same-origin production cache behavior; its former `Vary: Origin` header caused precached module requests to miss during offline tests.

The Excel exporter uses the smaller `write-excel-file` writer. ExcelJS remains a development-only independent reader for regression tests. The lazy export chunk decreased from **940.72 KB to 82.93 KB** before gzip (about **91%**), and from 261.48 KB to 24.69 KB gzip. A 150 KB build budget prevents regression. Multi-sheet Arabic/English layouts, frozen headers, merged branding, filters, print settings, dates, literal identifiers, status colours and formulas are covered by read-back tests. Large exports use compression workers; the CSP permits their local blob workers while keeping scripts restricted to the same origin. The final quiz action now consistently says “Practice Score”.

The deployment workflow runs the content gate, unit tests, type checks, build budget, dependency audit and browser suite before publishing. It then verifies exact live HTML/JS/CSS/service-worker and photo bytes, security headers, API access rejection, badge/D1 binding and authenticated read-only D1 access. Its required verification credential is an encrypted GitHub Actions secret. `npm run test:deployment` exercises legacy photo migration, the full photo pack, both offline portals, offline Excel export and denied-storage messaging on the live origin in isolated Chromium contexts, without database writes. Set `UMRAH_DEPLOYMENT_URL` to use a different deployment origin.

Regression coverage includes photo migration and storage failures, cross-platform hashes, workbook fidelity and a **1,200-member offline ledger export under the production CSP**. The field-review protocol now includes counter recovery, photo availability after an update, an anonymised results template and explicit scholarly-review evidence requirements. Actual participant sessions and qualified scholarly sign-off remain pending; automated tests do not substitute for either.

Local validation for this release: **123 unit tests**, **13 browser tests**, browser/Functions type checks, content policy checks, the build budget and `npm audit` passed (zero vulnerabilities). The three new browser scenarios cover migration plus offline reload/export, denied storage and the large-ledger worker path.

## Shared UI consistency pass — 29 November 2026

Both portals now use selected free Untitled UI line SVGs for interface controls, navigation and headings. They are embedded locally and available offline; no React or external icon service is required. Decorative icons are hidden from assistive technology, visible labels remain readable, and language changes/dynamic renders retain the same icon treatment. The source and usage terms are recorded in `docs/ICONS-LICENSE.txt`; these third-party assets are subject to their own terms.

`src/ui/styles/consistency.css` defines the shared typography, spacing, action colours, disclosure chevrons and compact mobile summaries. Gold marks attention; emerald identifies primary actions; secondary actions use neutral surfaces. The mobile supervisor summary is reduced to two metrics and a compact SOS row, with the active group already available in the selector. The manifest precedes the multi-group management board. Edit/delete and messaging/link actions use native expandable row actions, while boarding, payment and ledger actions stay directly available. Monetary values keep their number and currency together. Empty receipt banners are hidden.

Fiqh now opens with source search and categories, with the lap-doubt calculator in a disclosure; the ritual shortcut opens it and focuses its first selector. Atlas offers explicit gate, hotel-return and exploration shortcuts. Prayer context is compact on phones; the prayer crowd advisory is expandable and appears only in Rituals and Atlas. Supporting prose and titles follow the interface reading direction. The same disclosure indicator and focus treatment are used across reading sections.

Visual regression coverage includes 16 approved component screenshots per platform covering Arabic/English, light/dark and phone/desktop. The eight matrix tests also check large-text overflow, Axe results, icon duplication, calculator focus and row-action discovery. Baselines live in `tests/e2e/visual-baselines`; update intentionally with `npx playwright test tests/e2e/consistency.spec.ts --update-snapshots` after reviewing the actual images. Baselines are separated by operating system to account for native text rendering. The manually dispatched “Capture visual baselines for review” workflow generates Linux candidates for human/visual inspection; it never publishes or updates approved images automatically. CI retains comparison failures for review. Actual pilgrim and scholarly review remain pending as documented separately.

Validation for this pass: 123 unit tests, 21 browser tests, browser/Functions type checks, content checks and build passed; dependency audit reports zero vulnerabilities. The visual matrix includes large-text checks down to 320px.

## Site identity, welcome and unified utility menu — 29 November 2026

The site name is now “أبشروا مع مصطفى فليفل” / “Abshirou with Mostafa Flefel”, with “رفيق المعتمر” / “Your Umrah companion” as the pilgrim tagline. Headers, page titles, footer and installed-app metadata use the same identity. Home includes a short first-person welcome from Mostafa Flefel, with expandable details about ritual guidance, counters, Haramain wayfinding, permits and daily needs. Its copy accurately distinguishes prepared offline use from external maps and links that require connectivity.

One native popover utility menu on each portal contains Settings, Reading & accessibility, and About Abshirou. SOS stays directly visible. The menu supports arrow keys, Home/End, Escape, Tab and outside-click dismissal; dialogs return focus to the visible trigger. The About item returns to and focuses the home introduction. New Arabic/English browser checks exercise both portals, menu/dialog focus, source-free welcome copy and 320–1280px layout. The deployment browser suite now checks these read-only flows as well as offline behavior.

Local validation for this update: 123 unit tests and 29 browser tests passed, including visual comparisons and the new menu/welcome matrix in both languages and themes. Browser/Functions type checks, content checks and build passed; dependency audit reports zero vulnerabilities. The new welcome and menu also receive large-text checks down to 320px.

Icon alignment follow-up: action icons now use explicit SVG boxes with flex-aligned translation spans and no baseline margins. Browser geometry assertions enforce vertical centering within 1px, containment within each control, and horizontal centering for icon-only controls. These checks cover header, menu and labelled action buttons in both directions and themes, including 320–1280px widths.
