# Testing

## Required command

```bash
npm test
```

This runs:

- parser tests;
- guide/i18n tests;
- printer-catalogue integrity and source checks;
- 30 Advisor scenarios;
- dismissal/next-best recalculation;
- share codec tests;
- JavaScript syntax checks;
- static project integrity checks.

Install and run the 42 browser integration tests across Chromium, Firefox and WebKit separately:

```bash
pnpm install
pnpm exec playwright install chromium firefox webkit
pnpm test:e2e
```

## Individual commands

```bash
npm run test:unit
npm run check:syntax
npm run check:static
npm run serve
```

## Manual browser smoke test

Open the site through the local server, not `file://`, because service workers require HTTP/HTTPS.

Verify:

1. Advisor produces four plans.
2. “Why?” and risk disclosures open.
3. A non-safety recommendation can be dismissed and the next-best plan appears.
4. Hard fit/material/safety warnings have no dismissal control.
5. G-code sample imports.
6. Both 3MF samples import.
7. Shared link restores configuration and runs analysis.
8. TXT, JSON, and print/PDF actions work.
9. Language change persists.
10. Arabic uses RTL without horizontal overflow.
11. Guide search and anchors work.
12. Offline cache works after first load on a supported origin.
13. Validation page reports 30/30.
14. BGcode metadata import creates reviewable material paths.
15. Custom materials persist and the dryer catalogue filters correctly.
16. The 1200×630 result card renders without a remote dependency.
17. Check a multi-material import both with and without replacing paths. Incomplete allocations must focus the relevant field and prevent analysis.
18. Changing a setting invalidates the report. Print preview includes the current report only, without the private job history.
19. Verify pre-update and post-update asset versions under a /PrintWatt/ prefix. After accepting the update, test all four main pages offline.
20. Verify five comparable jobs are needed for calibration. Failed prints remain visible without increasing projected savings.
21. Check system theme, manual override and keyboard navigation. At phone widths, open the menu with Enter, dismiss with Escape and confirm focus returns to the menu button.
22. Change the printer watts, time, dryer and electricity price. Compare the live preview with the baseline plan. Empty a required field, then confirm the estimate and previous report are unavailable.
23. Switch the chart between energy, cost, time and mass. Confirm the warning panel remains visible and the audit timestamp does not change.
24. With the network offline, switch between the three example models. Verify local fonts and all four main pages are available after installation.

25. Open an existing v5 library. Refresh twice: owned profiles, local edits, measured aggregates and custom devices must survive; new profiles must not be checked.
26. With independent dryer time zero, check 4 h × 125 W + 2 h × 150 W = 0.80 kWh. Switch to one 180 W combined meter: the feeder power clears first, then 4 h × 180 W = 0.72 kWh. Never store this in the printer's profile.
27. Check 300 and 350 W S4 revisions, X4L and S4 Pro allocations. Verify the input and maximum on AMS 2 Pro and ACE 2 Pro never populate average power. Restore an older shared job with no feeder and check the section resets.
28. Import a K2 Pro slicer profile with both K2 and K2 Pro owned. Check that the selected printer changes only after review. An unowned K2 Plus must not select K2.

## Test philosophy

- Every behavioral rule change needs a scenario.
- Every parser feature needs a fixture.
- Do not change expected tests just to make a regression pass.
- Add negative tests for unsafe or forbidden advice.
- Use the shared core; never test a separate imitation of the rule engine.

## Browser coverage

Committed Playwright tests cover fresh-user printer selection, G-code/3MF/BGcode import-to-analysis paths, multi-material review, custom materials, dryer filtering, local result-card rendering, untrusted import and shared-link metadata, dryer/aggregated measurement workflows, projected-versus-actual history and duplicate prevention, currency persistence, edited-profile provenance, profile migration, Polish dynamic output, keyboard labels/focus restoration, community measurement import, reduced-motion behavior, mobile Arabic RTL overflow and cached offline use. The same suite runs against Chromium, Firefox and WebKit.
