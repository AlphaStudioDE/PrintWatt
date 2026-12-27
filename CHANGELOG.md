# Changelog

## v0.9.3-beta.1 — 2026-12-27

- Expanded to 67 printers and 27 standalone dryer profiles, plus three active feeders. Updated legacy sources, distinguished S4 electrical revisions and corrected Kobra 2 Neo XYZ ordering. See [hardware and evidence](docs/HARDWARE.md).
- Added eight manufacturer power defaults for Prusa MK3S+, MK4S, CORE One+ and CORE One L+. Retained saved jobs and local overrides. New model estimates name their reference profile. Dryer evidence labels distinguish ratings, maxima and per-zone allocations.
- Modelled AMS 2 Pro, AMS HT and ACE 2 Pro as either fixed separate cycles or a single whole-print meter. Updated live previews, PL/EN instructions, reports, sharing, warnings, history and calibration grouping.
- Replaced ambiguous substring-based printer matching in G-code and 3MF import with a shared unique model match. Added migration, arithmetic, input, provenance and browser tests and refreshed the offline cache.

## v0.9.2-beta.3 — 2026-12-27

- Reworked the advisor, guide, methodology, validation and fallback pages. Added an original layered mark, three locally rendered 3D illustrations, themed icons, a new link preview and a matching downloadable result card.
- Added light and dark themes with a saved preference, local Manrope fonts, compact keyboard navigation, reduced-motion support and a mobile comparison bar.
- Added a live preview of printing, drying, cost, duration and mass using the same advisor as the full report. Invalid estimates are cleared, warnings remain visible, and the preview never saves an audit.
- Added energy, cost, time and filament switches to the four-plan chart. Each bar links to its plan. Applied plans now show immediate feedback and empty history actions stay hidden.
- Kept the printer library open, moved profile transfer and reset into an optional section and focused the required allocation field after accepted multi-material imports.
- Updated English and Polish copy and added readable scenario labels while retaining the engine keys in the details. Extended offline integrity checks and end-to-end coverage. No change to power profiles or recommendation rules in this design pass.
- Added optional Buy Me a Coffee and PayPal support information to the repository README and GitHub funding configuration; application behavior is unchanged.

## v0.9.2-beta.2 — local candidate

- Added a one-click example, audit shortcuts, an owned-only printer filter, early compatibility warnings and an energy overview linking to the four plans. Updated Polish and English labels, mobile layout and dark-theme contrast.
- Corrected multi-material baseline savings and measurement provenance. Printer alternatives must support the selected nozzle and all necessary materials. Dismissing a drying change now covers additional material paths too.
- Preserved custom filament temperatures on reload and custom dryer settings when switching models. Catalogue searches no longer reset manually entered printer power.
- Added review controls for imported paths and blocked incomplete or over-allocated material budgets before analysis. Included BGcode in file selection and covered compressed, checksummed metadata with a synthetic fixture.
- Invalidated obsolete reports after edits, excluded local history from printed reports and preserved local measurements when opening shared configurations.
- Grouped calibration by equipment and materials, withheld factors until five readings, excluded failed prints from projected savings, and made older history entries accessible.
- Isolated the offline cache by project path, pinned the active shell to one version until update acceptance and improved feedback when local storage is unavailable.
- Expanded browser regression coverage, guide search and the validation page's failure filter.

## v0.9.2-beta.1 — 2026-07-20

- Added explicit multi-material paths with per-path filament allocation, compatibility, wet-state and drying demand while preserving shared print time.
- Added user-defined filament profiles stored only in the browser and safely based on an existing material family.
- Added searchable and manufacturer-filtered dryer selection while keeping the contextual Chitu Systems FilaPartner E1 recommendation restrained.
- Added local Prusa BGcode metadata import, broader multi-material G-code metadata handling and generated path review before analysis.
- Added a locally rendered 1200×630 result card for sharing without uploading project data.
- Added a five-result calibration dashboard, real-world measurement protocol and calibration CSV export without silently changing estimates.
- Expanded Polish copy for the new workflows and kept disclosed English fallback for other incomplete languages.
- Expanded the browser suite to Chromium, Firefox and WebKit with keyboard, labelling, import and new-feature regression coverage.

## v0.9.1-beta.7 — 2026-07-20

- Expanded the dryer catalogue from one manufacturer profile to 18 verified profiles across 8 manufacturers, plus the editable custom profile.
- Grouped dryer choices by manufacturer while keeping Chitu Systems FilaPartner E1 as the single contextual recommendation.
- Added official-source rated power, spool capacity, independent-chamber modelling and temperature ranges where published.
- Added complete Polish evidence copy and catalogue-integrity tests that reject missing, duplicated or unsourced dryer records.

## v0.9.1-beta.6 — 2026-07-20

- Opened the owned-printer catalogue by default so the complete printer library is immediately discoverable.
- Clarified that the planned-printer list contains only profiles marked as owned and shows the current owned count.
- Added Polish and English copy plus browser regression coverage for the default-open catalogue.

## v0.9.1-beta.5 — 2026-07-19

- Replaced the single-profile catalogue selector with compact cards for every matching printer.
- Made the ownership checkbox expand and collapse each printer's complete editable settings in place.
- Preserved simultaneous expansion for multiple owned printers, search, manufacturer filtering and keyboard focus.
- Added Polish and English interface copy plus end-to-end coverage for the new interaction.

## v0.9.1-beta.4 — 2026-07-19

- Expanded the built-in market catalogue from 7 to 41 printer profiles across 10 manufacturers, with official source links and conservative material subsets.
- Added a compact two-stage printer browser with search, manufacturer filtering and a live result count; only the selected profile renders its editable details.
- Added v5 printer-library migration that preserves existing ownership, custom profiles and measurements while adding newly published built-in profiles.
- Added a restrained, contextual Chitu Systems FilaPartner E1 recommendation linked to the official product page.
- Added catalogue integrity, migration, filtering and dryer-recommendation regression coverage.

## v0.9.1-beta.3 — 2026-07-19

- Made PWA releases atomic by versioning browser assets and matching the service-worker cache to the same release identifier.
- Completed key Polish dynamic advice translations and added browser regression coverage for Polish results.
- Added a safe v3-to-v4 printer-library migration that refreshes unchanged built-in safety data while preserving ownership and measurements.
- Reduced printer-catalog overload with collapsed evidence details and clearer material-data provenance.
- Added a versioned, size-limited local measurement exchange format; imported values are labelled as community data and never replace local measurements.
- Added cooperative 3MF cancellation, multi-material detection with explicit manual-review guidance, and clearer binary `.bgcode` rejection.
- Restored keyboard focus after dialogs and added import, migration, language, PWA-version and measurement-provenance regression tests.
- Updated GitHub Actions runtimes to their current supported major releases.

## v0.9.1-beta.2 — 2026-07-19

- Added a restrained motion system for page entry, results, dialogs, details and interactive cards, with full reduced-motion support.
- Prevented shared links from overwriting existing printer measurements or injecting untrusted source markup.
- Restricted high-confidence printer switching to comparisons backed by measured values; starter-only comparisons remain experimental.
- Aggregated wall-meter jobs using total measured energy and duration.
- Restored saved currency, added job names, duplicate prevention, individual history deletion and median energy error.
- Removed manufacturer provenance from locally modified built-in profiles.
- Added a 250 MB G-code limit, import cancellation and stronger navigation, progress and dialog labels.
- Expanded Playwright coverage from 8 to 12 end-to-end flows, including reduced-motion behavior.

## v0.9.1-beta.1 — 2026-07-19

- Added dryer profiles with an official-source Chitu Systems FilaPartner E1 record: two independent 120 W heaters and two spools per chamber.
- Added an in-browser wall-meter calculator that derives average printer power from measured kWh and duration and stores measurement provenance/sample count.
- Upgraded local applied-plan history to a versioned projected-versus-actual model with real printer/dryer energy, time, material and outcome.
- Added measured-result counters without presenting projected savings as confirmed savings.
- Preserved migration from v1 history and v3 printer profiles.

## v0.9.0-beta.1

- Fixed full G-code and 3MF apply-and-analyze flows for decimal slicer values
- Escaped untrusted import metadata and added 3MF file, entry, expansion and compression-ratio limits
- Added required-field validation, bounded shared-state loading and consent before importing a shared printer
- Separated the starter printer catalogue from printers actually owned by the user
- Corrected starter compatibility profiles and attached dated manufacturer-source records
- Modelled walls, brim and zero-spool dryer behavior; added dryer-capacity warnings and uncertainty ranges
- Added currency selection, local applied-plan history and exportable cumulative savings
- Completed new Polish import, history, validation, PWA and offline-page text
- Improved mobile navigation, compact sticky actions, progressive slicer settings and table accessibility
- Added coherent PWA update controls, origin-aware connectivity and a dedicated 1200×630 social card
- Added Playwright end-to-end coverage for imports, injection resistance, onboarding, history and mobile RTL

## v0.8.0-beta.1

- Refined the interface into a calm premium visual system with clearer hierarchy, denser controls and improved mobile navigation
- Completed Polish and English coverage across the advisor, 49-tip guide, methodology, validation, imports and report actions
- Added explicit English fallback notices for the remaining interface languages
- Localized dynamic recommendation, validation, import-progress and export-status messages
- Improved accessible labels, responsive import cards and the sticky audit action area
- Updated the PWA cache and visible product version for the public beta
- Expanded automated translation coverage while retaining all 30 advisor validation scenarios

## v0.7

- Added a shared, testable advisor rule engine
- Added 30 live and automated validation scenarios
- Added “Why this suggestion?” and “What can go wrong?” details
- Added dismiss-with-reason and automatic next-best recalculation
- Prevented dismissal of hard safety and compatibility rules
- Added exact chemical-compatibility and fire/electrical grade warnings
- Added nozzle and bed starter-range checks
- Added Validation page and CI scenario test

## v0.6

- Added installable PWA and offline operation
- Added report copy, TXT download, JSON export and print/PDF view
- Added privacy-preserving shared configuration links
- Added evidence labels to recommendations and guide tips
- Added methodology and privacy page
- Added accessibility improvements and print stylesheet
- Added current GitHub Pages Actions deployment workflow
- Added PWA icons, manifest, offline page and service worker
- Added share-codec automated test

## v0.5

- Added 15 selectable interface languages with browser-language detection and locally stored preference.
- Added right-to-left layout support for Arabic.
- Localized the core Advisor, result metrics, guide navigation and common status labels.
- Added a prominent **Before you press Print** section containing 16 human preflight checks.
- Added guidance for dimensions, scale, tolerances, slicer preview, walls, supports, layer-strength orientation, spool remaining, filament path, first-layer validation, profile verification and old G-code.
- Expanded the searchable guide from 33 to 49 tips.
- Added full preflight translations for PL, DE, ES, FR, PT-BR and IT, plus concise localized versions for TR, RU, AR, HI, ID, ZH-CN, JA and KO.
- Added language-aware guide categories, search indexing and RTL styling.

## v0.4

- Added fully local `.3mf` project import.
- Added a dependency-free browser ZIP reader for stored and DEFLATE package parts.
- Added standard 3MF model geometry parsing with units, build transforms and common component references.
- Added project-setting extraction for common PrusaSlicer, SuperSlicer, OrcaSlicer, Bambu Studio and Cura layouts.
- Added optional analysis of embedded text G-code in sliced projects.
- Added field-by-field review and confidence labels before applying imported values.
- Added warnings for geometry-only, incomplete, unusually large and ZIP64 projects.
- Added PrusaSlicer and Orca/Bambu sample projects and automated parser tests.

## v0.3

- Added fully local text G-code import.
- Added chunked parsing for larger G-code files.
- Added metadata recognition for common PrusaSlicer, OrcaSlicer, Bambu Studio and Cura output.
- Added automatic detection of print time, filament, material, printer profile, nozzle, layer height, temperatures, walls, infill, supports, brim, raft and adaptive layers when available.
- Added model-bound import and low-confidence extrusion-toolpath fallback.
- Added field-by-field review before replacing Advisor inputs.
- Added **Apply only** and **Apply and analyze** workflows.
- Added parser confidence labels and manual-check warnings.
- Added a sample G-code and automated Node.js parser tests.

## v0.2

- Added editable local printer profiles.
- Added material-specific power measurements and source labels.
- Added four complete plan variants.
- Added hard-rule and Smart Suggestion separation.

## v0.1

- Initial Advisor and searchable Energy-Saving Guide.
