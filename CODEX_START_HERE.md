# Codex Start Here — PrintWatt v0.9.1 beta

This folder is the complete handoff of PrintWatt from the original ChatGPT development thread to Codex.

## Current product

PrintWatt is a free, multilingual, static web application for reducing energy, print time, material waste, and avoidable failed 3D prints.

It has two complementary surfaces:

1. **PrintWatt Advisor** — the user describes or imports a planned print. A transparent rule engine generates:
   - current plan;
   - safe optimisation;
   - same-material optimisation;
   - maximum-potential variant;
   - hard rules;
   - Smart Suggestions;
   - explanations and risks;
   - dismissible non-safety recommendations with next-best recalculation.

2. **Energy-Saving Guide** — a searchable, linkable library of 49 tips, including human checks that an algorithm cannot reliably perform, such as:
   - measure twice, print once;
   - verify dimensions, units, scale, tolerances, and fit;
   - inspect every layer in slicer preview;
   - reconsider walls, infill, supports, orientation, first layer, remaining filament, and profile selection;
   - prevent repeat prints.

## State at handoff

- Product version: **v0.9.1-beta.2**
- Runtime: vanilla HTML/CSS/JavaScript
- Backend: none
- Build step: none
- Hosting target: GitHub Pages
- Local file parsing: `.gcode` and `.3mf`
- Languages: 15 interface languages, Arabic RTL included
- Validation: 30 advisor scenarios plus 12 Playwright end-to-end flows
- PWA/offline: implemented
- Sharing/export: implemented
- Public deployment: **active at https://alphastudiode.github.io/PrintWatt/**

## First commands

```bash
npm test
npm run serve
```

Then open:

- `http://localhost:8000/index.html`
- `http://localhost:8000/guide.html`
- `http://localhost:8000/validation.html`
- `http://localhost:8000/methodology.html`

## Read next

- `docs/PRODUCT_SPEC.md`
- `docs/ARCHITECTURE.md`
- `docs/DECISIONS.md`
- `docs/TESTING.md`
- `docs/ROADMAP.md`
- `docs/SECURITY_BOUNDARIES.md`
- `docs/DATA_MODEL.md`

## Suggested next task

Expand the evidence layer for material claims and define a versioned import/export format for community measurements. Keep starter estimates visibly separate from measured values and preserve the current no-backend architecture.
