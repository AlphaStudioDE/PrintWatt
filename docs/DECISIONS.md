# Durable Product Decisions

These decisions come from the original product design discussion and should be treated as defaults until the user explicitly changes them.

1. **GitHub-first static site.** PrintWatt must be directly usable from GitHub Pages.
2. **Free and globally accessible.** No paywall, advertising, or login requirement.
3. **Guide plus Advisor.** The traditional complete guide remains a first-class branch of the site, not an appendix to the algorithm.
4. **Hard rules plus Smart Suggestions.** Safety/compatibility gates come first; exploratory optimisation comes second.
5. **Transparent deterministic core.** Technical decisions should come from inspectable data and rules rather than an opaque remote chatbot.
6. **Human preflight matters.** Include guidance the algorithm cannot know: dimensions, fit, tolerance, orientation, walls, support placement, slicer preview, remaining filament, first layer, and profile correctness.
7. **Local processing.** G-code and 3MF stay in the browser.
8. **No false precision.** Estimates must be labeled as estimates and explain their source.
9. **Multiple owned printers.** The Advisor may recommend a smaller/lower-power printer only when the part fits and material requirements are met.
10. **Material substitution is contextual.** Example: an indoor decorative ABS figure may be better in PLA, but PLA must not be suggested for heat, UV, electrical, flame, flexibility, or other incompatible requirements.
11. **User control without suppressing safety.** Non-safety suggestions can be dismissed; hard warnings cannot.
12. **Multilingual by design.** Language architecture and RTL must survive future changes.
13. **PWA/offline.** The guide and Advisor should remain useful with unreliable connectivity.
14. **Continuously published beta.** GitHub Pages deployment is active and every push to `main` must pass unit, static and browser tests before publication.
