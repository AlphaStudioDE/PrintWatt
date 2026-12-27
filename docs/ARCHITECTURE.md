# Architecture

## Overview

PrintWatt is a no-build static site. Scripts are loaded directly by HTML pages and expose browser globals; selected pure modules also export through CommonJS for Node tests.

## Pages

- `index.html` — Advisor, import, printer profiles, reports.
- `guide.html` — searchable Energy-Saving Guide.
- `validation.html` — live 30-scenario validation.
- `methodology.html` — calculation, evidence, privacy, and limits.
- `offline.html`, `404.html` — fallback pages.

## Core modules

### `advisor-core.js`

Pure shared decision logic. Used by:

- the real Advisor;
- `validation.html`;
- Node scenario tests.

Key exported functions:

- `measurementFor`
- `fits`
- `materialAllowed`
- `printerCompatible`
- `bestMaterial`
- `bestPrinter`
- `buildPlans`
- `estimatePlan`
- `diffList`
- `analyze`

Treat this file as the most important behavioral contract. UI-specific behavior should not be moved into it.

### `app.js`

DOM orchestration, local printer/material profiles, material paths, state collection, rendering, calibration history, dismissal storage, and report integration.

`estimateAudit` is the shared calculation path for preview and analysis. Preview does not set `lastAudit`. Changing the chart metric only reformats the existing four plans. Accepted imports use `finishImport` to take the user to the required material allocation or submit the reviewed form.

### `interface.js`, `sculpture.js` and assets

`interface.js` applies the stored `printwatt-theme-v1` choice, falling back to the system preference. It handles navigation and debounces the current-plan preview. `sculpture.js` rotates three pre-rendered illustrations on request; these are examples, never imported geometry. CSS and the worker reference local Manrope faces (see `fonts/LICENSE`). `scripts/render-brand.js` is a design-time generator for the WebP specimens, PNG icons and link preview. Production needs no rendering toolchain or third-party requests.

### `data.js`

Built-in material and printer starter records. Values are not a certified database. The core's `profilePower` reads explicit per-material manufacturer averages where available; other factory values are starter estimates. Saved user records take priority. The Advisor, validation page and Node runner share this lookup.

### `dryer-data.js`

Standalone dryers are modelled by heating zone. Active feeders are separate job inputs with an explicit meter boundary. Only separate cycles add energy to drying; one whole-job meter replaces the printer average. See [hardware and evidence](HARDWARE.md).

### Imports

- `gcode-import.js` — chunked text G-code parser.
- `bgcode-import.js` — bounded parser for metadata blocks from Prusa's BGcode v1 container; toolpath geometry is intentionally not expanded.
- `3mf-import.js` — dependency-free ZIP/3MF parser and slicer metadata extraction.
- `material-profiles.js` — normalized local custom-material storage.
- `material-paths.js` — bounded per-path project-state normalization.

Import flow:

1. parse locally;
2. show extracted fields and confidence;
3. let the user select fields;
4. apply only after confirmation;
5. optionally run Advisor.

### Internationalisation

- `i18n.js` — core interface strings and language selection.
- `guide-i18n.js` — guide localization and English fallback behavior.
- `guide-data.js` — canonical guide tips.

### Sharing and reports

- `share-codec.js` — compact URL-safe JSON codec.
- `share-export.js` — share links, TXT/JSON export, print/PDF flow and local canvas result cards.

### PWA

- `manifest.webmanifest`
- `service-worker.js`
- `pwa.js`
- `icons/`

All URLs must remain relative for GitHub project pages.

The service worker installs a complete release into a cache keyed by version and project path. Until the user accepts the update, navigations and versioned assets use the active shell. Query strings are ignored for page navigation only. The worker does not cache arbitrary requests. A network-only HEAD request to the manifest checks reachability. Cleanup only applies to older PrintWatt caches containing this scope's index.

### Validation

- `validation-scenarios.js` — canonical scenario data.
- `validation.js` — browser runner.
- `tests/test-advisor-scenarios.js` — Node runner.

Do not duplicate advisor rules inside tests or validation UI.

## State and persistence

Local browser storage currently holds:

- printer profiles and material-specific power measurements;
- user-defined material profiles;
- language preference;
- dismissed recommendation keys/reasons;
- possibly PWA cache state through the browser.
- applied-plan history and cumulative local savings.
- dryer selection and plan-versus-measured result history.
- material paths in shared configurations and a measurement-derived calibration summary.

Printer profiles use the normalized v5 schema with backward-compatible migration. Other persisted features use independent, bounded versioned keys.

Playwright is a development-only dependency used for end-to-end browser tests; the production site remains dependency-free.

## Deployment

`.github/workflows/deploy-pages.yml` runs unit/static and Playwright tests, then deploys the static repository to GitHub Pages.

## Architectural constraints

- Vanilla JS is intentional.
- No runtime package/CDN dependency is required.
- Node is used only for tests and repository tooling.
- Avoid adding a bundler unless there is a demonstrated need and an agreed migration plan.
