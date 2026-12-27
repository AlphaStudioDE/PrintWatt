# Security, Privacy, and Safety Boundaries

## Untrusted files

G-code, BGcode and 3MF files are untrusted input.

Requirements:

- parse locally;
- never execute content;
- enforce size and decompression limits;
- reject unsupported ZIP64/oversized structures safely;
- avoid HTML injection when rendering metadata;
- keep parser errors recoverable;
- add malicious/truncated fixture tests when parser behavior changes.

The 3MF reader enforces a 100 MB input/entry limit, 2,048-entry limit, 200 MB declared expanded-total limit and 200:1 compression-ratio limit. Streaming DEFLATE output is stopped when the entry limit is crossed. Import metadata is HTML-escaped before display. Cancellation is cooperative between file, archive, settings, geometry and embedded-G-code stages; browser file reads and synchronous decompression cannot be interrupted mid-operation.

The G-code reader rejects files above 250 MB before reading them, parses accepted files in chunks, and supports user cancellation between chunks.

The BGcode reader accepts only the official v1 `GCDE` container, limits block count, stored/expanded size and compression ratio, and extracts INI-style metadata blocks only. Unsupported encodings/compressions are skipped with an explicit warning. It does not expand MeatPack toolpaths or infer geometry from binary motion blocks.

## Shared links

Shared state is user-controlled input.

Requirements:

- validate version and shape;
- limit encoded payload length;
- normalize numeric ranges;
- do not let a shared link silently override hard safety policy;
- never insert shared strings as raw HTML.

Shared printer data requires confirmation before a new local profile is created or an existing unowned profile is marked as owned. A shared link never overwrites measurements or provenance on an existing local printer profile.

Unknown materials, missing secondary profiles and missing dryers stop a shared configuration before the form is changed. Local custom filament profiles are not portable in v1 links. Use a report instead. Incoming power values are never presented as local measurements, and an existing local measurement takes precedence. Print/PDF excludes local history and form controls.

## Local storage

Printer storage uses a versioned v5 key with backward-compatible v4/v3/v2 loading and bounded normalization. Migration refreshes canonical fields of unchanged built-in profiles, appends new catalogue records as unowned, and preserves ownership and measurements; user-modified and custom profiles remain intact. Custom materials use a separate bounded v1 key and inherit safety suitability from a built-in family. Applied-plan history uses its own versioned key.

## Measurement exchange

Measurement JSON is untrusted local input. Imports are limited to 1 MB and 5,000 records, normalized and matched only to an existing printer/material pair. Imported records are always downgraded to `community` provenance and never overwrite a local `measured` record. Exports include only locally measured records, not starter estimates or imported community values.

Treat stored profiles and dismissed reasons as untrusted data after reload. Normalize before use. Future schema changes need a version and migration path.

## Safety advice

PrintWatt cannot certify:

- structural strength;
- pressure vessels;
- food or medical use;
- electrical insulation;
- flame resistance;
- chemical compatibility;
- automotive/aerospace safety;
- safe unattended operation.

The interface must direct users to manufacturer documentation and physical testing for critical applications.

## PWA

Service-worker changes can strand users on stale versions. HTML asset query versions, cached asset query versions and the cache name must share one release identifier; static checks enforce this relationship. Test updates under the final GitHub Pages path.

Cache names include the project path. Before retiring a previous release, the worker verifies both the PrintWatt naming convention and the presence of the current scope's index. Ignore query parameters only for navigations, never to substitute a different version of a script.

## No telemetry

Do not add remote error logging or analytics by default. If ever proposed, require explicit user approval, a privacy analysis, and a no-tracking alternative.
