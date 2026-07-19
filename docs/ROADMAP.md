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

## Current reliability work

- Add sources/evidence records for material and printer claims before presenting them as authoritative.
- Test the deployed GitHub Pages update path after each release.
- Add automated keyboard and screen-reader checks beyond the current labels and dialog semantics.
- Review incomplete long-form translations; Polish and English remain the release-quality languages.

## Next coherent milestone

Recommended smallest coherent milestone:

**Evidence-backed data layer and measurement contributions**

- Give each material/printer/rule record an evidence/source field.
- Define a versioned community measurement JSON format.
- Add import/export for measurement submissions without a backend.
- Display sample size and source quality.
- Preserve starter estimates but clearly separate them from evidence-backed values.
- Add validation tests for data provenance.

This milestone improves credibility without changing the core product model or adding a backend.

## P1

- User-defined material profiles.
- Better multiple-object/multiple-material 3MF handling.
- Broader slicer metadata coverage.
- Exportable visual result card.
- Full long-form guide translations.
- Optional Playwright accessibility/RTL test suite.
- Storage schema versioning and migration.

## P2

- Moderated public measurement repository.
- More granular part-purpose questionnaire.
- Geometry-derived support/orientation hints where reliable.
- Community contribution workflow.
- Published benchmark methodology.

## Avoid premature scope

Do not add accounts, a server, cloud AI, a framework rewrite, or a large database until the static product has been validated publicly.
