# Security, Privacy, and Safety Boundaries

## Untrusted files

G-code and 3MF files are untrusted input.

Requirements:

- parse locally;
- never execute content;
- enforce size and decompression limits;
- reject unsupported ZIP64/oversized structures safely;
- avoid HTML injection when rendering metadata;
- keep parser errors recoverable;
- add malicious/truncated fixture tests when parser behavior changes.

## Shared links

Shared state is user-controlled input.

Requirements:

- validate version and shape;
- limit encoded payload length;
- normalize numeric ranges;
- do not let a shared link silently override hard safety policy;
- never insert shared strings as raw HTML.

## Local storage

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

Service-worker changes can strand users on stale versions. Increment cache versions deliberately and test updates under the final GitHub Pages path.

## No telemetry

Do not add remote error logging or analytics by default. If ever proposed, require explicit user approval, a privacy analysis, and a no-tracking alternative.
