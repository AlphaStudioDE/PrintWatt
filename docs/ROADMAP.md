# Roadmap After Handoff

## Completed in v0.9 beta

- Secured and integrated G-code/3MF import through the complete browser flow.
- Added evidence-linked starter printer profiles and explicit uncertainty ranges.
- Added owned-printer onboarding, currency, local applied-plan history and savings export.
- Added Playwright end-to-end coverage, PWA update controls and a large social-preview card.

## Completed in v0.9.1 beta

- Added an official-source Chitu Systems FilaPartner E1 dryer profile with chamber capacity and per-heater rating.
- Added a wall-meter helper that derives and stores average printer power from measured job energy.
- Reworked applied-plan history to keep projected savings separate from real meter/slicer results and show median energy error.
- Secured shared printer imports so they require consent and cannot overwrite existing local measurements.
- Limited G-code input to 250 MB, added cancellation, and expanded accessibility labels.
- Aggregated wall-meter jobs by total energy and duration instead of replacing the latest value.
- Added visible material-evidence labels and a versioned local measurement exchange format.
- Added v4 printer-profile migration, atomic PWA release assets, cooperative 3MF cancellation and multi-material detection.
- Expanded the curated market catalogue to 41 sourced profiles with a compact selected-profile browser, manufacturer filters and v5 migration.
- Added a restrained, contextual Chitu Systems FilaPartner E1 recommendation linked to the official product page.
- Expanded dryer selection to 18 verified manufacturer profiles across 8 brands, grouped by manufacturer and backed by official power/capacity evidence.

## Completed in v0.9.2 beta

- Added reliable multi-material project paths with explicit allocations, per-path compatibility and drying checks, and shared print time.
- Added bounded local custom-material profiles based on built-in safety families.
- Added dryer search/manufacturer filters, a local 1200×630 result card and broader multi-material slicer metadata.
- Added Prusa BGcode v1 metadata parsing without expanding toolpaths.
- Added a measured-result calibration factor, real-world collection protocol and CSV export.
- Expanded keyboard/labelling checks and configured Chromium, Firefox and WebKit coverage.
- Completed Polish and English copy for the new workflows; other incomplete languages keep disclosed English fallback.

## Completed in v0.9.3 beta

- Added 26 printers and 9 dryer profiles, documented power evidence and checked retained hardware sources.
- Separated feeder cycles and combined measurements, including history, report and calibration semantics.
- Merged material-specific manufacturer defaults into untouched v5 profiles without replacing locally recorded jobs.

## Current reliability work

- Test the deployed GitHub Pages update path after each release.
- Collect real wall-meter datasets; software can support the protocol but cannot manufacture physical evidence.
- Add more real BGcode and multi-material fixtures as slicer variants become available.
- Review incomplete long-form translations; Polish and English remain the release-quality languages.

## Next coherent milestone

Recommended smallest coherent milestone:

**Evidence-backed calibration dataset**

- Gather at least five comparable wall-meter jobs for each initial printer/material workflow.
- Keep successful, defective and failed prints in the dataset.
- Compare planned and measured energy, time and filament without silently auto-correcting user profiles.
- Publish the measurement protocol before publishing aggregate claims.

## P1

- Full multiple-object 3MF object-to-path association where metadata is unambiguous.
- Full long-form guide translations beyond Polish and English.
- Deeper automated screen-reader semantics beyond current keyboard, label and RTL coverage.
- Additional real BGcode fixture coverage, including checksum-bearing and compressed metadata blocks.

## P2

- Moderated public measurement repository.
- More granular part-purpose questionnaire.
- Geometry-derived support/orientation hints where reliable.
- Community contribution workflow.
- Published benchmark methodology.

## Avoid premature scope

Do not add accounts, a server, cloud AI, a framework rewrite, or a large database until the static product has been validated publicly.
