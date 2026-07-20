# PrintWatt v0.9.2-beta.1 Validation Report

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
- Playwright end-to-end tests: **66/66 passed** (22 flows in Chromium, Firefox and WebKit)
- 3MF and G-code resource-limit, cancellation and import-metadata escaping tests: passed
- Shared-link measurement overwrite and markup-injection regression tests: passed
- Currency persistence, measurement aggregation and edited-profile provenance tests: passed
- Atomic PWA asset/cache version checks and v3/v4-to-v5 profile migration tests: passed
- Polish dynamic-result, dialog-focus and community-measurement import tests: passed
- Forty-one-profile catalogue integrity, search/filter and contextual E1 recommendation tests: passed
- Nineteen-profile dryer catalogue integrity, manufacturer evidence and Polish evidence-copy tests: passed
- Custom-material normalization/storage and multi-material-path allocation tests: passed
- BGcode metadata, local result-card, dryer-filter and keyboard/labelling browser tests: passed

The three-browser checks covered:

- generating a complete audit;
- opening the “Why?” and risk sections;
- dismissing a material recommendation;
- recalculating without the dismissed optimisation;
- continuing with the next-best printer recommendation;
- preventing dismissal of a hard material-suitability rule;
- rendering all 30 validation cases with no failures;
- checking the mobile layout for horizontal overflow.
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
