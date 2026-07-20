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

## Current reliability work

- Test the deployed GitHub Pages update path after each release.
- Add automated keyboard and screen-reader checks beyond the current labels and dialog semantics.
- Review incomplete long-form translations; Polish and English remain the release-quality languages.

## Next coherent milestone

Recommended smallest coherent milestone:

**Reliable multi-material project modelling**

- Represent distinct material paths without collapsing them into one material.
- Map slicer metadata to each path only when the association is reliable.
- Calculate drying and printing demand per path while preserving shared machine time.
- Keep explicit manual review when metadata is incomplete or ambiguous.
- Add fixtures from multiple slicers and negative tests for unsafe inference.

This milestone improves credibility without changing the core product model or adding a backend.

## P1

- User-defined material profiles.
- Full multiple-object/multiple-material 3MF calculations (detection and safe fallback already exist).
- Broader slicer metadata coverage.
- Exportable visual result card.
- Full long-form guide translations.
- Optional Playwright accessibility/RTL test suite.
- Binary `.bgcode` parsing, once a maintained and testable parser path is available.

## P2

- Moderated public measurement repository.
- More granular part-purpose questionnaire.
- Geometry-derived support/orientation hints where reliable.
- Community contribution workflow.
- Published benchmark methodology.

## Avoid premature scope

Do not add accounts, a server, cloud AI, a framework rewrite, or a large database until the static product has been validated publicly.
