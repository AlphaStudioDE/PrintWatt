(function (global) {
  "use strict";

  const FIELD_LABELS = {
    printHours: "Print time", filamentUsed: "Filament used", material: "Material",
    printerName: "Printer/profile", nozzle: "Nozzle diameter", layerHeight: "Layer height",
    nozzleTemp: "Nozzle temperature", bedTemp: "Bed temperature", sizeX: "Model X",
    sizeY: "Model Y", sizeZ: "Model Z", walls: "Wall/perimeter count",
    infill: "Infill density", supports: "Supports", raft: "Raft", brim: "Brim",
    adaptive: "Adaptive layers"
  };
  const FIELD_UNITS = {
    printHours: "h", filamentUsed: "g", nozzle: "mm", layerHeight: "mm",
    nozzleTemp: "°C", bedTemp: "°C", sizeX: "mm", sizeY: "mm", sizeZ: "mm", infill: "%"
  };
  const RANK = { low: 1, medium: 2, high: 3 };
  const UNIT_MM = { micron: .001, millimeter: 1, centimeter: 10, inch: 25.4, foot: 304.8, meter: 1000 };
  const textDecoder = new TextDecoder("utf-8");
  const MAX_FILE_BYTES=100*1024*1024,MAX_ENTRY_COUNT=2048,MAX_ENTRY_BYTES=100*1024*1024,MAX_TOTAL_BYTES=200*1024*1024,MAX_COMPRESSION_RATIO=200;
  const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));

  function finiteNumber(value) {
    if (Array.isArray(value)) value = value[0];
    const match = String(value ?? "").replace(",", ".").match(/-?\d+(?:\.\d+)?/);
    if (!match) return null;
    const n = Number(match[0]);
    return Number.isFinite(n) ? n : null;
  }

  function parseBoolean(value) {
    if (typeof value === "boolean") return value;
    const raw = String(value ?? "").trim().toLowerCase();
    if (["1", "true", "yes", "on", "enabled", "everywhere", "buildplate", "build_plate", "normal", "tree"].includes(raw)) return true;
    if (["0", "false", "no", "off", "disabled", "none", "no_brim", "auto_brim"].includes(raw)) return false;
    return null;
  }

  function parseDuration(value) {
    if (global.PrintWattGcode && global.PrintWattGcode.parseDuration) return global.PrintWattGcode.parseDuration(value);
    const raw = String(value ?? "").trim().toLowerCase();
    if (/^\d+(?:\.\d+)?$/.test(raw)) {
      const n = Number(raw);
      return n > 100 ? n / 3600 : n;
    }
    let seconds = 0;
    const d = raw.match(/(\d+(?:\.\d+)?)\s*d/);
    const h = raw.match(/(\d+(?:\.\d+)?)\s*h/);
    const m = raw.match(/(\d+(?:\.\d+)?)\s*m(?:in)?/);
    const s = raw.match(/(\d+(?:\.\d+)?)\s*s/);
    if (d) seconds += Number(d[1]) * 86400;
    if (h) seconds += Number(h[1]) * 3600;
    if (m) seconds += Number(m[1]) * 60;
    if (s) seconds += Number(s[1]);
    return seconds ? seconds / 3600 : null;
  }

  function normalizeMaterial(value) {
    if (global.PrintWattGcode && global.PrintWattGcode.normalizeMaterial) return global.PrintWattGcode.normalizeMaterial(value);
    const raw = String(value || "").toUpperCase().replace(/["']/g, "").split(/[;,]/)[0].trim();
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
  function normalizeMaterialList(value){
    const raw=Array.isArray(value)?value:String(value??"").split(/[;,|]/);
    return [...new Set(raw.map(normalizeMaterial).filter(Boolean))];
  }

  function decodeEntities(value) {
    return String(value ?? "")
      .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  }

  function attrs(text) {
    const out = {};
    const re = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let m;
    while ((m = re.exec(text || ""))) out[m[1]] = decodeEntities(m[2] ?? m[3]);
    return out;
  }

  function createState(fileInfo) {
    return {
      fileName: fileInfo.name || "3MF project", fileSize: fileInfo.size ?? null,
      slicer: "Generic 3MF", values: {}, warnings: [], settingsFiles: [], modelFiles: [],
      archiveEntries: 0, rawSettings: {}, application: "", geometrySource: "", materialsDetected: []
    };
  }

  function put(state, key, value, confidence, source, note) {
    if (value === null || value === undefined || value === "" || (typeof value === "number" && !Number.isFinite(value))) return;
    const previous = state.values[key];
    if (!previous || RANK[confidence] > RANK[previous.confidence] ||
        (RANK[confidence] === RANK[previous.confidence] && String(source).includes("Embedded G-code"))) {
      state.values[key] = { value, confidence, source, note: note || "" };
    }
  }

  function normalizeKey(key) {
    return String(key || "").toLowerCase().replace(/\[[^\]]*\]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  }

  function detectSlicer(state, text, path) {
    const hay = `${path || ""} ${text || ""}`.toLowerCase();
    if (/orcaslicer|orca slicer/.test(hay)) state.slicer = "OrcaSlicer";
    else if (/bambustudio|bambu studio/.test(hay)) state.slicer = "Bambu Studio";
    else if (/prusaslicer|slic3r_pe|slic3r pe/.test(hay)) state.slicer = "PrusaSlicer";
    else if (/superslicer/.test(hay)) state.slicer = "SuperSlicer";
    else if (/ultimaker cura|cura\/|cura_steamengine/.test(hay)) state.slicer = "Ultimaker Cura";
  }

  function settingValue(value) {
    if (Array.isArray(value)) return value.length ? value[0] : null;
    if (value && typeof value === "object") return null;
    return value;
  }

  function mapSetting(state, key, inputValue, source) {
    const k = normalizeKey(key);
    let value = settingValue(inputValue);
    if (value === null || value === undefined || value === "") return;
    state.rawSettings[k] = value;

    if (/(?:^|_)(filament_type|material_type|material|filament_settings_id|material_name)$/.test(k)) {
      const detected=normalizeMaterialList(inputValue);state.materialsDetected=[...new Set([...state.materialsDetected,...detected])];
      const material = detected[0]||normalizeMaterial(value);
      if (material) put(state, "material", material, "high", source);
    }
    if (/(?:^|_)(printer_model|printer_settings_id|machine_name|printer_name|printer_model_name)$/.test(k)) {
      const name = String(value).split(";")[0].trim();
      if (name) put(state, "printerName", name, "high", source);
    }
    if (/(?:^|_)(nozzle_diameter|machine_nozzle_size)$/.test(k)) {
      const n = finiteNumber(value); if (n && n < 2) put(state, "nozzle", n, "high", source);
    }
    if (/(?:^|_)layer_height$/.test(k)) {
      const n = finiteNumber(value); if (n && n < 2) put(state, "layerHeight", n, "high", source);
    }
    if (/(?:^|_)(perimeters|wall_loops|wall_line_count)$/.test(k)) {
      const n = finiteNumber(value); if (n !== null) put(state, "walls", Math.round(n), "high", source);
    }
    if (/(?:^|_)(fill_density|sparse_infill_density|infill_sparse_density|infill_density)$/.test(k)) {
      let n = finiteNumber(value); if (n !== null) { if (n > 0 && n <= 1 && !String(value).includes("%")) n *= 100; put(state, "infill", Math.round(n * 10) / 10, "high", source); }
    }
    if (/(?:^|_)(temperature|nozzle_temperature|material_print_temperature|print_temperature)$/.test(k)) {
      const n = finiteNumber(value); if (n && n < 500) put(state, "nozzleTemp", n, "high", source);
    }
    if (/(?:^|_)(bed_temperature|hot_plate_temp|textured_plate_temp|material_bed_temperature|print_bed_temperature)$/.test(k)) {
      const n = finiteNumber(value); if (n !== null && n < 250) put(state, "bedTemp", n, "high", source);
    }
    if (/(?:^|_)(support_material|enable_support|support_enable|generate_support_material|support_enabled)$/.test(k)) {
      const b = parseBoolean(value); if (b !== null) put(state, "supports", b, "high", source);
    }
    if (/(?:^|_)raft_layers$/.test(k)) {
      const n = finiteNumber(value); if (n !== null) put(state, "raft", n > 0, "high", source);
    }
    if (/(?:^|_)adhesion_type$/.test(k)) {
      const raw = String(value).toLowerCase();
      put(state, "raft", raw.includes("raft"), "high", source);
      put(state, "brim", raw.includes("brim"), "high", source);
    }
    if (/(?:^|_)(brim_width|brim_width_interior)$/.test(k)) {
      const n = finiteNumber(value); if (n !== null) put(state, "brim", n > 0, "high", source);
    }
    if (/(?:^|_)brim_type$/.test(k)) {
      const raw = String(value).toLowerCase(); put(state, "brim", !/no_brim|none|auto_brim/.test(raw), "high", source);
    }
    if (/(?:^|_)(variable_layer_height|adaptive_layer_height|adaptive_layers)$/.test(k)) {
      const b = parseBoolean(value); if (b !== null) put(state, "adaptive", b, "medium", source);
    }
    if (/(?:^|_)(estimated_printing_time|estimated_print_time|print_time|total_time|prediction|model_printing_time)$/.test(k)) {
      const h = parseDuration(value); if (h) put(state, "printHours", h, "high", source);
    }
    if (/(?:^|_)(filament_used_g|filament_weight|total_filament_weight|total_weight|weight)$/.test(k)) {
      const n = finiteNumber(value); if (n !== null && n < 100000) put(state, "filamentUsed", n, "high", source);
    }
  }

  function flattenJson(value, prefix, callback, depth) {
    if (depth > 8) return;
    if (Array.isArray(value)) {
      if (value.length && value.every(v => typeof v !== "object")) callback(prefix, value);
      else value.slice(0, 100).forEach((v, i) => flattenJson(v, `${prefix}_${i}`, callback, depth + 1));
      return;
    }
    if (value && typeof value === "object") {
      Object.entries(value).forEach(([k, v]) => flattenJson(v, prefix ? `${prefix}_${k}` : k, callback, depth + 1));
      return;
    }
    callback(prefix, value);
  }

  function parseSettingsText(state, text, path) {
    detectSlicer(state, text.slice(0, 10000), path);
    const source = path;
    let parsedJson = false;
    const trimmed = text.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        const json = JSON.parse(trimmed);
        flattenJson(json, "", (k, v) => mapSetting(state, k, v, source), 0);
        parsedJson = true;
      } catch (_) { /* fall through to tolerant parsers */ }
    }

    const metadataRe = /<(?:\w+:)?metadata\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?metadata>/gi;
    let match;
    while ((match = metadataRe.exec(text))) {
      const a = attrs(match[1]);
      const key = a.name || a.key || a.id;
      const value = decodeEntities(match[2].replace(/<[^>]+>/g, "").trim());
      if (key) {
        mapSetting(state, key, value, source);
        if (/application/i.test(key)) { state.application = value; detectSlicer(state, value, path); }
      }
    }

    const selfMetadataRe = /<(?:\w+:)?metadata\b([^>]*?)\/>/gi;
    while ((match = selfMetadataRe.exec(text))) {
      const a = attrs(match[1]);
      const key = a.name || a.key || a.id;
      const value = a.value ?? a.val ?? a.content;
      if (key && value !== undefined) {
        mapSetting(state, key, value, source);
        if (/application/i.test(key)) { state.application = value; detectSlicer(state, value, path); }
      }
    }

    const settingRe = /<(?:\w+:)?(?:setting|property|option)\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?(?:setting|property|option)>/gi;
    while ((match = settingRe.exec(text))) {
      const a = attrs(match[1]);
      const key = a.key || a.name || a.id;
      const value = a.value ?? decodeEntities(match[2].replace(/<[^>]+>/g, "").trim());
      if (key) mapSetting(state, key, value, source);
    }
    const selfSettingRe = /<(?:\w+:)?(?:setting|property|option)\b([^>]*?)\/>/gi;
    while ((match = selfSettingRe.exec(text))) {
      const a = attrs(match[1]);
      const key = a.key || a.name || a.id;
      if (key && a.value !== undefined) mapSetting(state, key, a.value, source);
    }

    if (!parsedJson || /\n\s*[\w.-]+\s*=/.test(text)) {
      for (const line of text.split(/\r?\n/)) {
        const clean = line.trim();
        if (!clean || clean.startsWith("#") || clean.startsWith(";") || clean.startsWith("[") || clean.startsWith("<")) continue;
        const m = clean.match(/^([^=:]+?)\s*[:=]\s*(.*?)\s*$/);
        if (m) mapSetting(state, m[1], m[2], source);
      }
    }
  }

  function findEocd(view) {
    const min = Math.max(0, view.byteLength - 65557);
    for (let i = view.byteLength - 22; i >= min; i--) if (view.getUint32(i, true) === 0x06054b50) return i;
    return -1;
  }

  async function inflateRaw(bytes,maxBytes=MAX_ENTRY_BYTES) {
    if (typeof DecompressionStream === "undefined") throw new Error("This browser does not provide DEFLATE decompression.");
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const reader=stream.getReader(),chunks=[];let total=0;
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw new Error("A decompressed ZIP entry exceeds the safety limit.");}chunks.push(value);}
    const out=new Uint8Array(total);let offset=0;for(const chunk of chunks){out.set(chunk,offset);offset+=chunk.byteLength;}return out;
  }

  async function readZip(arrayBuffer, onProgress) {
    if(arrayBuffer.byteLength>MAX_FILE_BYTES)throw new Error("The 3MF file exceeds the 100 MB safety limit.");
    const view = new DataView(arrayBuffer);
    const eocd = findEocd(view);
    if (eocd < 0) throw new Error("ZIP end record was not found.");
    const count = view.getUint16(eocd + 10, true);
    const directorySize = view.getUint32(eocd + 12, true);
    const directoryOffset = view.getUint32(eocd + 16, true);
    if (count === 0xffff || directorySize === 0xffffffff || directoryOffset === 0xffffffff) throw new Error("ZIP64 3MF projects are not supported yet.");
    if(count>MAX_ENTRY_COUNT)throw new Error("The 3MF archive contains too many files.");
    if(directoryOffset+directorySize>view.byteLength)throw new Error("The ZIP directory points outside the file.");
    const entries = new Map();
    let offset = directoryOffset,totalUncompressed=0;
    for (let i = 0; i < count; i++) {
      if(offset+46>view.byteLength)throw new Error("The ZIP directory is truncated.");
      if (view.getUint32(offset, true) !== 0x02014b50) throw new Error("Invalid ZIP central directory.");
      const flags = view.getUint16(offset + 8, true);
      const method = view.getUint16(offset + 10, true);
      const compressedSize = view.getUint32(offset + 20, true);
      const uncompressedSize = view.getUint32(offset + 24, true);
      const nameLength = view.getUint16(offset + 28, true);
      const extraLength = view.getUint16(offset + 30, true);
      const commentLength = view.getUint16(offset + 32, true);
      const localOffset = view.getUint32(offset + 42, true);
      if(uncompressedSize>MAX_ENTRY_BYTES)throw new Error("A ZIP entry exceeds the 100 MB safety limit.");
      totalUncompressed+=uncompressedSize;if(totalUncompressed>MAX_TOTAL_BYTES)throw new Error("The expanded 3MF project exceeds the 200 MB safety limit.");
      if(compressedSize>0&&uncompressedSize/compressedSize>MAX_COMPRESSION_RATIO)throw new Error("The 3MF compression ratio exceeds the safety limit.");
      if(offset+46+nameLength+extraLength+commentLength>view.byteLength)throw new Error("The ZIP directory entry is truncated.");
      const nameBytes = new Uint8Array(arrayBuffer, offset + 46, nameLength);
      const name = textDecoder.decode(nameBytes).replace(/\\/g, "/");
      if(localOffset+30>view.byteLength||view.getUint32(localOffset, true)!==0x04034b50)throw new Error("Invalid local ZIP header.");
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
      if(dataOffset+compressedSize>view.byteLength)throw new Error("A ZIP entry points outside the file.");
      const compressed = new Uint8Array(arrayBuffer, dataOffset, compressedSize);
      entries.set(name, {
        name, method, flags, compressedSize, uncompressedSize,
        async bytes() {
          if (method === 0){if(uncompressedSize&&compressed.byteLength!==uncompressedSize)throw new Error("A stored ZIP entry size does not match its directory record.");return new Uint8Array(compressed);}
          if (method === 8){const out=await inflateRaw(compressed,Math.min(MAX_ENTRY_BYTES,uncompressedSize||MAX_ENTRY_BYTES));if(uncompressedSize&&out.byteLength!==uncompressedSize)throw new Error("A ZIP entry size does not match its directory record.");return out;}
          throw new Error(`Unsupported ZIP compression method ${method}.`);
        },
        async text() { return textDecoder.decode(await this.bytes()); }
      });
      offset += 46 + nameLength + extraLength + commentLength;
      if (onProgress) onProgress((i + 1) / Math.max(1, count));
    }
    return entries;
  }

  function identity() { return [1,0,0, 0,1,0, 0,0,1, 0,0,0]; }
  function parseTransform(value, unitFactor) {
    const nums = String(value || "").trim().split(/\s+/).map(Number);
    const m = nums.length === 12 && nums.every(Number.isFinite) ? nums : identity();
    const out = m.slice(); out[9] *= unitFactor; out[10] *= unitFactor; out[11] *= unitFactor; return out;
  }
  function transformPoint(p, m) {
    return [
      p[0]*m[0] + p[1]*m[3] + p[2]*m[6] + m[9],
      p[0]*m[1] + p[1]*m[4] + p[2]*m[7] + m[10],
      p[0]*m[2] + p[1]*m[5] + p[2]*m[8] + m[11]
    ];
  }
  function emptyBox() { return { min:[Infinity,Infinity,Infinity], max:[-Infinity,-Infinity,-Infinity] }; }
  function validBox(b) { return b && b.min.every(Number.isFinite) && b.max.every(Number.isFinite); }
  function expand(b, p) { for (let i=0;i<3;i++){ b.min[i]=Math.min(b.min[i],p[i]); b.max[i]=Math.max(b.max[i],p[i]); } return b; }
  function union(a,b) { if(!validBox(b))return a; expand(a,b.min);expand(a,b.max);return a; }
  function transformBox(b,m) {
    if(!validBox(b))return emptyBox(); const out=emptyBox();
    for(const x of [b.min[0],b.max[0]])for(const y of [b.min[1],b.max[1]])for(const z of [b.min[2],b.max[2]])expand(out,transformPoint([x,y,z],m));
    return out;
  }
  function normalizePath(path) { return String(path || "").replace(/\\/g,"/").replace(/^\/+/,"").replace(/\/\.\//g,"/"); }
  function resolvePath(ref,current) {
    const clean=normalizePath(ref); if(!clean)return current;
    if(/^3D\//i.test(clean)||/^Metadata\//i.test(clean))return clean;
    const base=normalizePath(current).split("/");base.pop();
    for(const part of clean.split("/")){if(part==="..")base.pop();else if(part!==".")base.push(part);}return base.join("/");
  }

  function parseModelXml(text,path) {
    const rootMatch=text.match(/<(?:\w+:)?model\b([^>]*)>/i); const rootAttrs=attrs(rootMatch?rootMatch[1]:"");
    const unit=String(rootAttrs.unit||"millimeter").toLowerCase(); const factor=UNIT_MM[unit]||1;
    const metadata={}; let m;
    const metaRe=/<(?:\w+:)?metadata\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?metadata>/gi;
    while((m=metaRe.exec(text))){const a=attrs(m[1]);if(a.name)metadata[a.name]=decodeEntities(m[2].replace(/<[^>]+>/g,"").trim());}
    const objects=new Map(); const objectRe=/<(?:\w+:)?object\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?object>/gi;
    while((m=objectRe.exec(text))){
      const a=attrs(m[1]),body=m[2],id=a.id;if(!id)continue;const box=emptyBox();let v;
      const vertexRe=/<(?:\w+:)?vertex\b([^>]*?)\/>/gi;
      while((v=vertexRe.exec(body))){const va=attrs(v[1]);const p=[finiteNumber(va.x),finiteNumber(va.y),finiteNumber(va.z)];if(p.every(Number.isFinite))expand(box,p.map(n=>n*factor));}
      const components=[];const componentRe=/<(?:\w+:)?component\b([^>]*?)\/>/gi;let c;
      while((c=componentRe.exec(body))){const ca=attrs(c[1]);if(ca.objectid)components.push({id:ca.objectid,path:ca["p:path"]||ca.path||path,transform:parseTransform(ca.transform,factor)});}
      objects.set(String(id),{id:String(id),box,components,name:a.name||""});
    }
    const build=[];const buildMatch=text.match(/<(?:\w+:)?build\b[^>]*>([\s\S]*?)<\/(?:\w+:)?build>/i);
    if(buildMatch){const itemRe=/<(?:\w+:)?item\b([^>]*?)(?:\/?>)/gi;while((m=itemRe.exec(buildMatch[1]))){const a=attrs(m[1]);if(a.objectid)build.push({id:a.objectid,path:a["p:path"]||a.path||path,transform:parseTransform(a.transform,factor)});}}
    return {path,unit,factor,metadata,objects,build};
  }

  async function parseGeometry(state, entries) {
    const modelNames=[...entries.keys()].filter(n=>/\.model$/i.test(n));
    state.modelFiles=modelNames; if(!modelNames.length){state.warnings.push("No 3D model part was found in the archive.");return;}
    const models=new Map();
    for(const name of modelNames){
      const entry=entries.get(name);
      if(entry.uncompressedSize>100*1024*1024){state.warnings.push(`${name} is too large for geometry analysis; settings can still be imported.`);continue;}
      const text=await entry.text();const model=parseModelXml(text,name);models.set(normalizePath(name).toLowerCase(),model);
      for(const [k,v] of Object.entries(model.metadata)){if(/application/i.test(k)){state.application=v;detectSlicer(state,v,name);}}
    }
    const findModel=path=>models.get(normalizePath(path).toLowerCase());
    const cache=new Map();
    function resolveObject(path,id,stack){
      const model=findModel(path);if(!model)return emptyBox();const key=`${model.path.toLowerCase()}#${id}`;if(cache.has(key))return cache.get(key);if(stack.has(key))return emptyBox();
      stack.add(key);const obj=model.objects.get(String(id));const out=emptyBox();if(obj){union(out,obj.box);for(const c of obj.components){const childPath=resolvePath(c.path,model.path);union(out,transformBox(resolveObject(childPath,c.id,stack),c.transform));}}
      stack.delete(key);cache.set(key,out);return out;
    }
    let main=[...models.values()].find(m=>/^3d\/3dmodel\.model$/i.test(m.path))||[...models.values()].find(m=>m.build.length)||[...models.values()][0];
    let box=emptyBox();let resolved=0;
    if(main&&main.build.length){for(const item of main.build){const p=resolvePath(item.path,main.path);const b=resolveObject(p,item.id,new Set());if(validBox(b)){union(box,transformBox(b,item.transform));resolved++;}}}
    let confidence="high",source="3MF build geometry";
    if(!validBox(box)){
      confidence="low";source="Union of 3MF object meshes";
      for(const model of models.values())for(const obj of model.objects.values())if(validBox(obj.box))union(box,obj.box);
      state.warnings.push("The project build transforms could not be fully resolved. Geometry dimensions are a fallback union of object meshes and should be checked.");
    } else if(resolved<main.build.length) {
      confidence="medium";state.warnings.push("Some build items could not be resolved, so the detected dimensions may be incomplete.");
    }
    if(validBox(box)){
      const dims=box.max.map((v,i)=>Math.max(0,v-box.min[i]));
      put(state,"sizeX",dims[0],confidence,source,"Geometry size, not brim or toolpath size");
      put(state,"sizeY",dims[1],confidence,source,"Geometry size, not brim or toolpath size");
      put(state,"sizeZ",dims[2],confidence,source,"Geometry size, not brim or toolpath size");
      state.geometrySource=source;
    }
  }

  function shouldParseSettings(name) {
    return /(^|\/)(Metadata|Cura)\//i.test(name) && /\.(config|cfg|ini|json|xml|txt)$/i.test(name) || /Slic3r_PE\.config$/i.test(name);
  }

  function mergeGcode(state,result){
    if(!result||!result.values)return;
    for(const [key,item] of Object.entries(result.values))put(state,key,item.value,item.confidence,`Embedded G-code · ${item.source}`,item.note);
    if(result.slicer&&result.slicer!=="Unknown slicer")state.slicer=result.slicer;
    (result.warnings||[]).forEach(w=>state.warnings.push(`Embedded G-code: ${w}`));
  }

  function abortIfNeeded(options){if(options&&options.signal&&options.signal.aborted){const error=new Error("3MF import cancelled.");error.name="AbortError";throw error;}}
  async function parseBuffer(arrayBuffer,fileInfo,onProgress,options={}){
    abortIfNeeded(options);
    const state=createState(fileInfo||{name:"3MF project",size:arrayBuffer.byteLength});
    if(onProgress)onProgress(.03,"Opening the 3MF package…");
    const entries=await readZip(arrayBuffer,r=>onProgress&&onProgress(.03+r*.22,"Reading the ZIP directory…"));abortIfNeeded(options);
    state.archiveEntries=entries.size;
    const names=[...entries.keys()];
    detectSlicer(state,names.join(" "),"");
    const settings=names.filter(shouldParseSettings);state.settingsFiles=settings;
    let done=0;
    for(const name of settings){
      abortIfNeeded(options);
      const entry=entries.get(name);if(entry.uncompressedSize>20*1024*1024){state.warnings.push(`${name} was skipped because its settings file is unusually large.`);continue;}
      try{parseSettingsText(state,await entry.text(),name);}catch(e){state.warnings.push(`Could not read settings from ${name}.`);}
      done++;if(onProgress)onProgress(.25+(done/Math.max(1,settings.length))*.3,`Reading project settings… ${done}/${settings.length}`);
    }
    if(onProgress)onProgress(.57,"Reading 3MF geometry…");
    await parseGeometry(state,entries);abortIfNeeded(options);
    if(onProgress)onProgress(.86,"Checking for embedded G-code…");
    const embedded=names.find(n=>/\.gcode$/i.test(n));
    if(embedded&&global.PrintWattGcode){abortIfNeeded(options);
      const entry=entries.get(embedded);
      if(entry.uncompressedSize<=60*1024*1024){try{mergeGcode(state,global.PrintWattGcode.parseText(await entry.text(),{name:embedded,size:entry.uncompressedSize}));}catch(e){state.warnings.push("The embedded G-code could not be analyzed.");}}
      else state.warnings.push("Embedded G-code is larger than 60 MB and was skipped to protect browser memory.");
    }
    if(state.materialsDetected.length>1){delete state.values.material;state.warnings.push(`Multiple materials were detected (${state.materialsDetected.join(", ")}). Review the generated material paths and allocate filament before analysis.`);}
    if(!settings.length)state.warnings.push("This appears to be a geometry-only 3MF file. Slicer settings may not be present.");
    if(!state.values.printHours)state.warnings.push("No reliable print-time estimate was found. Slice the project or import its G-code for time and energy calculations.");
    if(!state.values.filamentUsed)state.warnings.push("No reliable filament weight was found. Slice the project or enter the value manually.");
    if(onProgress)onProgress(1,"3MF analysis complete.");
    return state;
  }

  async function parseFile(file,onProgress,options={}){if(file.size>MAX_FILE_BYTES)throw new Error("The 3MF file exceeds the 100 MB safety limit.");abortIfNeeded(options);const buffer=await file.arrayBuffer();abortIfNeeded(options);return parseBuffer(buffer,{name:file.name,size:file.size},onProgress,options);}

  function formatValue(key,item,translate=value=>value){
    const value=item.value;if(typeof value==="boolean")return translate(value?"Yes":"No");
    if(key==="printHours"){const mins=Math.round(value*60);return `${Math.floor(mins/60)} h ${mins%60} min`;}
    if(["sizeX","sizeY","sizeZ","filamentUsed"].includes(key))return `${Number(value).toFixed(1)} ${FIELD_UNITS[key]}`;
    if(["nozzle","layerHeight"].includes(key))return `${Number(value).toFixed(2)} mm`;
    return `${value}${FIELD_UNITS[key]?` ${FIELD_UNITS[key]}`:""}`;
  }
  function confidenceClass(v){return v==="high"?"safe":v==="medium"?"idea":"low";}

  function initUi(){
    const tr=(source,vars={})=>window.PrintWattI18n?window.PrintWattI18n.t(source,vars):source;
    const input=document.getElementById("threeMfFile"),zone=document.getElementById("threeMfDropZone");if(!input||!zone)return;
    const status=document.getElementById("threeMfStatus"),progress=document.getElementById("threeMfProgress"),detected=document.getElementById("threeMfDetected"),cancelButton=document.getElementById("cancelThreeMf");
    const summary=document.getElementById("threeMfSummary"),fields=document.getElementById("threeMfFields"),warnings=document.getElementById("threeMfWarnings");
    let current=null,activeController=null;
    function setStatus(message,kind){status.textContent=tr(message);status.className=`gcode-status ${kind||""}`;}
    function displaySource(source){const value=String(source||"");return value.startsWith("Metadata/")?`${tr("3MF project metadata")} · ${value.split("/").pop()}`:tr(value);}
    function reset(){if(activeController)activeController.abort();activeController=null;cancelButton?.classList.add("hidden");current=null;input.value="";progress.value=0;detected.classList.add("hidden");fields.innerHTML="";warnings.innerHTML="";setStatus("");}
    function render(result){
      current=result;summary.innerHTML=`<strong>${escapeHtml(result.fileName)}</strong><span>${escapeHtml(result.slicer)} · ${(result.fileSize/1024/1024).toFixed(1)} MB · ${result.archiveEntries} ${escapeHtml(tr("package files"))}</span>`;
      const order=["printerName","material","printHours","filamentUsed","sizeX","sizeY","sizeZ","nozzle","layerHeight","walls","infill","nozzleTemp","bedTemp","supports","raft","brim","adaptive"];
      fields.innerHTML=order.filter(k=>result.values[k]).map(k=>{const item=result.values[k];return `<label class="gcode-field"><input type="checkbox" data-field="${k}" ${item.confidence==="low"?"":"checked"}><span><strong>${escapeHtml(tr(FIELD_LABELS[k]))}</strong><b>${escapeHtml(formatValue(k,item,tr))}</b><small>${escapeHtml(displaySource(item.source))}${item.note?` · ${escapeHtml(tr(item.note))}`:""}</small></span><em class="pill ${confidenceClass(item.confidence)}">${escapeHtml(tr(item.confidence))}</em></label>`;}).join("");
      warnings.innerHTML=result.warnings.length?`<h4>${escapeHtml(tr("Check manually"))}</h4><ul>${result.warnings.map(w=>`<li>${escapeHtml(tr(w))}</li>`).join("")}</ul>`:"";
      const count=Object.keys(result.values).length+window.PrintWattApp.reviewMaterialPaths(fields,result.materialsDetected);
      detected.classList.remove("hidden");setStatus(tr("Detected {count} usable fields. Review every value before applying.",{count}),"ok");
    }
    async function handle(file){
      if(!file)return;
      if(!/\.3mf$/i.test(file.name)){reset();setStatus("Choose a .3mf project file.","bad");return;}
      current=null;
      if(activeController)activeController.abort();const controller=new AbortController();activeController=controller;cancelButton?.classList.remove("hidden");
      detected.classList.add("hidden");progress.value=0;setStatus("Reading the 3MF project locally…","working");
      try{
        const result=await parseFile(file,(ratio,msg)=>{
          if(activeController!==controller)return;
          progress.value=Math.round(ratio*100);setStatus(`${msg} ${Math.round(ratio*100)}%`,"working");
        },{signal:controller.signal});
        if(activeController===controller&&!controller.signal.aborted)render(result);
      }catch(error){
        if(activeController!==controller)return;
        if(error?.name==="AbortError")setStatus("3MF import cancelled.","working");
        else{console.error(error);setStatus(`The 3MF project could not be read: ${error.message}`,"bad");}
      }
      finally{if(activeController===controller){activeController=null;cancelButton?.classList.add("hidden");}}
    }
    function choosePrinter(name){
      if(!name)return false;const norm=String(name).toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
      const scored=[...document.getElementById("selectedPrinter").options].map(o=>{const t=o.textContent.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();let score=t===norm?100:(norm.includes(t)||t.includes(norm)?70:t.split(" ").filter(w=>w.length>2&&norm.includes(w)).length*10);return{o,score};}).sort((a,b)=>b.score-a.score);
      if(scored[0]&&scored[0].score>=20){const el=document.getElementById("selectedPrinter");el.value=scored[0].o.value;el.dispatchEvent(new Event("change",{bubbles:true}));return true;}return false;
    }
    function apply(runAudit){
      if(!current)return;const selected=[...fields.querySelectorAll("input[data-field]:checked")].map(i=>i.dataset.field),v=current.values,applied=[],skipped=[];
      const set=(id,value)=>{const el=document.getElementById(id);if(!el)return false;if(el.type==="checkbox")el.checked=Boolean(value);else{const previous=el.value;el.value=String(value);if(!el.checkValidity()){el.value=previous;return false;}}el.dispatchEvent(new Event("change",{bubbles:true}));return true;};
      if(selected.includes("material")&&v.material){const el=document.getElementById("material");if([...el.options].some(o=>o.value===v.material.value)){set("material",v.material.value);applied.push("material");}else skipped.push("unrecognized material");}
      if(selected.includes("materialPaths")){window.PrintWattApp.setImportedMaterialPaths(current.materialsDetected);applied.push("material paths");}
      if(selected.includes("printerName")&&v.printerName){if(choosePrinter(v.printerName.value))applied.push("printer");else skipped.push("printer profile was not found in your local library");}
      const map={printHours:"printHours",filamentUsed:"filamentUsed",layerHeight:"layerHeight",nozzleTemp:"nozzleTemp",bedTemp:"bedTemp",sizeX:"sizeX",sizeY:"sizeY",sizeZ:"sizeZ",walls:"walls",infill:"infill",supports:"supports",raft:"raft",brim:"brim",adaptive:"adaptive"};
      for(const [field,id] of Object.entries(map))if(selected.includes(field)&&v[field]){if(set(id,v[field].value))applied.push(field);else skipped.push(`${field}: value outside the allowed range`);}
      if(selected.includes("nozzle")&&v.nozzle){const el=document.getElementById("nozzle"),option=[...el.options].find(o=>Math.abs(Number(o.value)-Number(v.nozzle.value))<.001&&!o.disabled);if(option){el.value=option.value;el.dispatchEvent(new Event("change",{bubbles:true}));applied.push("nozzle");}else skipped.push(`${v.nozzle.value} mm nozzle is unavailable in the selected profile`);}
      setStatus(skipped.length?tr("Applied {count} fields. Some values need manual review: {details}",{count:applied.length,details:skipped.join("; ")}):tr("Applied {count} fields.",{count:applied.length}),skipped.length?"working":"ok");
      window.PrintWattApp.finishImport(runAudit,selected.includes("materialPaths"));
    }
    input.addEventListener("change",()=>handle(input.files[0]));zone.addEventListener("dragover",e=>{e.preventDefault();zone.classList.add("dragging");});zone.addEventListener("dragleave",()=>zone.classList.remove("dragging"));zone.addEventListener("drop",e=>{e.preventDefault();zone.classList.remove("dragging");handle(e.dataTransfer.files[0]);});
    document.getElementById("applyThreeMf").addEventListener("click",()=>apply(false));document.getElementById("applyAnalyzeThreeMf").addEventListener("click",()=>apply(true));document.getElementById("clearThreeMf").addEventListener("click",reset);cancelButton?.addEventListener("click",()=>activeController?.abort());reset();
  }

  const api={parseBuffer,parseFile,readZip,parseSettingsText,parseModelXml,normalizeMaterial,normalizeMaterialList,escapeHtml,limits:{MAX_FILE_BYTES,MAX_ENTRY_COUNT,MAX_ENTRY_BYTES,MAX_TOTAL_BYTES,MAX_COMPRESSION_RATIO},FIELD_LABELS};
  global.PrintWatt3mf=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(typeof document!=="undefined"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initUi);else initUi();}
})(typeof window!=="undefined"?window:globalThis);
