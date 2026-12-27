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

Each material also carries an evidence record labelled `starter-heuristic`, with a review date and a methodology link. These family-level values are starting points, not filament certification; the exact manufacturer's current data sheet remains authoritative.

Local custom materials add `custom: true` and `baseId`. They inherit functional suitability from the selected built-in family while allowing the user to record an exact name, nozzle/bed range, drying level and enclosure requirement. They are capped at 100 records and stored under `printwatt-material-profiles-v1`.

## Printer profile

```js
{
  id: "a1-mini",
  manufacturer: "Bambu Lab",
  name: "Bambu Lab A1 mini",
  volume: [180, 180, 180],
  enclosure: false,
  size: 1,
  defaultPower: 95,
  nozzles: [0.2, 0.4, 0.6, 0.8],
  materials: ["PLA", "PVB", "PETG", "TPU"],
  measurements: {
    PLA: {
      watts: 95,
      source: "starter",
      sampleCount: 0,
      totalEnergyKwh: 0,
      totalHours: 0,
      method: "",
      updatedAt: null
    }
  },
  compatibilityEvidence: { reviewed, url, note },
  estimatePeer, // optional reference for the starter estimate
  powerEvidence: { quality: "starter", reviewed, note, averages, url } // averages and url optional
}
```

Sources currently rank:

1. `measured`
2. `manufacturer`
3. `community`
4. `starter`

For a factory profile, `powerEvidence.averages[materialId]` supplies the exact material's published watts, if available. The automatic record has method `published-average`. A saved user value wins. Use `profilePower` to initialize missing values, not the printer's rated PSU wattage. See [hardware notes](HARDWARE.md).

Wall-meter jobs are aggregated as `totalEnergyKwh / totalHours`; they are not averaged as independent watt values. Manual average-power entries start a new measurement series because their underlying energy and duration are unknown.

Printer profiles are stored under the v5 key. The v4/v3/v2 migration preserves custom/user-modified records, ownership and local measurements while refreshing canonical safety and compatibility fields for unchanged built-in profiles. New built-in profiles are appended as unowned, so catalogue growth never marks equipment as belonging to the user.

## Measurement exchange v1

```js
{
  format: "printwatt-printer-measurements",
  version: 1,
  exportedAt: "2026-07-19T00:00:00.000Z",
  records: [{ printerId, materialId, watts, sampleCount, method, updatedAt }]
}
```

Only `measured` local records are exported. Valid imported records are stored as `community`, are limited to known local printer/material pairs and cannot replace an existing local measurement.

## Advisor state

Important fields:

```js
{
  jobName, part, x, y, z,
  heat, fine, strength, uv, flex, flame, chemical,
  material,
  materialPaths: [{ id, material, grams, spools, dryerHours, storedDry, wet }],
  printer, printers,
  feeder, // null or { id, name, mode, watts, hours, source }
  dryerHours, dryerPower, spools, chambers, storedDry, wet,
  nozzle, layer, walls, infill,
  nozzleTemp, bedTemp,
  supports, raft, brim, adaptive,
  printHours, grams,
  avgPower, powerSource,
  price, currency
}
```

The primary path receives the unallocated remainder of total filament. Up to seven additional paths can be entered. Every selected path needs a positive allocation; path allocations cannot exceed the total. Print time remains shared while compatibility and drying demand are evaluated per path. Because slicer metadata does not reliably expose time per tool, allocated filament mass is disclosed and used only as a planning proxy when weighting material-specific printer power. Automatic material substitution is disabled and alternative printers must support every path.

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
  printEnergy, dryEnergy, standaloneDryEnergy, extraDryEnergy, feederEnergy,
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

An applied entry stores a job name, audit identifier, date, selected plan/printer/material, baseline and applied estimates, and projected energy/time/material savings. The same plan cannot be added twice from one analysis. An optional `actual` record stores wall-meter printer energy, dryer energy, time, material and outcome. Projected savings are never relabelled as measured savings; the summary reports median absolute energy error and, after five results, the median measured-to-planned factor without silently changing any profile. Entries can be deleted individually. History remains local, is capped at 250 entries, and exports as versioned JSON or calibration CSV.

Calibration uses a separate series for each printer ID, ordered material IDs, active standalone dryer ID, feeder ID and metering mode. A missing dryer ID denotes no planned dryer or legacy data. Older entries without a path list fall back to their primary material ID. Readings with missing IDs, zero or non-finite planned or actual energy cannot establish a factor. Only a series with five usable results shows a median. A combined factor is not exported for mixed series. Check comparability of actual jobs before interpreting any series, particularly older entries.

Failed prints stay in outcome counts and measurement evidence but do not add projected savings. The actual-result dialog starts without estimates copied into measured fields. Results are displayed in groups of twenty up to the 250-entry history limit.

## Dryer profile

```js
{
  id, manufacturer, name,
  chambers, spoolsPerChamber,
  wattsPerChamber,
  source, basis, // source of documentation vs rated, maximum, allocated or starter
  temperature,             // optional published control range
  evidence: { reviewed, note, url }
}
```

`chambers` counts independently switchable heating zones, not physical lids or shelves. A shared four-spool box is one chamber; a dual-zone dryer is two. `wattsPerChamber` is a rated or explicitly allocated planning input. Actual energy can differ when a thermostatic heater cycles. Manufacturer profiles require a current official HTTPS evidence link; the custom profile remains an editable estimate.

## Active feeder

`FEEDER_PROFILES` in `dryer-data.js` is separate from the standalone catalogue. Only an average can fill the separate-cycle power field. A job link contains at most one feeder with `id`, `mode`, `hours` and `watts`. Reject unknown IDs, power outside 1–5000 W, invalid modes, nonzero hours in `included` mode and hours outside 0.01–240 in `separate` mode. Reconstruct the name locally, set shared provenance to community and clear this selection for old links.

`standaloneDryEnergy` includes the primary and additional dryer paths. In separate mode, `dryEnergy` also includes the feeder's fixed watt-hours divided by 1000. In included mode, the combined meter replaces printer power for all paths; `feederEnergy = 0` means no additional charge, not zero physical consumption. A history entry may store the feeder and `plannedFeederEnergy` for context. A real separate-cycle reading belongs under drying; a shared reading belongs under printing.
