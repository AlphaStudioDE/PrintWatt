# PrintWatt v0.9.3-beta.1 Validation Report

## Result

- Advisor scenarios: **30/30 passed**
- G-code parser tests: passed
- BGcode metadata parser tests: passed
- 3MF parser tests: passed
- Core language tests: passed
- Guide and translation tests: passed
- Share-link codec tests: passed
- JavaScript syntax checks: passed
- HTML parsing, local links and duplicate-ID checks: passed
- Service-worker cache resource checks: passed
- Chromium interaction smoke tests: passed
- Complete Polish guide and dynamic interface translation checks: passed
- Playwright end-to-end tests: **126/126 passed** (42 flows in Chromium, Firefox and WebKit).
- Responsive follow-up: **432/432** document width checks within a 1 CSS pixel tolerance. Advisor with an active ACE 2 Pro cycle and example report, Guide, Methodology and Validation were checked at 320, 360, 390, 500, 700, 768, 820, 850, 1024, 1060, 1255 and 1440 CSS pixels in Polish, English and Arabic in all three engines.
- Local axe-core 4.14.1 checks in Chromium: no automated violations detected on the Polish Advisor with AMS HT and example results, Guide, Methodology, Validation, Offline and 404 pages in both themes (WCAG 2.0/2.1 A/AA tags and best practices). This is not a manual screen reader review or certification.
- Keyboard checks: theme persistence across all main pages, phone navigation focus and Escape, optional profile controls, chart navigation and form dialogs. Preview estimates include drying and clear on invalid input.
- Offline coverage: local fonts, brand and illustrations in Cache Storage on all engines. Chromium and Firefox also reloaded and analyzed an example with the network disabled. WebKit exercised the cached file list rather than offline navigation.
- Regression tests for weighted power, secondary drying preferences, printer/nozzle compatibility and custom temperature persistence: passed
- Synthetic DEFLATE-compressed BGcode with CRC and multiple materials: passed
- Session-only operation, print-history isolation, calibration grouping, stale reports, import review and shared-link consent: passed
- Local Chromium update rehearsal at `/PrintWatt/`: the active version remained unchanged until acceptance. Advisor, Guide, Methodology and all 30 validation scenarios worked offline after activation. The initial assets were served from 0.9.2-beta.3 (Git 66a5f5e), the updated assets from the working tree. A saved 113 W ABS reading and dark mode survived, while an untouched MK3S+ PLA estimate became the published 80 W. No public deployment was involved.
- 3MF and G-code resource-limit, cancellation and import-metadata escaping tests: passed
- Shared-link measurement overwrite and markup-injection regression tests: passed
- Currency persistence, measurement aggregation and edited-profile provenance tests: passed
- Atomic PWA asset/cache version checks and v3/v4-to-v5 profile migration tests: passed
- Polish dynamic-result, dialog-focus and community-measurement import tests: passed
- 67-profile printer catalogue integrity, search/filter and contextual E1 recommendation tests: passed
- 27 standalone dryers plus custom, 3 active feeders, catalogue integrity, manufacturer evidence and Polish evidence-copy tests: passed
- Custom-material normalization/storage and multi-material-path allocation tests: passed
- BGcode metadata, local result-card, dryer-filter and keyboard/labelling browser tests: passed

The three-browser checks covered:

- separate/combined feeder accounting, missing averages, source labels, disabled controls and the baseline meter;
- legacy v5 migration, repeated reloads, custom printer dimensions and material-specific provenance;
- feeder links with unknown variants, mismatched modes and invalid wattage; independent calibration groups;
- model selection after review, including K2 versus K2 Pro and an unknown variant;
- generating a complete audit;
- opening the “Why?” and risk sections;
- dismissing a material recommendation;
- recalculating without the dismissed optimisation;
- continuing with the next-best printer recommendation;
- preventing dismissal of a hard material-suitability rule;
- rendering all 30 validation cases with no failures;
- checking the mobile layout for horizontal overflow;
- importing Prusa BGcode metadata into explicit material paths;
- persisting custom materials and filtering the dryer catalogue;
- rendering the result card locally at 1200×630;
- keyboard focus, field labelling, reduced motion and cached availability.

## Scenario catalogue

1. **Indoor ABS figure on a large printer** — required rules: material, printer, layer, infill, dryer-chambers; required suggestions: adaptive, supports, drying; classification: adaptive=Likely, supports=Experimental, drying=Experimental
2. **Small PLA part should prefer a smaller printer** — required rules: printer; forbidden rules: material-suitability
3. **PLA selected for high heat** — required rules: material-suitability; required suggestions: material; classification: material=Experimental
4. **Electrical flame-related PLA part** — required rules: material-suitability, safety-certification; forbidden rules: material
5. **Flexible part incorrectly assigned PLA** — required rules: material-suitability; required suggestions: material; classification: material=Experimental
6. **Flexible TPU part** — forbidden rules: material-suitability, material
7. **Outdoor UV part in ABS** — required rules: material-suitability; required suggestions: material; classification: material=Experimental
8. **Outdoor UV part in ASA** — forbidden rules: material-suitability, material
9. **Model exceeds A1 mini volume** — required rules: fit
10. **ABS on an open large printer** — required rule: enclosure; manufacturer compatibility is retained but thermal-control risk remains hard-blocked
11. **Ordinary PETG on A1 mini** — forbidden rules: fit, material-support, enclosure, material-suitability
12. **Fine detail blocks larger-nozzle advice** — forbidden suggestions: nozzle
13. **Simple part can consider 0.6 nozzle** — required suggestions: nozzle; classification: nozzle=Experimental
14. **Structural part protects infill** — forbidden suggestions: infill
15. **Decorative high infill is reduced** — required rules: infill
16. **Supports trigger manual review** — required suggestions: supports; classification: supports=Experimental
17. **No support advice when supports are off** — forbidden suggestions: supports
18. **Raft triggers an adhesion-tested alternative** — required suggestions: raft; classification: raft=Experimental
19. **Sealed PLA drying should be questioned** — required suggestions: drying; classification: drying=Experimental
20. **Wet nylon should not skip drying** — forbidden suggestions: drying
21. **One spool should use one chamber** — required rules: dryer-chambers
22. **Four spools do not force one chamber** — forbidden suggestions: dryer-chambers
23. **Very thin layer gets conservative increase** — required rules: layer
24. **Already coarse fine-detail layer is preserved** — forbidden suggestions: layer
25. **Mechanical ABS with strength remains conservative** — forbidden suggestions: material, infill
26. **PC-ABS high-heat part** — forbidden rules: material-suitability
27. **Indoor PVB lamp can consider PLA** — required rules: material
28. **Chemical requirement always asks for exact verification** — required rules: chemical-verification; forbidden rules: material
29. **ABS-FR still requires exact grade verification** — required rules: safety-certification; forbidden rules: material-suitability, material
30. **Out-of-range nozzle and bed settings are flagged** — required rules: nozzle-temperature-high, bed-temperature-high

## Important limitation

These tests verify the behaviour of PrintWatt’s rule engine. They do not certify the mechanical strength, fire behaviour, electrical suitability, chemical resistance or safety of a real printed part. Manufacturer documentation and physical testing remain authoritative.

[Catalogue evidence and exceptions](docs/HARDWARE.md) are based on documentation and editable assumptions. No new physical wall-meter measurements were supplied. The energy comparison and calibration tests verify arithmetic with fixtures, not real-world savings. The compressed BGcode regression uses a generated file. More exports from different slicer releases would improve coverage.
