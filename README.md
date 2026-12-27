# PrintWatt v0.9.3 beta

PrintWatt is a static, privacy-friendly, multilingual 3D-printing energy advisor and searchable energy-saving guide. It runs on GitHub Pages without a backend, user account, tracker, or upload service.

Choose a printer or try the example, enter slicer values and watch the local energy and cost estimate update. Compare four plans by energy, cost, duration or filament. Review compatibility warnings before making changes. Save a plan locally to compare it with a real reading later.

The interface follows your system theme until you choose a light or dark theme. Illustrations and [Manrope fonts](fonts/LICENSE) are served locally. The design assets are already included; running the optional `node scripts/render-brand.js` tool requires Playwright Chromium and is only needed when the artwork changes.

## Codex handoff

Start with:

1. [`AGENTS.md`](AGENTS.md)
2. [`CODEX_START_HERE.md`](CODEX_START_HERE.md)
3. [`docs/MIGRATION_HANDOFF.md`](docs/MIGRATION_HANDOFF.md)

A ready first prompt is in [`CODEX_FIRST_PROMPT_PL.txt`](CODEX_FIRST_PROMPT_PL.txt).

## Run locally

Requirements: Node.js 18+.

```bash
npm test
npm run serve
```

Open `http://127.0.0.1:8000/index.html`.

The production site has no runtime dependencies. Browser tests use a development-only Playwright dependency:

```bash
pnpm install
pnpm exec playwright install chromium firefox webkit
pnpm test:e2e
```

## Current capabilities

- deterministic hard rules plus Smart Suggestions;
- four complete plan variants;
- non-dismissible safety, fit, and compatibility warnings;
- dismissible optional optimisations with next-best recalculation;
- editable local printer profiles;
- searchable catalogue with 67 sourced profiles across 10 manufacturers, expandable owned-printer cards and an owned-only filter;
- material-specific power measurements and source labels;
- versioned local measurement import/export with protected provenance;
- wall-meter energy-to-average-power calculation with local measurement provenance;
- 27 standalone dryer profiles across 8 brands (including electrical variants) and a contextual Chitu Systems FilaPartner E1 recommendation;
- local custom material profiles and explicit multi-material paths;
- separate or combined metering for AMS 2 Pro, AMS HT and ACE 2 Pro (see [hardware and evidence](docs/HARDWARE.md));
- projected-versus-measured plan history with print outcomes and median energy error;
- local text G-code and Prusa BGcode metadata import;
- local 3MF import;
- cooperative import cancellation and safe multi-material detection;
- searchable 49-tip guide;
- 15 interface languages and Arabic RTL;
- PWA/offline cache;
- TXT/JSON/print report export plus a local 1200×630 result card;
- calibration by printer, materials, dryer and feeder metering mode after five comparable meter readings, plus CSV export;
- configuration links for standard materials, with local reports for private filament profiles;
- live and automated 30-scenario validation;
- local applied-plan history and cumulative savings export;
- automated end-to-end coverage for the complete import-to-analysis path.

## Main files

- `advisor-core.js` — shared rule engine;
- `app.js` — Advisor UI/state;
- `data.js` — starter materials and printers;
- `gcode-import.js`, `bgcode-import.js`, `3mf-import.js` — local parsers;
- `guide-data.js` — canonical guide;
- `i18n.js`, `guide-i18n.js` — translations;
- `validation-scenarios.js` — behavioral specification;
- `service-worker.js` — offline cache.

## Accuracy

Starter power profiles and alternative-plan calculations are estimates. Material, electrical, fire, chemical, heat, and structural requirements outrank energy reduction. PrintWatt is not certification or engineering approval.

## Publishing and updates

The GitHub Pages workflow runs the complete test suite and deploys the static site after every push to `main`. Normal updates therefore require only a reviewed commit on `main`; no build output or server deployment is maintained by hand.

## Documentation

See the `docs/` directory for product intent, architecture, durable decisions, testing, security boundaries, data model, and roadmap.

## Support development

If you find this project useful, you can support continued development, testing
and documentation:

- **Buy Me a Coffee:** [Support Damian's projects](https://buymeacoffee.com/damianborkh)
- **PayPal:** `damianborkowski88@gmail.com` — enter this recipient email in PayPal.

Contributions are voluntary support, not a purchase of an activation key or a
license, and do not change this project's license or access conditions.
Bug reports, feedback and sharing the project are also welcome.
Thank you to everyone who supports these projects!
