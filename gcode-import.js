(function (global) {
  "use strict";

  const MAX_FILE_BYTES = 250 * 1024 * 1024;

  const DENSITY = {
    PLA: 1.24, PVB: 1.10, PETG: 1.27, ABS: 1.04, ASA: 1.07, TPU: 1.21,
    "ABS-GF": 1.18, "ABS-FR": 1.18, "PC-ABS": 1.15, PA: 1.14,
    "PA-CF": 1.20, "PET-CF": 1.35
  };

  const FIELD_LABELS = {
    printHours: "Print time",
    filamentUsed: "Filament used",
    material: "Material",
    printerName: "Printer/profile",
    nozzle: "Nozzle diameter",
    layerHeight: "Layer height",
    nozzleTemp: "Nozzle temperature",
    bedTemp: "Bed temperature",
    sizeX: "Model/toolpath X",
    sizeY: "Model/toolpath Y",
    sizeZ: "Model/toolpath Z",
    walls: "Wall/perimeter count",
    infill: "Infill density",
    supports: "Supports",
    raft: "Raft",
    brim: "Brim",
    adaptive: "Adaptive layers"
  };

  const FIELD_UNITS = {
    printHours: "h", filamentUsed: "g", nozzle: "mm", layerHeight: "mm",
    nozzleTemp: "°C", bedTemp: "°C", sizeX: "mm", sizeY: "mm", sizeZ: "mm",
    infill: "%"
  };
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));

  function finiteNumber(value) {
    const n = Number(String(value).replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }

  function sumNumbers(value) {
    const found = String(value).match(/-?\d+(?:[.,]\d+)?/g) || [];
    const nums = found.map(finiteNumber).filter(Number.isFinite);
    return nums.length ? nums.reduce((a, b) => a + b, 0) : null;
  }

  function firstNumber(value) {
    const match = String(value).match(/-?\d+(?:[.,]\d+)?/);
    return match ? finiteNumber(match[0]) : null;
  }

  function parseBoolean(value) {
    const normalized = String(value).trim().toLowerCase();
    if (["1", "true", "yes", "on", "enabled", "normal(auto)", "tree(auto)", "everywhere", "buildplate"].includes(normalized)) return true;
    if (["0", "false", "no", "off", "disabled", "none"].includes(normalized)) return false;
    return null;
  }

  function parseDuration(value) {
    const raw = String(value).trim().toLowerCase();
    if (/^\d+(?:\.\d+)?$/.test(raw)) return Number(raw) / 3600;
    let seconds = 0;
    const d = raw.match(/(\d+(?:\.\d+)?)\s*d/);
    const h = raw.match(/(\d+(?:\.\d+)?)\s*h/);
    const m = raw.match(/(\d+(?:\.\d+)?)\s*m(?:in)?/);
    const s = raw.match(/(\d+(?:\.\d+)?)\s*s/);
    if (d) seconds += Number(d[1]) * 86400;
    if (h) seconds += Number(h[1]) * 3600;
    if (m) seconds += Number(m[1]) * 60;
    if (s) seconds += Number(s[1]);
    if (!seconds) {
      const colon = raw.match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})$/);
      if (colon) seconds = Number(colon[1] || 0) * 3600 + Number(colon[2]) * 60 + Number(colon[3]);
    }
    return seconds ? seconds / 3600 : null;
  }

  function normalizeMaterial(value) {
    const raw = String(value || "").toUpperCase().replace(/["']/g, "").split(/[;,]/)[0].trim();
    if (!raw) return null;
    if (/ABS.*(?:[-_ ]FR|FLAME|FIRE)|FLAME.*ABS|FIRE.*ABS/.test(raw)) return "ABS-FR";
    if (/ABS\s*[-_ ]?(GF|GLASS)/.test(raw)) return "ABS-GF";
    if (/PC\s*[-_ ]?ABS|ABS\s*[-_ ]?PC/.test(raw)) return "PC-ABS";
    if (/PA\d*\s*[-_ ]?CF|NYLON.*CF/.test(raw)) return "PA-CF";
    if (/PET\s*[-_ ]?CF/.test(raw)) return "PET-CF";
    if (/PVB/.test(raw)) return "PVB";
    if (/PETG|PET-G/.test(raw)) return "PETG";
    if (/ASA/.test(raw)) return "ASA";
    if (/TPU|TPE|FLEX/.test(raw)) return "TPU";
    if (/NYLON|\bPA\d*\b/.test(raw)) return "PA";
    if (/PLA/.test(raw)) return "PLA";
    if (/\bABS\b/.test(raw)) return "ABS";
    return null;
  }
  function normalizeMaterialList(value){return [...new Set(String(value??"").split(/[;,|]/).map(normalizeMaterial).filter(Boolean))];}

  function createState() {
    return {
      slicer: "Unknown slicer",
      values: {},
      warnings: [],
      materialsDetected: [],
      raw: {},
      lineCount: 0,
      filamentDiameter: 1.75,
      filamentDensity: null,
      filamentLengthMm: null,
      filamentVolumeCm3: null,
      boundsFromComments: {},
      motion: {
        absoluteXYZ: true,
        absoluteE: true,
        x: 0, y: 0, z: 0, e: 0,
        minX: Infinity, minY: Infinity, minZ: Infinity,
        maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity,
        extrusionMoves: 0,
        firstExtrusionSeen: false
      },
      firstNozzleCommand: null,
      firstBedCommand: null
    };
  }

  function put(state, key, value, confidence, source, note) {
    if (value === null || value === undefined || value === "" || (typeof value === "number" && !Number.isFinite(value))) return;
    const rank = { low: 1, medium: 2, high: 3 };
    const previous = state.values[key];
    if (!previous || rank[confidence] >= rank[previous.confidence]) {
      state.values[key] = { value, confidence, source, note: note || "" };
    }
  }

  function detectSlicer(state, line) {
    const l = line.toLowerCase();
    if (l.includes("bambu studio")) state.slicer = "Bambu Studio";
    else if (l.includes("orcaslicer") || l.includes("orca slicer")) state.slicer = "OrcaSlicer";
    else if (l.includes("prusaslicer")) state.slicer = "PrusaSlicer";
    else if (l.includes("superslicer")) state.slicer = "SuperSlicer";
    else if (l.includes("cura_steamengine") || l.includes("ultimaker cura") || l.includes("generated with cura")) state.slicer = "Ultimaker Cura";
    else if (l.includes("ideamaker")) state.slicer = "ideaMaker";
    else if (l.includes("simplify3d")) state.slicer = "Simplify3D";
  }

  function parseComment(state, comment) {
    const text = comment.trim();
    if (!text) return;
    detectSlicer(state, text);
    const lower = text.toLowerCase();

    let match;
    if ((match = text.match(/^TIME\s*:\s*(\d+(?:\.\d+)?)$/i))) {
      put(state, "printHours", Number(match[1]) / 3600, "high", "Cura TIME metadata");
    } else if (/estimated.*(?:print|printing).*time|model printing time|total estimated time/i.test(text)) {
      const rhs = text.includes("=") ? text.split("=").slice(1).join("=") : text.split(":").slice(1).join(":");
      const hours = parseDuration(rhs);
      if (hours) put(state, "printHours", hours, "high", "Slicer time metadata");
    }

    if ((match = text.match(/(?:total\s+)?filament(?:\s+used|\s+weight)?\s*\[g\]\s*[:=]\s*(.+)$/i)) ||
        (match = text.match(/total filament weight\s*\[g\]\s*[:=]\s*(.+)$/i)) ||
        (match = text.match(/filament weight\s*[:=]\s*(.+?)\s*g\b/i))) {
      const grams = sumNumbers(match[1]);
      if (grams !== null) put(state, "filamentUsed", grams, "high", "Slicer filament weight");
    }

    if ((match = text.match(/filament(?:\s+used|\s+length)?\s*\[mm\]\s*[:=]\s*(.+)$/i)) ||
        (match = text.match(/total filament length\s*\[mm\]\s*[:=]\s*(.+)$/i))) {
      const mm = sumNumbers(match[1]);
      if (mm !== null) state.filamentLengthMm = mm;
    } else if ((match = text.match(/filament used\s*:\s*([\d.,]+)\s*m\b/i))) {
      state.filamentLengthMm = Number(match[1].replace(",", ".")) * 1000;
    } else if ((match = text.match(/filament(?:\s+used)?\s*\[cm3\]\s*[:=]\s*(.+)$/i))) {
      state.filamentVolumeCm3 = sumNumbers(match[1]);
    }

    if ((match = text.match(/filament_diameter\s*=\s*(.+)$/i)) || (match = text.match(/filament diameter\s*[:=]\s*(.+)$/i))) {
      const d = firstNumber(match[1]);
      if (d) state.filamentDiameter = d;
    }
    if ((match = text.match(/filament_density\s*=\s*(.+)$/i)) || (match = text.match(/filament density\s*[:=]\s*(.+)$/i))) {
      const density = firstNumber(match[1]);
      if (density) state.filamentDensity = density;
    }

    if ((match = text.match(/(?:filament_type|material_type|filament type|material)\s*[:=]\s*(.+)$/i))) {
      const detected=normalizeMaterialList(match[1]);state.materialsDetected=[...new Set([...state.materialsDetected,...detected])];
      const material = detected[0]||normalizeMaterial(match[1]);
      if (material) put(state, "material", material, "high", "Slicer material metadata", match[1].trim());
    }

    if ((match = text.match(/(?:printer_model|printer model|machine_name|machine name)\s*[:=]\s*(.+)$/i))) {
      const name = match[1].replace(/["']/g, "").trim();
      if (name) put(state, "printerName", name, "high", "Slicer printer model");
    } else if ((match = text.match(/(?:printer_settings_id|printer profile)\s*[:=]\s*(.+)$/i))) {
      const name = match[1].replace(/["']/g, "").trim();
      if (name) put(state, "printerName", name, "medium", "Slicer printer profile");
    }

    if ((match = text.match(/(?:nozzle_diameter|nozzle diameter)\s*[:=]\s*(.+)$/i))) {
      const n = firstNumber(match[1]);
      if (n) put(state, "nozzle", n, "high", "Slicer nozzle metadata");
    }
    if ((match = text.match(/(?:^|\b)layer_height\s*[:=]\s*(.+)$/i)) || (match = text.match(/^Layer height\s*:\s*(.+)$/i))) {
      const n = firstNumber(match[1]);
      if (n && n < 2) put(state, "layerHeight", n, "high", "Slicer layer-height metadata");
    }

    if ((match = text.match(/^(?:nozzle_temperature|temperature|first_layer_temperature)\s*[:=]\s*(.+)$/i))) {
      const n = firstNumber(match[1]);
      if (n && n >= 100 && n <= 450) put(state, "nozzleTemp", n, "medium", "Slicer temperature setting");
    }
    if ((match = text.match(/^(?:bed_temperature|bed temperature|first_layer_bed_temperature)\s*[:=]\s*(.+)$/i))) {
      const n = firstNumber(match[1]);
      if (n !== null && n >= 0 && n <= 200) put(state, "bedTemp", n, "medium", "Slicer bed-temperature setting");
    }

    if ((match = text.match(/(?:fill_density|sparse_infill_density|infill density)\s*[:=]\s*([\d.,]+)\s*%?/i))) {
      const n = finiteNumber(match[1]);
      if (n !== null) put(state, "infill", n, "high", "Slicer infill setting");
    }
    if ((match = text.match(/(?:perimeters|wall_line_count|wall loops|wall loops count)\s*[:=]\s*(\d+)/i))) {
      put(state, "walls", Number(match[1]), "high", "Slicer wall/perimeter setting");
    }

    if ((match = text.match(/(?:support_material|support_enable|enable_support|support type)\s*[:=]\s*(.+)$/i))) {
      const b = parseBoolean(match[1]);
      if (b !== null) put(state, "supports", b, "medium", "Slicer support setting");
      else if (!/none|off|disabled/i.test(match[1])) put(state, "supports", true, "medium", "Slicer support setting");
    }
    if ((match = text.match(/raft_layers\s*[:=]\s*(\d+)/i))) {
      put(state, "raft", Number(match[1]) > 0, "high", "Slicer raft setting");
    }
    if ((match = text.match(/brim_width\s*[:=]\s*([\d.,]+)/i))) {
      put(state, "brim", Number(match[1].replace(",", ".")) > 0, "high", "Slicer brim setting");
    } else if ((match = text.match(/(?:brim_type|skirt_type)\s*[:=]\s*(.+)$/i))) {
      put(state, "brim", !/none|no_brim|skirt/i.test(match[1]), "medium", "Slicer brim setting");
    }
    if ((match = text.match(/(?:adaptive_layer_height|variable_layer_height)\s*[:=]\s*(.+)$/i))) {
      const b = parseBoolean(match[1]);
      if (b !== null) put(state, "adaptive", b, "medium", "Slicer adaptive-layer setting");
    }

    const boundsPatterns = [
      ["minX", /^(?:MINX|min_x)\s*[:=]\s*(-?[\d.,]+)/i], ["maxX", /^(?:MAXX|max_x)\s*[:=]\s*(-?[\d.,]+)/i],
      ["minY", /^(?:MINY|min_y)\s*[:=]\s*(-?[\d.,]+)/i], ["maxY", /^(?:MAXY|max_y)\s*[:=]\s*(-?[\d.,]+)/i],
      ["minZ", /^(?:MINZ|min_z)\s*[:=]\s*(-?[\d.,]+)/i], ["maxZ", /^(?:MAXZ|max_z)\s*[:=]\s*(-?[\d.,]+)/i]
    ];
    for (const [key, regex] of boundsPatterns) {
      const b = text.match(regex);
      if (b) state.boundsFromComments[key] = Number(b[1].replace(",", "."));
    }

    if (lower.startsWith("generated by") || lower.startsWith("generated with")) detectSlicer(state, text);
  }

  function parseCommand(state, command) {
    const clean = command.trim();
    if (!clean) return;
    const codeMatch = clean.match(/^([GMT]\d+)/i);
    if (!codeMatch) return;
    const code = codeMatch[1].toUpperCase();
    const args = {};
    for (const token of clean.match(/[A-Z]-?\d+(?:\.\d+)?/gi) || []) {
      args[token[0].toUpperCase()] = Number(token.slice(1));
    }
    const m = state.motion;
    if (code === "G90") m.absoluteXYZ = true;
    else if (code === "G91") m.absoluteXYZ = false;
    else if (code === "M82") m.absoluteE = true;
    else if (code === "M83") m.absoluteE = false;
    else if (code === "G92") {
      if (Number.isFinite(args.X)) m.x = args.X;
      if (Number.isFinite(args.Y)) m.y = args.Y;
      if (Number.isFinite(args.Z)) m.z = args.Z;
      if (Number.isFinite(args.E)) m.e = args.E;
    } else if (["M104", "M109"].includes(code) && Number.isFinite(args.S) && args.S > 0 && !state.firstNozzleCommand) {
      state.firstNozzleCommand = args.S;
    } else if (["M140", "M190"].includes(code) && Number.isFinite(args.S) && args.S >= 0 && !state.firstBedCommand) {
      state.firstBedCommand = args.S;
    } else if (code === "G0" || code === "G1") {
      const old = { x: m.x, y: m.y, z: m.z, e: m.e };
      const next = {
        x: Number.isFinite(args.X) ? (m.absoluteXYZ ? args.X : m.x + args.X) : m.x,
        y: Number.isFinite(args.Y) ? (m.absoluteXYZ ? args.Y : m.y + args.Y) : m.y,
        z: Number.isFinite(args.Z) ? (m.absoluteXYZ ? args.Z : m.z + args.Z) : m.z,
        e: Number.isFinite(args.E) ? (m.absoluteE ? args.E : m.e + args.E) : m.e
      };
      const extrusionDelta = Number.isFinite(args.E) ? (m.absoluteE ? next.e - old.e : args.E) : 0;
      if (extrusionDelta > 0.00001 && [next.x, next.y, next.z].every(Number.isFinite)) {
        m.extrusionMoves += 1;
        for (const point of [old, next]) {
          m.minX = Math.min(m.minX, point.x); m.maxX = Math.max(m.maxX, point.x);
          m.minY = Math.min(m.minY, point.y); m.maxY = Math.max(m.maxY, point.y);
          m.minZ = Math.min(m.minZ, point.z); m.maxZ = Math.max(m.maxZ, point.z);
        }
      }
      Object.assign(m, next);
    }
  }

  function parseLine(state, line) {
    state.lineCount += 1;
    detectSlicer(state, line);
    const semicolon = line.indexOf(";");
    if (semicolon >= 0) parseComment(state, line.slice(semicolon + 1));
    parseCommand(state, semicolon >= 0 ? line.slice(0, semicolon) : line);
  }

  function finalize(state, fileInfo) {
    const material = state.values.material ? state.values.material.value : null;
    const density = state.filamentDensity || DENSITY[material] || 1.24;
    if (!state.values.filamentUsed) {
      let grams = null;
      let source = "Estimated from filament length";
      if (state.filamentVolumeCm3 !== null) {
        grams = state.filamentVolumeCm3 * density;
        source = "Estimated from filament volume and density";
      } else if (state.filamentLengthMm !== null) {
        const area = Math.PI * Math.pow(state.filamentDiameter / 2, 2);
        grams = area * state.filamentLengthMm / 1000 * density;
      }
      if (grams !== null) put(state, "filamentUsed", grams, "medium", source, `Density ${density} g/cm³, diameter ${state.filamentDiameter} mm`);
    }

    if (!state.values.nozzleTemp && state.firstNozzleCommand !== null) put(state, "nozzleTemp", state.firstNozzleCommand, "medium", "First G-code nozzle target");
    if (!state.values.bedTemp && state.firstBedCommand !== null) put(state, "bedTemp", state.firstBedCommand, "medium", "First G-code bed target");

    const b = state.boundsFromComments;
    if ([b.minX, b.maxX, b.minY, b.maxY].every(Number.isFinite)) {
      put(state, "sizeX", Math.abs(b.maxX - b.minX), "high", "Slicer bounds metadata");
      put(state, "sizeY", Math.abs(b.maxY - b.minY), "high", "Slicer bounds metadata");
      if ([b.minZ, b.maxZ].every(Number.isFinite)) put(state, "sizeZ", Math.abs(b.maxZ - b.minZ), "high", "Slicer bounds metadata");
      else if (Number.isFinite(b.maxZ)) put(state, "sizeZ", Math.abs(b.maxZ), "medium", "Slicer maximum Z metadata");
    } else {
      const m = state.motion;
      if (m.extrusionMoves > 3 && [m.minX, m.maxX, m.minY, m.maxY, m.minZ, m.maxZ].every(Number.isFinite)) {
        const dx = Math.abs(m.maxX - m.minX), dy = Math.abs(m.maxY - m.minY), dz = Math.abs(m.maxZ - m.minZ);
        if (dx > 0.1) put(state, "sizeX", dx, "low", "Calculated extrusion-toolpath bounds", "May include purge line, brim, skirt or supports");
        if (dy > 0.1) put(state, "sizeY", dy, "low", "Calculated extrusion-toolpath bounds", "May include purge line, brim, skirt or supports");
        if (dz > 0.1) put(state, "sizeZ", dz, "low", "Calculated extrusion-toolpath bounds", "May include first-layer offset");
        state.warnings.push("Dimensions were inferred from extrusion moves and may include purge lines, skirts, brims or supports.");
      }
    }

    if (!state.values.printHours) state.warnings.push("No reliable total print time was found. Enter the slicer's estimate manually.");
    if (!state.values.filamentUsed) state.warnings.push("No filament weight or usable length metadata was found.");
    if(state.materialsDetected.length>1){delete state.values.material;state.warnings.push(`Multiple materials were detected (${state.materialsDetected.join(", ")}). Review the generated material paths and allocate filament before analysis.`);}
    else if (!state.values.material) state.warnings.push("Material type was not recognized. Select it manually.");
    if (state.slicer === "Unknown slicer") state.warnings.push("The slicer was not identified, so fewer metadata fields may be available.");

    return {
      fileName: fileInfo && fileInfo.name ? fileInfo.name : "G-code text",
      fileSize: fileInfo && Number.isFinite(fileInfo.size) ? fileInfo.size : null,
      slicer: state.slicer,
      lineCount: state.lineCount,
      values: state.values,
      warnings: [...new Set(state.warnings)],
      materialsDetected:state.materialsDetected
    };
  }

  function parseText(text, fileInfo) {
    const state = createState();
    for (const line of String(text).split(/\r?\n/)) parseLine(state, line);
    return finalize(state, fileInfo || { name: "G-code text", size: String(text).length });
  }

  async function parseFile(file, onProgress, options = {}) {
    if (file.size > MAX_FILE_BYTES) throw new Error("The G-code file exceeds the 250 MB safety limit.");
    const state = createState();
    const decoder = new TextDecoder();
    const chunkSize = 1024 * 1024;
    let offset = 0;
    let carry = "";
    while (offset < file.size) {
      if (options.signal && options.signal.aborted) { const error = new Error("G-code import cancelled."); error.name = "AbortError"; throw error; }
      const end = Math.min(file.size, offset + chunkSize);
      const buffer = await file.slice(offset, end).arrayBuffer();
      carry += decoder.decode(buffer, { stream: end < file.size });
      const lines = carry.split(/\r?\n/);
      carry = lines.pop() || "";
      for (const line of lines) parseLine(state, line);
      offset = end;
      if (onProgress) onProgress(offset / file.size);
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    if (carry) parseLine(state, carry);
    return finalize(state, file);
  }

  function formatValue(key, item) {
    if (!item) return "";
    const value = item.value;
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (key === "printHours") {
      const totalMinutes = Math.round(value * 60);
      return `${Math.floor(totalMinutes / 60)} h ${totalMinutes % 60} min`;
    }
    if (["sizeX", "sizeY", "sizeZ", "filamentUsed"].includes(key)) return `${Number(value).toFixed(1)} ${FIELD_UNITS[key]}`;
    if (["nozzle", "layerHeight"].includes(key)) return `${Number(value).toFixed(2)} mm`;
    return `${value}${FIELD_UNITS[key] ? ` ${FIELD_UNITS[key]}` : ""}`;
  }

  function confidenceClass(value) {
    return value === "high" ? "safe" : value === "medium" ? "idea" : "low";
  }

  function initUi() {
    const tr=(source,vars={})=>window.PrintWattI18n?window.PrintWattI18n.t(source,vars):source;
    const input = document.getElementById("gcodeFile");
    const zone = document.getElementById("gcodeDropZone");
    const status = document.getElementById("gcodeStatus");
    const resultHost = document.getElementById("gcodeDetected");
    const fieldsHost = document.getElementById("gcodeFields");
    const warningsHost = document.getElementById("gcodeWarnings");
    const summaryHost = document.getElementById("gcodeSummary");
    const progress = document.getElementById("gcodeProgress");
    const applyButton = document.getElementById("applyGcode");
    const applyAnalyzeButton = document.getElementById("applyAnalyzeGcode");
    const clearButton = document.getElementById("clearGcode");
    const cancelButton = document.getElementById("cancelGcode");
    if (!input || !zone) return;

    let currentResult = null;
    let activeController = null;

    function setStatus(message, kind) {
      status.textContent = tr(message);
      status.className = `gcode-status ${kind || ""}`;
    }

    function reset() {
      if (activeController) activeController.abort();
      activeController = null;
      if (cancelButton) cancelButton.classList.add("hidden");
      currentResult = null;
      input.value = "";
      resultHost.classList.add("hidden");
      fieldsHost.innerHTML = "";
      warningsHost.innerHTML = "";
      progress.value = 0;
      setStatus("No file selected.");
    }

    function render(result) {
      currentResult = result;
      const sizeText = result.fileSize === null ? "" : ` · ${(result.fileSize / 1024 / 1024).toFixed(1)} MB`;
      summaryHost.innerHTML = `<strong>${escapeHtml(result.fileName)}</strong><span>${escapeHtml(result.slicer)}${sizeText} · ${result.lineCount.toLocaleString()} ${escapeHtml(tr("lines"))}</span>`;
      const order = ["printerName", "material", "printHours", "filamentUsed", "sizeX", "sizeY", "sizeZ", "nozzle", "layerHeight", "walls", "infill", "nozzleTemp", "bedTemp", "supports", "raft", "brim", "adaptive"];
      fieldsHost.innerHTML = order.filter(key => result.values[key]).map(key => {
        const item = result.values[key];
        return `<label class="gcode-field">
          <input type="checkbox" data-field="${key}" ${item.confidence === "low" ? "" : "checked"}>
          <span><strong>${escapeHtml(tr(FIELD_LABELS[key]))}</strong><b>${escapeHtml(formatValue(key, item))}</b><small>${escapeHtml(tr(item.source))}${item.note ? ` · ${escapeHtml(tr(item.note))}` : ""}</small></span>
          <em class="pill ${confidenceClass(item.confidence)}">${escapeHtml(tr(item.confidence))}</em>
        </label>`;
      }).join("");
      warningsHost.innerHTML = result.warnings.length ? `<h4>${escapeHtml(tr("Check manually"))}</h4><ul>${result.warnings.map(w => `<li>${escapeHtml(tr(w))}</li>`).join("")}</ul>` : "";
      resultHost.classList.remove("hidden");
      setStatus(tr("Detected {count} usable fields. Review them before applying.",{count:Object.keys(result.values).length}), "ok");
    }

    async function handleFile(file) {
      if (!file) return;
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".bgcode")) {
        if(!global.PrintWattBgcode){setStatus("Binary G-code metadata parser is unavailable.","bad");return;}
        resultHost.classList.add("hidden");setStatus("Reading the binary G-code metadata locally…","working");progress.value=0;if(activeController)activeController.abort();const controller=new AbortController();activeController=controller;if(cancelButton)cancelButton.classList.remove("hidden");
        try{render(await global.PrintWattBgcode.parseFile(file,ratio=>{progress.value=Math.round(ratio*100);setStatus(`Reading locally… ${Math.round(ratio*100)}%`,"working");},{signal:controller.signal}));}
        catch(error){if(error&&error.name==="AbortError")setStatus("G-code import cancelled.","working");else{console.error(error);setStatus(error.message||"The binary G-code file could not be parsed.","bad");}}
        finally{if(activeController===controller){activeController=null;if(cancelButton)cancelButton.classList.add("hidden");}}
        return;
      }
      if (!/\.(gcode|gco|gc|txt)$/i.test(file.name)) {
        setStatus("Choose a text G-code file (.gcode, .gco or .gc).", "bad");
        return;
      }
      resultHost.classList.add("hidden");
      setStatus("Reading the file locally…", "working");
      progress.value = 0;
      if (activeController) activeController.abort();
      const controller = new AbortController();
      activeController = controller;
      if (cancelButton) cancelButton.classList.remove("hidden");
      try {
        const result = await parseFile(file, ratio => {
          progress.value = Math.round(ratio * 100);
          setStatus(`Reading locally… ${Math.round(ratio * 100)}%`, "working");
        }, { signal: controller.signal });
        render(result);
      } catch (error) {
        if (error && error.name === "AbortError") setStatus("G-code import cancelled.", "working");
        else {
          console.error(error);
          setStatus(error && /safety limit/.test(error.message) ? error.message : "The file could not be parsed. It may be binary, damaged or too unusual for this parser.", "bad");
        }
      } finally {
        if (activeController === controller) {
          activeController = null;
          if (cancelButton) cancelButton.classList.add("hidden");
        }
      }
    }

    function choosePrinterByName(name) {
      if (!name) return false;
      const normalized = String(name).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const options = [...document.getElementById("selectedPrinter").options];
      const scored = options.map(option => {
        const text = option.textContent.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        let score = 0;
        if (text === normalized) score = 100;
        else if (normalized.includes(text) || text.includes(normalized)) score = 70;
        else {
          const words = text.split(" ").filter(w => w.length > 2);
          score = words.filter(w => normalized.includes(w)).length * 10;
        }
        return { option, score };
      }).sort((a, b) => b.score - a.score);
      if (scored[0] && scored[0].score >= 20) {
        document.getElementById("selectedPrinter").value = scored[0].option.value;
        document.getElementById("selectedPrinter").dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }
      return false;
    }

    function applySelected(runAudit) {
      if (!currentResult) return;
      const selected = [...fieldsHost.querySelectorAll("input[data-field]:checked")].map(input => input.dataset.field);
      const values = currentResult.values;
      const applied = [];
      const skipped = [];
      const setValue = (id, value) => {
        const el = document.getElementById(id);
        if (!el) return false;
        if (el.type === "checkbox") el.checked = Boolean(value);
        else {const previous=el.value;el.value=String(value);if(!el.checkValidity()){el.value=previous;return false;}}
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      };

      if (selected.includes("material") && values.material) {
        const materialSelect = document.getElementById("material");
        if ([...materialSelect.options].some(o => o.value === values.material.value)) {
          setValue("material", values.material.value); applied.push("material");
        } else skipped.push("unrecognized material");
      }
      if(currentResult.materialsDetected&&currentResult.materialsDetected.length>1&&window.PrintWattApp&&window.PrintWattApp.setImportedMaterialPaths){window.PrintWattApp.setImportedMaterialPaths(currentResult.materialsDetected);applied.push("material paths");}
      if (selected.includes("printerName") && values.printerName) {
        if (choosePrinterByName(values.printerName.value)) applied.push("printer");
        else skipped.push("printer profile was not found in your library");
      }

      const directMap = {
        printHours: "printHours", filamentUsed: "filamentUsed", layerHeight: "layerHeight",
        nozzleTemp: "nozzleTemp", bedTemp: "bedTemp", sizeX: "sizeX", sizeY: "sizeY", sizeZ: "sizeZ",
        walls: "walls", infill: "infill", supports: "supports", raft: "raft", brim: "brim", adaptive: "adaptive"
      };
      for (const [field, id] of Object.entries(directMap)) {
        if (selected.includes(field) && values[field]){if(setValue(id, values[field].value))applied.push(field);else skipped.push(`${field}: value outside the allowed range`);}
      }

      if (selected.includes("nozzle") && values.nozzle) {
        const nozzle = document.getElementById("nozzle");
        const option = [...nozzle.options].find(o => Math.abs(Number(o.value) - Number(values.nozzle.value)) < 0.001 && !o.disabled);
        if (option) {
          nozzle.value = option.value;
          nozzle.dispatchEvent(new Event("change", { bubbles: true }));
          applied.push("nozzle");
        } else skipped.push(`${values.nozzle.value} mm nozzle is not enabled in the selected printer profile`);
      }

      setStatus(skipped.length?tr("Applied {count} fields. Some values need manual review: {details}",{count:applied.length,details:skipped.join("; ")}):tr("Applied {count} fields.",{count:applied.length}), skipped.length ? "working" : "ok");
      document.getElementById("auditForm").scrollIntoView({ behavior: "smooth", block: "start" });
      if (runAudit) setTimeout(() => document.getElementById("auditForm").requestSubmit(), 350);
    }

    input.addEventListener("change", () => handleFile(input.files[0]));
    zone.addEventListener("dragover", event => { event.preventDefault(); zone.classList.add("dragging"); });
    zone.addEventListener("dragleave", () => zone.classList.remove("dragging"));
    zone.addEventListener("drop", event => {
      event.preventDefault(); zone.classList.remove("dragging");
      const file = event.dataTransfer.files[0];
      if (file) handleFile(file);
    });
    applyButton.addEventListener("click", () => applySelected(false));
    applyAnalyzeButton.addEventListener("click", () => applySelected(true));
    clearButton.addEventListener("click", reset);
    if (cancelButton) cancelButton.addEventListener("click", () => { if (activeController) activeController.abort(); });
    reset();
  }

  const api = { parseText, parseFile, normalizeMaterial, normalizeMaterialList, parseDuration, escapeHtml, FIELD_LABELS, limits: { MAX_FILE_BYTES } };
  global.PrintWattGcode = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initUi);
    else initUi();
  }
})(typeof window !== "undefined" ? window : globalThis);
