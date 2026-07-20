# Product Specification

## Mission

Make practical 3D-printing energy savings globally accessible, readable, and actionable. PrintWatt should help users save energy without trading away safety, required material properties, reliability, or part function.

Core message:

> The most energy-efficient print is often the failed or unnecessary repeat print that never has to happen.

## Primary users

- beginners who need clear, non-judgmental guidance;
- experienced hobbyists with multiple printers;
- workshops and small businesses;
- users with filament dryers and multi-material systems;
- contributors translating or validating guidance.

## Product surfaces

### Advisor

Inputs may be entered manually or imported from G-code/3MF:

- part purpose and functional requirements;
- dimensions;
- primary material and optional additional material paths;
- user-defined local material profiles based on a known family;
- owned and selected printers;
- nozzle/layer/walls/infill/temperatures;
- supports, raft, brim, adaptive layers;
- time and filament estimate;
- dryer use and storage;
- power measurements and source.

Outputs:

- four complete plans;
- energy, cost, time, and material estimates;
- hard non-dismissible warnings;
- high-confidence recommendations;
- experimental Smart Suggestions;
- “Why?” and “What can go wrong?” details;
- ability to dismiss non-safety optimisations with a reason;
- next-best recalculation;
- report export and shareable configuration.
- locally generated social result card;
- explicit currency context;
- local history of applied plans with projected savings kept separate from real meter/slicer results;
- sourced dryer profiles with rated chamber capacity and editable power.
- calibration evidence after at least five comparable measured results.

### Guide

A searchable and linkable library of practical techniques. It must include both machine-readable optimisation topics and human-only preflight checks.

Every tip should communicate:

- what to do;
- why it may save energy/material/time;
- how to apply it;
- likely impact;
- cost/difficulty;
- evidence/confidence;
- risks or limits where relevant.

### Validation

A public validation page and Node test suite must exercise the exact same `advisor-core.js` rule engine as the Advisor UI.

## Safety principles

- Safety and functional requirements outrank energy savings.
- No automatic downgrade for electrical, flame-related, structural, chemical, or heat-critical parts.
- No automatic application of imported temperatures/settings.
- A warning that protects safety, fit, or material compatibility cannot be dismissed.
- Experimental changes require explicit testing language.

## Privacy principles

- No account.
- No server-side file processing.
- No analytics or advertising trackers.
- No remote AI required for core advice.
- Printer profiles and rejected suggestions remain local.
- Shared links encode only the chosen print configuration.

## Accessibility and global reach

- Mobile-first readability.
- Keyboard navigation.
- Visible focus.
- Reduced-motion support.
- High-contrast/forced-colour resilience.
- Arabic RTL.
- Simple language and progressive disclosure.
- English fallback must be explicitly disclosed when translations are incomplete.

## Non-goals for the current architecture

- exact slicer replacement;
- structural engineering certification;
- fire/electrical certification;
- universal material compatibility database presented as authoritative;
- cloud accounts or social features;
- precise energy prediction without measurements.
