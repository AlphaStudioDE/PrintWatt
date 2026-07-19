# Roadmap After Handoff

## Completed in v0.9 beta

- Secured and integrated G-code/3MF import through the complete browser flow.
- Added evidence-linked starter printer profiles and explicit uncertainty ranges.
- Added owned-printer onboarding, currency, local applied-plan history and savings export.
- Added Playwright end-to-end coverage, PWA update controls and a large social-preview card.

## Completed in v0.9.1 beta

- Added an official-source Chitu Systems FilaPartner E1 dryer profile with chamber capacity and per-heater rating.
- Added a wall-meter helper that derives and stores average printer power from measured job energy.
- Reworked applied-plan history to keep projected savings separate from real meter/slicer results and show plan accuracy.

## P0 — repository health before public release

- Run all tests in Codex and reconcile any stale docs.
- Perform a full browser/PWA test on the actual target origin.
- Verify shared links under a GitHub project-page subpath.
- Review service-worker cache/update behavior.
- Review all hard rules for false negatives and unsafe substitutions.
- Make starter/placeholder power data impossible to mistake for measured data.
- Review incomplete long-form translations and fallback notices.
- Add sources/evidence records for material and printer claims before presenting them as authoritative.
- Check mobile layout, Arabic RTL, keyboard navigation, and screen-reader labels.

## Candidate v0.8

Recommended smallest coherent milestone:

**Evidence-backed data layer and measurement contributions**

- Give each material/printer/rule record an evidence/source field.
- Define a versioned community measurement JSON format.
- Add import/export for measurement submissions without a backend.
- Display sample size and source quality.
- Preserve starter estimates but clearly separate them from evidence-backed values.
- Add validation tests for data provenance.

This milestone improves credibility without changing the core product model.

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
