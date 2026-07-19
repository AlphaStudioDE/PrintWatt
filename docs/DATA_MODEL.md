# Data Model Reference

## Material record

```js
{
  id: "PLA",
  name: "PLA",
  energy: 1.0,              // relative heuristic, not a universal measured value
  nozzle: [190, 230],       // starter range
  bed: [0, 65],             // starter range
  enclosure: false,
  dry: "low",
  flame: false,             // present only where relevant
  ok: {
    decorative: 1,
    prototype: 1,
    enclosure: 1,
    mechanical: 0.4,
    outdoor: 0,
    heat: 0,
    flexible: 0,
    lamp: 1,
    electrical: 0.3
  }
}
```

`ok` is a heuristic suitability score used by the rule engine. It must not be treated as certification.

## Printer profile

```js
{
  id: "a1-mini",
  name: "Bambu Lab A1 mini",
  volume: [180, 180, 180],
  enclosure: false,
  size: 1,
  defaultPower: 95,
  nozzles: [0.2, 0.4, 0.6, 0.8],
  materials: ["PLA", "PVB", "PETG", "TPU"],
  measurements: {
    PLA: { watts: 95, source: "starter" }
  },
  compatibilityEvidence: { reviewed, url, note },
  powerEvidence: { quality: "starter", reviewed, note }
}
```

Sources currently rank:

1. `measured`
2. `manufacturer`
3. `community`
4. `starter`

## Advisor state

Important fields:

```js
{
  part, x, y, z,
  heat, fine, strength, uv, flex, flame, chemical,
  material,
  printer, printers,
  dryerHours, dryerPower, spools, chambers, storedDry, wet,
  nozzle, layer, walls, infill,
  nozzleTemp, bedTemp,
  supports, raft, brim, adaptive,
  printHours, grams,
  avgPower, powerSource,
  price, currency
}
```

## Plan

A generated plan extends the current state with:

```js
{
  key, label, description,
  material, printer,
  nozzle, layer, infill, adaptive,
  supportFraction, raft,
  dryerHours, chambers,
  confidence,
  hours, grams,
  power, powerSource,
  printEnergy, dryEnergy,
  total, cost, savings
}
```

## Recommendation

```js
{
  key,
  id,
  title,
  text,
  confidence,
  evidence,
  tags,
  dismissible,
  why,
  risk
}
```

Recommendation keys are durable behavior identifiers. Changing a key affects dismissal storage and validation tests.

## Applied-plan history

An applied entry stores the date, selected plan/printer/material, baseline and applied estimates, and projected energy/time/material savings. An optional `actual` record stores wall-meter printer energy, dryer energy, time, material and outcome. Projected savings are never relabelled as measured savings. History remains local, is capped at 250 entries, and exports as versioned JSON.

## Dryer profile

```js
{
  id, name,
  chambers, spoolsPerChamber,
  wattsPerChamber,
  source,
  evidence: { reviewed, note, url }
}
```

`wattsPerChamber` is a rated or editable input. Actual energy can differ when a thermostatic heater cycles.
