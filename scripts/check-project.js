const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const errors = [];
const required = [
  "index.html", "guide.html", "validation.html", "methodology.html",
  "advisor-core.js", "app.js", "data.js", "gcode-import.js", "3mf-import.js",
  "i18n.js", "guide-data.js", "guide-i18n.js", "guide.js",
  "manifest.webmanifest", "service-worker.js", "AGENTS.md", "CODEX_START_HERE.md"
];

for (const name of required) {
  if (!fs.existsSync(path.join(root, name))) errors.push(`Missing required file: ${name}`);
}

function localReferenceExists(ref, htmlFile) {
  if (!ref || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(ref) || ref.startsWith("#")) return true;
  const clean = ref.split("#")[0].split("?")[0];
  if (!clean) return true;
  return fs.existsSync(path.resolve(path.dirname(htmlFile), clean));
}

for (const name of fs.readdirSync(root).filter(x => x.endsWith(".html"))) {
  const file = path.join(root, name);
  const html = fs.readFileSync(file, "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicates.length) errors.push(`${name}: duplicate IDs: ${[...new Set(duplicates)].join(", ")}`);
  for (const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    if (!localReferenceExists(match[1], file)) errors.push(`${name}: missing local reference ${match[1]}`);
  }
}

try {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  for (const icon of manifest.icons || []) {
    if (!fs.existsSync(path.join(root, icon.src))) errors.push(`Manifest icon missing: ${icon.src}`);
  }
} catch (error) {
  errors.push(`Invalid manifest.webmanifest: ${error.message}`);
}

const shellAssets = new Set();
const swPath = path.join(root, "service-worker.js");
if (fs.existsSync(swPath)) {
  const sw = fs.readFileSync(swPath, "utf8");
  const coreMatch = sw.match(/const CORE=\[(.*?)\];/s);
  if (!coreMatch) {
    errors.push("service-worker.js: CORE cache list not found");
  } else {
    for (const match of coreMatch[1].matchAll(/"([^"]+)"/g)) {
      shellAssets.add(match[1].replace(/^\.\//, ""));
      const rel = match[1].replace(/^\.\//, "").split("?")[0];
      if (rel && rel !== "." && !fs.existsSync(path.join(root, rel))) {
        errors.push(`Service-worker cached file missing: ${rel}`);
      }
    }
  }
}

const versionedAssetRefs=[];
for(const name of fs.readdirSync(root).filter(x=>x.endsWith(".html"))){
  const html=fs.readFileSync(path.join(root,name),"utf8");
  for(const [,ref] of html.matchAll(/(?:src|href)="([^":]+\.(?:js|css|svg|png|woff2|webp|webmanifest)(?:\?[^"]*)?)"/g)){
    if(!shellAssets.has(ref.replace(/^\.\//,"")))errors.push(`${name}: missing offline asset ${ref}`);
  }
  for(const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css)\?v=([^"]+))"/g))versionedAssetRefs.push({file:name,asset:match[1],version:match[2]});
}
const assetVersions=new Set(versionedAssetRefs.map(item=>item.version));
if(assetVersions.size!==1)errors.push(`HTML asset versions are inconsistent: ${[...assetVersions].join(", ")||"none"}`);
for(const page of ["index.html","guide.html","methodology.html","validation.html"]){
  if(!versionedAssetRefs.some(item=>item.file===page))errors.push(`${page}: versioned JS/CSS references missing`);
}
if(fs.existsSync(swPath)&&assetVersions.size===1){
  const version=[...assetVersions][0];
  if(require("../package.json").version!==version)errors.push("package.json and HTML versions differ");
  const sw=fs.readFileSync(swPath,"utf8");
  const swVersions=new Set([...sw.matchAll(/\.\w+\?v=([^"']+)/g)].map(match=>match[1]));
  if(swVersions.size!==1||!swVersions.has(version))errors.push(`Service-worker asset version does not match HTML version ${version}`);
  if(!sw.includes(`const CACHE="printwatt-v${version}"`))errors.push(`Service-worker cache name does not match asset version ${version}`);
}

const stylesPath = path.join(root, "styles.css");
if (fs.existsSync(stylesPath)) {
  const styles = fs.readFileSync(stylesPath, "utf8");
  for (const [,ref] of styles.matchAll(/url\(["']?([^)"']+\.(?:woff2|webp|svg))["']?\)/g)) {
    if (!shellAssets.has(ref)) errors.push(`styles.css: missing offline asset ${ref}`);
  }
  if (!styles.includes("prefers-reduced-motion:reduce")) errors.push("styles.css: reduced-motion override missing");
  if (styles.includes("@keyframes pw-") && !styles.includes("prefers-reduced-motion:no-preference")) errors.push("styles.css: motion animations must be opt-in for users without reduced-motion preference");
}

const forbidden = [
  /google-analytics/i,
  /googletagmanager/i,
  /facebook\.net/i,
  /segment\.com/i,
  /mixpanel/i
];
for (const name of fs.readdirSync(root).filter(x => /\.(?:html|js)$/.test(x))) {
  const text = fs.readFileSync(path.join(root, name), "utf8");
  for (const pattern of forbidden) {
    if (pattern.test(text)) errors.push(`${name}: forbidden tracker pattern ${pattern}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("Static project integrity: passed.");
