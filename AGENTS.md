# AGENTS.md — PrintWatt

Read `CODEX_START_HERE.md` before making changes. For non-trivial work also read the relevant files in `docs/`.

## Project invariants

- Keep PrintWatt static, dependency-light, privacy-friendly, and deployable on GitHub Pages.
- G-code and 3MF parsing must remain local in the browser. Do not add uploads, analytics, advertising trackers, accounts, or a remote AI dependency unless the user explicitly changes this decision.
- Hard fit, material, enclosure, electrical, flame, chemical, and safety warnings must not be dismissible.
- Imported project settings must be reviewed by the user before they are applied.
- Energy/time/material numbers are estimates unless clearly backed by a user measurement or slicer data. Never present false precision.
- Safety and part suitability always outrank energy savings.
- Preserve relative URLs, offline/PWA operation, mobile layout, keyboard accessibility, RTL support, and no-build GitHub Pages compatibility.
- Do not silently change built-in printer power values, supported materials, or material suitability rules. Document and test every such change.

## Required workflow

1. Inspect existing code and tests before editing.
2. Make the smallest coherent change.
3. Add or update automated tests for changed behavior.
4. Run `npm test`.
5. Update `CHANGELOG.md` and relevant documentation.
6. In the final summary, state changed files, test results, assumptions, and remaining risks.

Do not deploy, create a remote repository, or publish the site unless the user explicitly asks. GitHub publication was intentionally deferred.
