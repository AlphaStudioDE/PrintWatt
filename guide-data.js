const GUIDE_TIPS = [
  {
    "id": "measure-twice-print-once",
    "category": "Before you press Print",
    "title": "Measure twice, print once",
    "summary": "A dimensional mistake can waste an entire print even when every machine setting is correct.",
    "how": "Re-check the model dimensions, units and scale against the real object. For mating parts, measure the actual connector, screw, bearing or opening instead of relying only on a catalogue value.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "dimensions",
      "scale",
      "failure prevention"
    ]
  },
  {
    "id": "verify-units-scale",
    "category": "Before you press Print",
    "title": "Verify units and model scale",
    "summary": "Millimetres, inches and accidental percentage scaling can turn a correct design into scrap.",
    "how": "Compare one known dimension in the slicer with the CAD model or a physical measurement. Confirm that automatic unit conversion did not change the part size.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "units",
      "CAD",
      "scale"
    ]
  },
  {
    "id": "test-fit-critical-area",
    "category": "Before you press Print",
    "title": "Print only the critical fit before the whole part",
    "summary": "A ten-minute tolerance coupon can prevent repeating a ten-hour enclosure or assembly.",
    "how": "Cut out and print the socket, hinge, thread, snap-fit, bearing seat or cable opening first. Adjust clearance before committing to the complete model.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "tolerance",
      "fit test",
      "prototype"
    ]
  },
  {
    "id": "confirm-correct-profile",
    "category": "Before you press Print",
    "title": "Confirm that the correct printer, nozzle and material profile is active",
    "summary": "An old or mismatched profile can cause poor extrusion, weak layers or a failed first layer.",
    "how": "Before slicing, verify printer model, build plate, nozzle diameter, filament type and material vendor profile. Re-slice after changing any of them; do not send an old G-code file blindly.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "profile",
      "nozzle",
      "material"
    ]
  },
  {
    "id": "inspect-slicer-preview",
    "category": "Before you press Print",
    "title": "Inspect the slicer preview layer by layer",
    "summary": "The preview often reveals missing walls, unsupported islands, hidden bridges and unnecessary material before electricity is used.",
    "how": "Move through the layers and inspect perimeters, top surfaces, supports, travel, seams, bridges, purge structures and the first layer. Pay special attention where geometry becomes thin or starts in mid-air.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "preview",
      "islands",
      "failure prevention"
    ]
  },
  {
    "id": "review-wall-count",
    "category": "Before you press Print",
    "title": "Ask whether every wall is necessary",
    "summary": "Extra walls increase time and material, while too few walls can force a complete reprint.",
    "how": "Choose wall count from the part's load, nozzle width and required surface quality. Use local modifiers to strengthen only screw areas, clips or impact zones instead of thickening the entire model.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "walls",
      "local modifiers",
      "strength"
    ]
  },
  {
    "id": "review-supports-manually",
    "category": "Before you press Print",
    "title": "Review every support region manually",
    "summary": "Automatic support generation can add large structures that are not actually needed.",
    "how": "Use the preview to remove supports from bridges the printer can handle, paint only critical contact points and check support interface settings. Do not remove supports that prevent a likely failure merely to reduce material.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "supports",
      "support interface",
      "preview"
    ]
  },
  {
    "id": "check-strength-orientation",
    "category": "Before you press Print",
    "title": "Check layer direction against the real load",
    "summary": "A low-energy print that breaks and must be redesigned is not an efficient print.",
    "how": "Orient mechanical parts so the main stress does not split weak layer interfaces. Balance strength direction against supports, print time and surface finish.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "anisotropy",
      "strength",
      "orientation"
    ]
  },
  {
    "id": "check-spool-remaining",
    "category": "Before you press Print",
    "title": "Confirm there is enough usable filament on the spool",
    "summary": "Running out of material near the end wastes hours of heating and machine time.",
    "how": "Compare the slicer's material estimate with spool weight or a reliable remaining-filament estimate. Include purge, supports and a safety margin, especially when automatic spool switching is unavailable.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "spool",
      "filament estimate",
      "failure prevention"
    ]
  },
  {
    "id": "inspect-filament-path",
    "category": "Before you press Print",
    "title": "Inspect the complete filament path",
    "summary": "A crossed loop, high-friction guide or blocked spool can stop an otherwise perfect long print.",
    "how": "Check that the spool unwinds freely, the filament is not trapped under another loop and PTFE tubes, guides and feeders have no sharp bends or excessive drag.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "tangle",
      "spool path",
      "extrusion"
    ]
  },
  {
    "id": "first-layer-test",
    "category": "Before you press Print",
    "title": "Run a first-layer test after meaningful changes",
    "summary": "A short verification is cheaper than discovering poor adhesion after several hours.",
    "how": "Test after changing nozzle, plate, material, major maintenance, Z-offset or printer location. Confirm line contact, squish and consistency across the bed before a long job.",
    "impact": "Very high",
    "cost": "Low",
    "tags": [
      "first layer",
      "Z-offset",
      "adhesion"
    ]
  },
  {
    "id": "review-time-material-estimate",
    "category": "Before you press Print",
    "title": "Question surprising time or material estimates",
    "summary": "An unexpected jump often indicates accidental fine layers, excessive infill, supports or a wrong profile.",
    "how": "Compare the estimate with similar previous prints. If it looks unreasonable, inspect layer height, speed limits, wall count, infill, support volume, purge and model scale before starting.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "estimate",
      "sanity check",
      "slicer"
    ]
  },
  {
    "id": "verify-bed-surface",
    "category": "Before you press Print",
    "title": "Match the build surface and adhesion method to the material",
    "summary": "The wrong plate selection or adhesive can cause a preventable release or damaged surface.",
    "how": "Confirm the physical plate matches the slicer setting, clean it using the appropriate method and use glue or release agent only where the material and manufacturer recommend it.",
    "impact": "Very high",
    "cost": "Low",
    "tags": [
      "build plate",
      "adhesion",
      "profile"
    ]
  },
  {
    "id": "check-old-gcode",
    "category": "Before you press Print",
    "title": "Do not reuse old G-code without checking it",
    "summary": "A file sliced for another nozzle, printer, plate or filament may still start printing but fail later.",
    "how": "Prefer re-slicing from the project. When old G-code must be used, confirm printer, nozzle, material temperatures, dimensions, start code and any hardware changes.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "G-code",
      "profile",
      "version"
    ]
  },
  {
    "id": "save-known-good-profiles",
    "category": "Before you press Print",
    "title": "Save and label proven profiles",
    "summary": "Reliable profiles reduce experimentation, failed prints and accidental changes.",
    "how": "Keep versioned profiles for each printer, nozzle, plate and material combination. Name experimental profiles clearly and do not overwrite the last known-good setup.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "profiles",
      "repeatability",
      "workflow"
    ]
  },
  {
    "id": "final-preflight-check",
    "category": "Before you press Print",
    "title": "Use a final preflight checklist",
    "summary": "A thirty-second pause can prevent hours of wasted heating, movement and material.",
    "how": "Confirm model, scale, printer, plate, nozzle, material, temperatures, layer height, walls, infill, supports, filament quantity, spool path and first-layer readiness before pressing Print.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "checklist",
      "preflight",
      "failure prevention"
    ]
  },
  {
    "id": "measure-first",
    "category": "Measurement and planning",
    "title": "Measure before changing anything",
    "summary": "Use a plug-in energy meter to compare real print and drying profiles.",
    "how": "Record average power, total kWh, print time, material, temperatures and whether one or two dryer chambers were active. Maximum rated wattage is not the same as average consumption.",
    "impact": "High",
    "cost": "Low",
    "tags": [
      "measurement",
      "wattmeter",
      "baseline"
    ]
  },
  {
    "id": "choose-small-printer",
    "category": "Printer choice and heating",
    "title": "Use the smallest suitable printer",
    "summary": "Do not heat a very large build plate for a small part when a smaller compatible printer is available.",
    "how": "Check model dimensions, material compatibility, enclosure needs and nozzle size before selecting the machine. The smallest printer is not always best, but oversized heated surfaces often waste energy.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "printer selection",
      "heated bed"
    ]
  },
  {
    "id": "material-fit",
    "category": "Material selection",
    "title": "Use the least demanding material that safely meets the job",
    "summary": "A decorative indoor figure rarely needs the heat, enclosure and drying requirements of an engineering filament.",
    "how": "Start from functional requirements: temperature, UV, chemicals, flexibility, strength and fire behaviour. Never downgrade a safety-critical part just to save power.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "PLA",
      "ABS",
      "engineering materials"
    ]
  },
  {
    "id": "dry-only-needed",
    "category": "Drying and storage",
    "title": "Dry filament only when it needs drying",
    "summary": "Do not run a dryer automatically before every print.",
    "how": "Look for popping, bubbling, rough extrusion, unexpected stringing or known moisture exposure. Compare results with a controlled sample when uncertain.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "filament dryer",
      "moisture"
    ]
  },
  {
    "id": "one-dryer-chamber",
    "category": "Drying and storage",
    "title": "Use only the required dryer chamber",
    "summary": "If one independently controlled chamber is enough, leave the other chamber off.",
    "how": "Match the number of active chambers to the number of spools and the dryer's airflow design. Heating an empty chamber adds no drying benefit.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "Chitu E1",
      "dual chamber"
    ]
  },
  {
    "id": "dry-once-store",
    "category": "Drying and storage",
    "title": "Dry once, then store passively",
    "summary": "Prevent moisture from returning instead of repeating full heating cycles.",
    "how": "Use sealed boxes or bags, regenerated desiccant, sealed unused filament outlets and humidity indicators. Print directly from dry storage when practical.",
    "impact": "High",
    "cost": "Low",
    "tags": [
      "silica gel",
      "dry box",
      "passive saving"
    ]
  },
  {
    "id": "correct-drying-profile",
    "category": "Drying and storage",
    "title": "Use the correct drying temperature and time",
    "summary": "Longer and hotter is not automatically better.",
    "how": "Follow the filament manufacturer's range, account for spool material and verify that the dryer's displayed temperature reflects the real air and filament temperature.",
    "impact": "Medium",
    "cost": "Free",
    "tags": [
      "temperature",
      "time"
    ]
  },
  {
    "id": "prepare-before-preheat",
    "category": "Printer choice and heating",
    "title": "Prepare everything before preheating",
    "summary": "Do not leave the nozzle and bed hot while searching for files, tools or filament.",
    "how": "Clean the plate, load the file, inspect the filament path and prepare tools first. Start heating only when the machine is ready to begin.",
    "impact": "Small",
    "cost": "Free",
    "tags": [
      "workflow",
      "preheat"
    ]
  },
  {
    "id": "temperature-tower",
    "category": "Slicer settings",
    "title": "Find the lowest reliable nozzle temperature",
    "summary": "A temperature tower can reveal unnecessary heater demand.",
    "how": "Lower temperature only while extrusion, surface quality, flow and layer bonding remain acceptable. Mechanical parts need destructive or functional validation.",
    "impact": "Medium",
    "cost": "Free",
    "tags": [
      "nozzle temperature",
      "calibration"
    ]
  },
  {
    "id": "lower-bed-after-first-layers",
    "category": "Slicer settings",
    "title": "Test a lower bed temperature after the first layers",
    "summary": "Some plate and material combinations need maximum bed temperature only for initial adhesion.",
    "how": "Reduce the holding temperature gradually and inspect corners, warping and layer stability. Large ABS, ASA, PC and nylon parts may still need a constant warm bed.",
    "impact": "Medium",
    "cost": "Free",
    "tags": [
      "bed temperature",
      "adhesion"
    ]
  },
  {
    "id": "reduce-heat-loss",
    "category": "Printer choice and heating",
    "title": "Reduce avoidable heat loss",
    "summary": "Cold drafts force the printer to replace lost heat and can increase warping.",
    "how": "Keep suitable printers away from open windows and air-conditioning. Use enclosures only where material and machine design permit them. Never overheat electronics or power supplies.",
    "impact": "Medium",
    "cost": "Low",
    "tags": [
      "enclosure",
      "drafts",
      "safety"
    ]
  },
  {
    "id": "hotend-sock",
    "category": "Maintenance and reliability",
    "title": "Keep a correct silicone sock on the hot end",
    "summary": "A properly fitted sock reduces heat loss and shields the block from cooling airflow.",
    "how": "Replace damaged or loose socks. Never cover sensors, wiring defects or parts that require cooling.",
    "impact": "Small",
    "cost": "Low",
    "tags": [
      "hot end",
      "insulation"
    ]
  },
  {
    "id": "bed-insulation",
    "category": "Maintenance and reliability",
    "title": "Use suitable underside bed insulation only when safe",
    "summary": "Some printers can reduce bed heat loss with appropriate insulation.",
    "how": "Use heat-rated material and preserve access to wiring, strain relief, thermal fuses and moving clearances. Do not copy a modification that is unsafe for your printer.",
    "impact": "Medium",
    "cost": "Low",
    "tags": [
      "heated bed",
      "insulation",
      "safety"
    ]
  },
  {
    "id": "orientation",
    "category": "Model design and orientation",
    "title": "Treat orientation as an energy decision",
    "summary": "Orientation changes print height, support volume, travel and failure risk.",
    "how": "Compare several orientations in the slicer. Do not choose only the shortest height; balance surface quality, strength direction, supports and bed adhesion.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "orientation",
      "supports",
      "time"
    ]
  },
  {
    "id": "reduce-supports",
    "category": "Model design and orientation",
    "title": "Avoid unnecessary supports",
    "summary": "Supports consume filament, extend print time and may increase failure risk.",
    "how": "Rotate the model, paint supports manually, use blockers, redesign overhangs, use bridges or split the model into parts.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "supports",
      "material saving"
    ]
  },
  {
    "id": "avoid-rafts",
    "category": "Slicer settings",
    "title": "Avoid rafts unless they solve a real problem",
    "summary": "A raft is a large disposable foundation.",
    "how": "Try a clean build plate, correct Z-offset, tuned first layer or a smaller brim. Keep the raft when it is the most reliable option for a difficult geometry.",
    "impact": "Medium",
    "cost": "Free",
    "tags": [
      "raft",
      "first layer"
    ]
  },
  {
    "id": "larger-nozzle",
    "category": "Slicer settings",
    "title": "Use a larger nozzle when fine detail is unnecessary",
    "summary": "A 0.6 or 0.8 mm nozzle can greatly shorten large functional prints.",
    "how": "Match line width, flow limit, layer height and cooling to the larger nozzle. Keep smaller nozzles for fine text, miniature faces and tiny channels.",
    "impact": "High",
    "cost": "Low",
    "tags": [
      "nozzle",
      "print time"
    ]
  },
  {
    "id": "layer-height",
    "category": "Slicer settings",
    "title": "Increase layer height intelligently",
    "summary": "Fewer layers generally mean less print time and heater runtime.",
    "how": "Use fine layers only where the geometry or appearance needs them. Validate overhangs, top surfaces and layer bonding.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "layer height",
      "time"
    ]
  },
  {
    "id": "adaptive-layers",
    "category": "Slicer settings",
    "title": "Use adaptive layer height",
    "summary": "Keep thin layers on curves and visible details, and thicker layers on simple walls.",
    "how": "Preview layer transitions and confirm that the slicer does not create unnecessarily thin bands across the whole model.",
    "impact": "Medium",
    "cost": "Free",
    "tags": [
      "adaptive layers",
      "quality"
    ]
  },
  {
    "id": "walls-infill",
    "category": "Slicer settings",
    "title": "Balance walls and infill",
    "summary": "Very dense infill is often less useful than well-chosen wall thickness.",
    "how": "For functional parts, test load direction and failure mode. For decorative parts, use only enough infill to support top surfaces and maintain shape.",
    "impact": "Medium",
    "cost": "Free",
    "tags": [
      "walls",
      "infill",
      "strength"
    ]
  },
  {
    "id": "efficient-infill",
    "category": "Slicer settings",
    "title": "Choose an efficient infill strategy",
    "summary": "Use low density, lightning, gradual infill or local modifiers where appropriate.",
    "how": "Do not print internal plastic that provides no useful strength or top-surface support. Inspect the slicer preview before printing.",
    "impact": "Medium",
    "cost": "Free",
    "tags": [
      "infill pattern",
      "modifiers"
    ]
  },
  {
    "id": "vase-mode",
    "category": "Model design and orientation",
    "title": "Use vase mode for suitable designs",
    "summary": "Spiral printing can create lightweight containers, shades and decorative forms with one continuous wall.",
    "how": "Design the model specifically for vase mode and verify wall width, base strength and watertightness where required.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "vase mode",
      "lightweight"
    ]
  },
  {
    "id": "multicolour-purge",
    "category": "Slicer settings",
    "title": "Reduce unnecessary colour changes and purge",
    "summary": "Purge towers and flushing can consume large amounts of filament and time.",
    "how": "Group colour changes by layer, reduce unnecessary tool changes, tune purge volumes and consider assembling separately printed parts.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "multicolour",
      "purge tower"
    ]
  },
  {
    "id": "batch-carefully",
    "category": "Workflow",
    "title": "Batch reliable parts carefully",
    "summary": "One heating cycle for several proven parts can be efficient, but an overloaded plate increases the consequence of failure.",
    "how": "Batch only stable, validated parts. Leave enough spacing and use sequential printing only when collision clearances are safe.",
    "impact": "Medium",
    "cost": "Free",
    "tags": [
      "batch printing",
      "risk"
    ]
  },
  {
    "id": "speed-reliably",
    "category": "Slicer settings",
    "title": "Increase speed only when reliability remains high",
    "summary": "A faster successful print can use less total energy, but a failed fast profile uses more.",
    "how": "Tune acceleration, input shaping, cooling and volumetric flow. Compare total kWh, not only peak wattage.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "speed",
      "input shaping",
      "flow"
    ]
  },
  {
    "id": "turn-off-features",
    "category": "Workflow",
    "title": "Turn off features that are not needed",
    "summary": "Decorative lighting, bright displays, cameras and auxiliary equipment add up over long operating periods.",
    "how": "Use display dimming, sleep modes and timed shutdown. Keep safety-critical fans and filtration running for as long as required.",
    "impact": "Small",
    "cost": "Free",
    "tags": [
      "standby",
      "lighting",
      "accessories"
    ]
  },
  {
    "id": "safe-shutdown",
    "category": "Workflow",
    "title": "Shut down safely between jobs",
    "summary": "Avoid many hours of unnecessary standby when no print is planned.",
    "how": "Allow the hot end to cool before cutting power so the heat-break fan can do its job. Use only properly rated switches or smart plugs.",
    "impact": "Small",
    "cost": "Low",
    "tags": [
      "shutdown",
      "standby",
      "safety"
    ]
  },
  {
    "id": "first-layer",
    "category": "Maintenance and reliability",
    "title": "Make the first layer reliable",
    "summary": "A failed print wastes all energy and material used before the failure.",
    "how": "Keep the plate clean, set Z-offset correctly, verify bed mesh and use a suitable surface for the material.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "first layer",
      "failure prevention"
    ]
  },
  {
    "id": "maintenance",
    "category": "Maintenance and reliability",
    "title": "Maintain the filament path and motion system",
    "summary": "A worn nozzle, slipping extruder or snagged spool can destroy a long print.",
    "how": "Inspect extruder gears, nozzle, belts, rails, bearings, fans, spool movement and cable routing. Follow the manufacturer's maintenance instructions.",
    "impact": "High",
    "cost": "Low",
    "tags": [
      "maintenance",
      "reliability"
    ]
  },
  {
    "id": "remote-monitoring",
    "category": "Maintenance and reliability",
    "title": "Stop failed long prints early",
    "summary": "A camera or reliable failure detector can save many hours of wasted heating.",
    "how": "Use privacy-conscious local monitoring where possible. Never rely on automated detection alone for hazardous or unattended equipment.",
    "impact": "High",
    "cost": "Medium",
    "tags": [
      "camera",
      "failure detection"
    ]
  },
  {
    "id": "test-section",
    "category": "Workflow",
    "title": "Test a critical section before the full print",
    "summary": "A small test can expose tolerance, overhang or material problems before a long job.",
    "how": "Cut the model in the slicer and print only the connector, hinge, overhang, snap-fit or detailed face that carries the highest risk.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "prototype",
      "risk reduction"
    ]
  },
  {
    "id": "design-for-fdm",
    "category": "Model design and orientation",
    "title": "Design for additive manufacturing",
    "summary": "Self-supporting geometry can be lighter, faster and stronger than a shape copied from another process.",
    "how": "Use chamfers, ribs, bridges, teardrop holes, split assemblies and local reinforcement instead of unnecessary solid mass and supports.",
    "impact": "High",
    "cost": "Free",
    "tags": [
      "DFAM",
      "ribs",
      "chamfers"
    ]
  },
  {
    "id": "optimize-whole-process",
    "category": "Measurement and planning",
    "title": "Optimize the whole workflow, not only heater wattage",
    "summary": "The largest losses often come from failed prints, excessive drying, bad orientation and printing the same part twice.",
    "how": "Compare energy per successful usable part. Include drying, failed attempts, purge material, post-processing and standby in the calculation.",
    "impact": "Very high",
    "cost": "Free",
    "tags": [
      "system thinking",
      "total energy"
    ]
  }
];
