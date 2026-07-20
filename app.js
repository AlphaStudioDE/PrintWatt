const $ = id => document.getElementById(id);
const tr = (source, vars={}) => window.PrintWattI18n ? window.PrintWattI18n.t(source, vars) : source;
const fmt = n => Number(n).toFixed(2);
const escHtml = value => String(value).replace(/[&<>"\']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","\'":"&#039;"}[c]));
const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
const STORAGE_KEY = "printwatt-printer-profiles-v5";
const LEGACY_STORAGE_KEYS = ["printwatt-printer-profiles-v4","printwatt-printer-profiles-v3","printwatt-printer-profiles-v2"];
const ADVISOR_PREF_KEY = "printwatt-advisor-preferences-v1";
const HISTORY_KEY = "printwatt-applied-plans-v2";
const LEGACY_HISTORY_KEY = "printwatt-applied-plans-v1";
const SOURCE_LABELS = {measured:"Measured by me",community:"Community measurement",manufacturer:"Manufacturer data",starter:"Starter estimate"};
const sourceLabel = id => tr(SOURCE_LABELS[id] || id);
const SOURCE_CONFIDENCE = {measured:4,manufacturer:3,community:2,starter:1};
const MATERIAL_POWER_FACTOR = {PLA:.72,PVB:.75,PETG:.84,TPU:.82,ABS:1,ASA:1.03,"ABS-GF":1.05,"ABS-FR":1.07,"PC-ABS":1.1,PA:1.08,"PA-CF":1.12,"PET-CF":1.08};
const materialSelect = $("material");
const printerGrid = $("printerGrid");
const selectedPrinter = $("selectedPrinter");
const printerSearch = $("printerSearch");
const printerManufacturer = $("printerManufacturer");
let customMaterials=window.PrintWattMaterialProfiles?window.PrintWattMaterialProfiles.load(localStorage,MATERIALS):[];
customMaterials.forEach(material=>MATERIALS.push(material));
let profiles = loadProfiles();
let lastAudit = null;
let advisorPreferences=loadAdvisorPreferences();
let appliedHistory=loadHistory();
function loadAdvisorPreferences(){try{return JSON.parse(localStorage.getItem(ADVISOR_PREF_KEY))||{blocked:{}};}catch(e){return {blocked:{}};}}
function saveAdvisorPreferences(){try{localStorage.setItem(ADVISOR_PREF_KEY,JSON.stringify(advisorPreferences));}catch(e){}}
function isSuggestionBlocked(key){return !!(advisorPreferences.blocked&&advisorPreferences.blocked[key]);}
function blockSuggestion(key,reason){advisorPreferences.blocked=advisorPreferences.blocked||{};advisorPreferences.blocked[key]={reason,at:new Date().toISOString()};saveAdvisorPreferences();}
function restoreSuggestion(key){if(advisorPreferences.blocked)delete advisorPreferences.blocked[key];saveAdvisorPreferences();}
function resetAdvisorPreferences(){advisorPreferences={blocked:{}};saveAdvisorPreferences();}
function normalizeHistoryEntry(item){
  if(!item||typeof item!=="object")return null;
  const entry={...item,projectedEnergySaving:Number(item.projectedEnergySaving??item.savedEnergy)||0,projectedTimeSaving:Number(item.projectedTimeSaving??item.savedTime)||0,projectedMaterialSaving:Number(item.projectedMaterialSaving??item.savedMaterial)||0};
  if(item.actual&&typeof item.actual==="object")entry.actual={printEnergy:Math.max(0,Number(item.actual.printEnergy)||0),dryEnergy:Math.max(0,Number(item.actual.dryEnergy)||0),hours:Math.max(0,Number(item.actual.hours)||0),grams:Math.max(0,Number(item.actual.grams)||0),outcome:["success","partial","failed"].includes(item.actual.outcome)?item.actual.outcome:"success",recordedAt:item.actual.recordedAt||item.appliedAt};
  return entry;
}
function loadHistory(){try{const raw=localStorage.getItem(HISTORY_KEY)||localStorage.getItem(LEGACY_HISTORY_KEY),value=JSON.parse(raw);return Array.isArray(value)?value.map(normalizeHistoryEntry).filter(Boolean).slice(0,250):[];}catch(e){return [];}}
function saveHistory(){try{localStorage.setItem(HISTORY_KEY,JSON.stringify(appliedHistory.slice(0,250)));}catch(e){}}
function historyTotals(){return appliedHistory.reduce((a,item)=>{a.projectedEnergy+=Number(item.projectedEnergySaving)||0;a.projectedTime+=Number(item.projectedTimeSaving)||0;a.projectedMaterial+=Number(item.projectedMaterialSaving)||0;if(item.actual){a.measuredCount++;a.actualEnergy+=item.actual.printEnergy+item.actual.dryEnergy;a.outcomes[item.actual.outcome]=(a.outcomes[item.actual.outcome]||0)+1;const planned=Number(item.appliedEnergy)||0,actual=item.actual.printEnergy+item.actual.dryEnergy;if(planned>0){a.energyErrors.push(Math.abs(actual-planned)/planned);a.energyRatios.push(actual/planned);}}return a;},{projectedEnergy:0,projectedTime:0,projectedMaterial:0,actualEnergy:0,measuredCount:0,energyErrors:[],energyRatios:[],outcomes:{success:0,partial:0,failed:0}});}
function median(values){if(!values.length)return null;const sorted=[...values].sort((a,b)=>a-b),middle=Math.floor(sorted.length/2);return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;}
function renderHistory(){
  const metrics=$("historyMetrics"),list=$("historyList");if(!metrics||!list)return;const totals=historyTotals();
  const medianError=median(totals.energyErrors),factor=median(totals.energyRatios);
  metrics.innerHTML=[["Applied plans",appliedHistory.length],["Projected energy saving",`${totals.projectedEnergy.toFixed(2)} kWh`],["Measured results",totals.measuredCount],["Median energy error",medianError===null?"—":`${(medianError*100).toFixed(0)}%`],["Calibration factor",factor===null?"—":factor.toFixed(2)+"×"]].map(([label,value])=>`<div><small>${escHtml(tr(label))}</small><strong>${escHtml(value)}</strong></div>`).join("");
  const calibration=$("calibrationSummary");if(calibration)calibration.textContent=totals.measuredCount<5?tr("Add at least five real results before using the calibration factor. Current: {count}.",{count:totals.measuredCount}):tr("Median measured-to-planned energy factor: {factor}× across {count} results. Keep it as evidence; PrintWatt does not silently alter profiles.",{factor:factor.toFixed(2),count:totals.measuredCount});
  list.innerHTML=appliedHistory.length?appliedHistory.slice(0,20).map(item=>{
    const actual=item.actual,planned=Number(item.appliedEnergy)||0,actualEnergy=actual?actual.printEnergy+actual.dryEnergy:0,variance=actual&&planned>0?(actualEnergy-planned)/planned*100:null;
    const actualDetails=actual?`<small>${actual.hours.toFixed(1)} h · ${Math.round(actual.grams)} g</small>`:"";
    const result=actual?`<div class="actual-result-wrap"><span class="actual-result ${actual.outcome}">${escHtml(tr(actual.outcome==="failed"?"Failed print":actual.outcome==="partial"?"Usable with defects":"Measured"))}: ${actualEnergy.toFixed(2)} kWh · ${variance>=0?"+":""}${variance.toFixed(0)}%</span>${actualDetails}<button class="mini-button add-actual-result" type="button" data-entry-id="${escHtml(item.id)}" aria-label="${escHtml(tr("Edit real result for {job}",{job:item.jobName||item.planLabel}))}">${escHtml(tr("Edit real result"))}</button><button class="mini-button delete-history-entry danger-text" type="button" data-entry-id="${escHtml(item.id)}" aria-label="${escHtml(tr("Delete history entry for {job}",{job:item.jobName||item.planLabel}))}">${escHtml(tr("Delete"))}</button></div>`:`<div class="actual-result-wrap"><button class="mini-button add-actual-result" type="button" data-entry-id="${escHtml(item.id)}" aria-label="${escHtml(tr("Add real result for {job}",{job:item.jobName||item.planLabel}))}">${escHtml(tr("Add real result"))}</button><button class="mini-button delete-history-entry danger-text" type="button" data-entry-id="${escHtml(item.id)}" aria-label="${escHtml(tr("Delete history entry for {job}",{job:item.jobName||item.planLabel}))}">${escHtml(tr("Delete"))}</button></div>`;
    return `<article><div><strong>${escHtml(item.jobName||item.planLabel)}</strong><small>${escHtml(item.planLabel)} · ${escHtml(new Date(item.appliedAt).toLocaleDateString())} · ${escHtml(item.printer)} · ${escHtml(item.material)}</small><small>${escHtml(tr("Plan"))}: ${planned.toFixed(2)} kWh · ${escHtml(tr("Projected saving"))}: ${Math.max(0,item.projectedEnergySaving).toFixed(2)} kWh</small></div>${result}</article>`;
  }).join(""):`<p class="empty-state">${escHtml(tr("No applied plans yet."))}</p>`;
}
function recordAppliedPlan(key){
  if(!lastAudit)return;const current=lastAudit.plans[0],plan=lastAudit.plans.find(p=>p.key===key);if(!plan)return;
  if(appliedHistory.some(item=>item.auditId===lastAudit.createdAt&&item.planKey===key)){$("historyStatus").textContent=tr("This plan is already in the history for the current analysis.");return;}
  appliedHistory.unshift({id:`${Date.now()}-${key}`,auditId:lastAudit.createdAt,jobName:String(lastAudit.state.jobName||"").trim().slice(0,80),appliedAt:new Date().toISOString(),planKey:key,planLabel:tr(plan.label),printer:plan.printer.name,printerId:plan.printer.id,material:plan.material.name,materialId:plan.material.id,projectedEnergySaving:Math.max(0,current.total-plan.total),projectedTimeSaving:Math.max(0,current.hours-plan.hours),projectedMaterialSaving:Math.max(0,current.grams-plan.grams),baselineEnergy:current.total,appliedEnergy:plan.total,plannedHours:plan.hours,plannedGrams:plan.grams,plannedPrintEnergy:plan.printEnergy,plannedDryEnergy:plan.dryEnergy});
  saveHistory();renderHistory();$("historyStatus").textContent=tr("Applied plan saved locally.");
}
function downloadHistory(){const totals=historyTotals(),safeTotals={...totals,medianEnergyError:median(totals.energyErrors),medianCalibrationFactor:median(totals.energyRatios)};delete safeTotals.energyErrors;delete safeTotals.energyRatios;const blob=new Blob([JSON.stringify({format:"printwatt-plan-results",version:3,exportedAt:new Date().toISOString(),entries:appliedHistory,totals:safeTotals},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="printwatt-plan-results.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function downloadCalibrationCsv(){const rows=[["date","job","printer","material","planned_kwh","actual_kwh","ratio","planned_hours","actual_hours","planned_grams","actual_grams","outcome"]];appliedHistory.filter(item=>item.actual).forEach(item=>{const actualEnergy=item.actual.printEnergy+item.actual.dryEnergy,planned=Number(item.appliedEnergy)||0;rows.push([item.actual.recordedAt||item.appliedAt,item.jobName||item.planLabel,item.printer,item.material,planned.toFixed(4),actualEnergy.toFixed(4),planned>0?(actualEnergy/planned).toFixed(4):"",Number(item.plannedHours||0).toFixed(3),item.actual.hours.toFixed(3),Number(item.plannedGrams||0).toFixed(1),item.actual.grams.toFixed(1),item.actual.outcome]);});const csv=rows.map(row=>row.map(value=>`"${String(value).replace(/"/g,'""')}"`).join(",")).join("\r\n"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})),anchor=document.createElement("a");anchor.href=url;anchor.download="printwatt-calibration.csv";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

function clone(v){return JSON.parse(JSON.stringify(v));}
function sizeClass(volume){const area=volume[0]*volume[1];return area<40000?1:area<80000?2:area<130000?3:area<180000?4:5;}
function starterMeasurements(profile){
  const result={};
  profile.materials.forEach(id=>{result[id]={watts:Math.round(profile.defaultPower*(MATERIAL_POWER_FACTOR[id]||1)),source:"starter"};});
  return result;
}
function defaultProfiles(){
  return DEFAULT_PRINTERS.map(p=>({...clone(p),builtIn:true,owned:false,measurements:starterMeasurements(p)}));
}
function normalizeProfile(p){
  const n={...p};
  n.id=String(p.id||`local-${Date.now()}`).slice(0,100);
  n.name=String(p.name||"Local printer").replace(/[<>]/g,"").slice(0,80);
  n.manufacturer=String(p.manufacturer||"Custom").replace(/[<>]/g,"").slice(0,50);
  n.volume=(Array.isArray(p.volume)?p.volume:[200,200,200]).slice(0,3).map(v=>clamp(Number(v)||200,1,2000));
  while(n.volume.length<3)n.volume.push(200);
  n.size=p.size||sizeClass(n.volume);
  n.nozzles=(Array.isArray(p.nozzles)?p.nozzles:[.4]).map(Number).filter(v=>v>=.1&&v<=2).slice(0,12);
  n.materials=(Array.isArray(p.materials)?p.materials:[]).filter(id=>MATERIALS.some(m=>m.id===id));
  if(!n.materials.length)n.materials=["PLA"];
  n.defaultPower=clamp(Number(p.defaultPower)||150,1,5000);
  n.measurements={};
  Object.entries(p.measurements||starterMeasurements(n)).forEach(([id,m])=>{if(n.materials.includes(id))n.measurements[id]={watts:clamp(Number(m&&m.watts)||n.defaultPower,1,5000),source:Object.hasOwn(SOURCE_LABELS,m&&m.source)?m.source:"starter",sampleCount:clamp(Number(m&&m.sampleCount)||0,0,100000),method:String(m&&m.method||"").slice(0,40),updatedAt:m&&m.updatedAt||null,totalEnergyKwh:Math.max(0,Number(m&&m.totalEnergyKwh)||0),totalHours:Math.max(0,Number(m&&m.totalHours)||0)};});
  n.owned=p.owned===true;
  const canonical=DEFAULT_PRINTERS.find(item=>item.id===n.id);n.userModified=p.userModified===true;
  n.builtIn=!!canonical;n.compatibilityEvidence=canonical&&!n.userModified?clone(canonical.compatibilityEvidence):null;n.powerEvidence=canonical&&!n.userModified?clone(canonical.powerEvidence):null;
  return n;
}
function loadProfiles(){
  try{
    const current=localStorage.getItem(STORAGE_KEY),legacyEntry=!current&&LEGACY_STORAGE_KEYS.map(key=>({key,value:localStorage.getItem(key)})).find(item=>item.value),raw=current||(legacyEntry&&legacyEntry.value);
    const saved=JSON.parse(raw);
    if(Array.isArray(saved)&&saved.length){
      const normalized=saved.map(profile=>{
        const canonical=DEFAULT_PRINTERS.find(item=>item.id===profile.id);
        if(!canonical||profile.userModified===true)return normalizeProfile(profile);
        return normalizeProfile({...clone(canonical),owned:profile.owned===true,measurements:profile.measurements||starterMeasurements(canonical),userModified:false});
      });
      if(legacyEntry&&legacyEntry.key.endsWith("v2")&&normalized.every(p=>p.builtIn&&p.owned))normalized.forEach(p=>p.owned=false);
      const known=new Set(normalized.map(profile=>profile.id));
      DEFAULT_PRINTERS.filter(profile=>!known.has(profile.id)).forEach(profile=>normalized.push(normalizeProfile({...clone(profile),builtIn:true,owned:false,measurements:starterMeasurements(profile)})));
      try{localStorage.setItem(STORAGE_KEY,JSON.stringify(normalized));}catch(e){}return normalized;
    }
  }catch(e){}
  return defaultProfiles();
}
function saveProfiles(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(profiles));}catch(e){console.warn("Local profile storage is unavailable in this browser context.");}}
function getProfile(id){return profiles.find(p=>p.id===id);}
function measurementFor(profile,materialId){
  if(profile.measurements&&profile.measurements[materialId])return profile.measurements[materialId];
  return {watts:Math.round(profile.defaultPower*(MATERIAL_POWER_FACTOR[materialId]||1)),source:"starter"};
}
function recordJobMeasurement(profile,materialId,energyKwh,hours,method){
  if(!profile||!Number.isFinite(energyKwh)||energyKwh<=0||!Number.isFinite(hours)||hours<=0)return null;
  const previous=profile.measurements&&profile.measurements[materialId]||{},canAggregate=Number(previous.totalEnergyKwh)>0&&Number(previous.totalHours)>0;
  const totalEnergyKwh=(canAggregate?Number(previous.totalEnergyKwh):0)+energyKwh,totalHours=(canAggregate?Number(previous.totalHours):0)+hours;
  const measurement={watts:Number((totalEnergyKwh/totalHours*1000).toFixed(1)),source:"measured",sampleCount:(canAggregate?Number(previous.sampleCount)||1:0)+1,method,updatedAt:new Date().toISOString(),totalEnergyKwh,totalHours};
  profile.measurements=profile.measurements||{};profile.measurements[materialId]=measurement;return measurement;
}
function supported(profile,materialId){const material=MATERIALS.find(item=>item.id===materialId);return profile.materials.includes(materialId)||!!(material&&material.baseId&&profile.materials.includes(material.baseId));}
function ownedProfiles(){return profiles.filter(p=>p.owned);}

function renderMaterialOptions(selected=materialSelect.value||"ABS"){
  materialSelect.innerHTML="";
  const builtGroup=document.createElement("optgroup");builtGroup.label=tr("Material families");
  const customGroup=document.createElement("optgroup");customGroup.label=tr("My materials");
  MATERIALS.forEach(m=>{const o=document.createElement("option");o.value=m.id;o.textContent=m.name;(m.custom?customGroup:builtGroup).appendChild(o);});
  materialSelect.appendChild(builtGroup);if(customGroup.children.length)materialSelect.appendChild(customGroup);
  materialSelect.value=MATERIALS.some(m=>m.id===selected)?selected:"ABS";
}
renderMaterialOptions();

const dryerSelect=$("dryerProfile");
const dryerManufacturers=[...new Set(DRYER_PROFILES.filter(profile=>profile.id!=="custom").map(profile=>profile.manufacturer))].sort((a,b)=>a.localeCompare(b));
dryerManufacturers.forEach(manufacturer=>{const option=document.createElement("option");option.value=manufacturer;option.textContent=manufacturer;$("dryerManufacturer").appendChild(option);});
function renderDryerOptions(){
  const selected=dryerSelect.value||"custom",query=$("dryerSearch").value.trim().toLowerCase(),manufacturer=$("dryerManufacturer").value;dryerSelect.innerHTML="";
  const matches=DRYER_PROFILES.filter(profile=>profile.id==="custom"||((!manufacturer||profile.manufacturer===manufacturer)&&(!query||`${profile.manufacturer} ${profile.name}`.toLowerCase().includes(query))));
  const customDryer=matches.find(profile=>profile.id==="custom");if(customDryer){const option=document.createElement("option");option.value=customDryer.id;option.textContent=tr(customDryer.name);dryerSelect.appendChild(option);}
  dryerManufacturers.forEach(name=>{const items=matches.filter(profile=>profile.manufacturer===name);if(!items.length)return;const group=document.createElement("optgroup");group.label=name;items.forEach(profile=>{const option=document.createElement("option");option.value=profile.id;option.textContent=profile.name;group.appendChild(option);});dryerSelect.appendChild(group);});
  dryerSelect.value=matches.some(profile=>profile.id===selected)?selected:(matches.find(profile=>profile.id!=="custom")||customDryer||DRYER_PROFILES[0]).id;
}
renderDryerOptions();
$("dryerSearch").addEventListener("input",()=>{renderDryerOptions();syncDryerProfile();});
$("dryerManufacturer").addEventListener("change",()=>{renderDryerOptions();syncDryerProfile();});
function selectedDryer(){return DRYER_PROFILES.find(profile=>profile.id===dryerSelect.value)||DRYER_PROFILES[0];}
function syncDryerProfile(){
  const dryer=selectedDryer(),evidence=$("dryerEvidence");
  if(dryer.id!=="custom"){
    $("dryerPower").value=dryer.wattsPerChamber;
    $("dryerChambers").innerHTML=Array.from({length:dryer.chambers+1},(_,i)=>`<option value="${i}">${i}</option>`).join("");
    $("dryerChambers").value=String(Math.min(dryer.chambers,Math.max(0,Math.ceil((Number($("spools").value)||0)/dryer.spoolsPerChamber))));
  }
  evidence.innerHTML=`${escHtml(tr(dryer.evidence.note))} <a href="${escHtml(dryer.evidence.url)}" ${dryer.evidence.url.startsWith("http")?'target="_blank" rel="noopener"':""}>${escHtml(tr("Source"))}</a> · ${escHtml(dryer.evidence.reviewed)}`;
}
dryerSelect.addEventListener("change",syncDryerProfile);
$("spools").addEventListener("change",()=>{if(selectedDryer().id!=="custom")syncDryerProfile();});
syncDryerProfile();

let additionalMaterialPaths=[];
function materialOptionMarkup(selected){return MATERIALS.map(material=>`<option value="${escHtml(material.id)}" ${material.id===selected?"selected":""}>${escHtml(material.name)}</option>`).join("");}
function renderMaterialPaths(){
  const host=$("materialPaths");if(!host)return;
  host.innerHTML=additionalMaterialPaths.length?additionalMaterialPaths.map((path,index)=>`<article class="material-path" data-path-id="${escHtml(path.id)}">
    <div class="material-path-head"><strong>${escHtml(tr("Material path {count}",{count:index+2}))}</strong><button class="mini-button remove-material-path" type="button">${escHtml(tr("Remove"))}</button></div>
    <div class="three"><label>${escHtml(tr("Material"))}<select class="path-material">${materialOptionMarkup(path.materialId)}</select></label><label>${escHtml(tr("Allocated material (g)"))}<input class="path-grams" type="number" min="0" max="100000" step="any" value="${path.grams}"></label><label>${escHtml(tr("Spools"))}<input class="path-spools" type="number" min="0" max="8" value="${path.spools}"></label></div>
    <div class="two"><label>${escHtml(tr("Drying time (h)"))}<input class="path-dryer-hours" type="number" min="0" max="240" step="any" value="${path.dryerHours}"></label><div class="checks one"><label><input class="path-stored" type="checkbox" ${path.storedDry?"checked":""}> ${escHtml(tr("Stored dry"))}</label><label><input class="path-wet" type="checkbox" ${path.wet?"checked":""}> ${escHtml(tr("Clearly wet"))}</label></div></div>
  </article>`).join(""):`<p class="empty-state">${escHtml(tr("Single-material job. Add another path only when the project actually uses it."))}</p>`;
}
function readAdditionalMaterialPaths(){
  return [...$("materialPaths").querySelectorAll(".material-path")].map(card=>({id:card.dataset.pathId,materialId:card.querySelector(".path-material").value,grams:Number(card.querySelector(".path-grams").value)||0,spools:Number(card.querySelector(".path-spools").value)||0,dryerHours:Number(card.querySelector(".path-dryer-hours").value)||0,storedDry:card.querySelector(".path-stored").checked,wet:card.querySelector(".path-wet").checked}));
}
$("addMaterialPath").addEventListener("click",()=>{additionalMaterialPaths=readAdditionalMaterialPaths();if(additionalMaterialPaths.length>=7)return;additionalMaterialPaths.push({id:`path-${Date.now().toString(36)}`,materialId:MATERIALS.find(material=>material.id!==materialSelect.value)?.id||materialSelect.value,grams:0,spools:1,dryerHours:0,storedDry:true,wet:false});renderMaterialPaths();});
$("materialPaths").addEventListener("click",event=>{const button=event.target.closest(".remove-material-path");if(!button)return;const id=button.closest(".material-path").dataset.pathId;additionalMaterialPaths=readAdditionalMaterialPaths().filter(path=>path.id!==id);renderMaterialPaths();});
$("materialPaths").addEventListener("change",()=>{additionalMaterialPaths=readAdditionalMaterialPaths();});
renderMaterialPaths();

function renderCustomMaterialList(){
  const host=$("customMaterialList");host.innerHTML=customMaterials.length?`<h3>${escHtml(tr("Saved local materials"))}</h3>${customMaterials.map(material=>`<article data-material-id="${escHtml(material.id)}"><span><strong>${escHtml(material.name)}</strong><small>${escHtml(material.baseId)} · ${material.nozzle.join("–")}°C</small></span><button class="mini-button delete-custom-material" type="button">${escHtml(tr("Delete"))}</button></article>`).join("")}`:`<p class="empty-state">${escHtml(tr("No custom materials yet."))}</p>`;
}
function fillMaterialProfileDefaults(){
  const base=MATERIALS.find(material=>material.id===$("customMaterialBase").value&&!material.custom)||MATERIALS.find(material=>material.id==="PLA");if(!base)return;
  $("customMaterialNozzleMin").value=base.nozzle[0];$("customMaterialNozzleMax").value=base.nozzle[1];$("customMaterialBedMin").value=base.bed[0];$("customMaterialBedMax").value=base.bed[1];$("customMaterialDry").value=base.dry;$("customMaterialEnclosure").checked=!!base.enclosure;
}
$("customMaterialBase").innerHTML=MATERIALS.filter(material=>!material.custom).map(material=>`<option value="${escHtml(material.id)}">${escHtml(material.name)}</option>`).join("");
$("customMaterialBase").addEventListener("change",fillMaterialProfileDefaults);fillMaterialProfileDefaults();
let materialReturnFocus=null;
$("manageMaterials").addEventListener("click",()=>{materialReturnFocus=document.activeElement;renderCustomMaterialList();$("materialDialog").showModal();});
document.querySelectorAll(".close-material-dialog").forEach(button=>button.addEventListener("click",()=>$("materialDialog").close()));
$("materialDialog").addEventListener("close",()=>{const target=materialReturnFocus&&materialReturnFocus.isConnected?materialReturnFocus:$("manageMaterials");target?.focus();materialReturnFocus=null;});
$("materialForm").addEventListener("submit",event=>{
  event.preventDefault();const api=window.PrintWattMaterialProfiles;
  const profile=api.normalize({name:$("customMaterialName").value,baseId:$("customMaterialBase").value,nozzleMin:$("customMaterialNozzleMin").value,nozzleMax:$("customMaterialNozzleMax").value,bedMin:$("customMaterialBedMin").value,bedMax:$("customMaterialBedMax").value,dry:$("customMaterialDry").value,enclosure:$("customMaterialEnclosure").checked},MATERIALS.filter(material=>!material.custom));
  if(!profile){$("materialProfileStatus").textContent=tr("Enter a profile name and valid temperature ranges.");return;}
  customMaterials.push(profile);MATERIALS.push(profile);api.save(localStorage,customMaterials);renderMaterialOptions(profile.id);setupDialogOptions();renderMaterialPaths();renderCustomMaterialList();renderProfiles();syncMaterialEvidence();$("customMaterialName").value="";$("materialProfileStatus").textContent=tr("Material profile saved locally.");
});
$("customMaterialList").addEventListener("click",event=>{
  const button=event.target.closest(".delete-custom-material");if(!button)return;const id=button.closest("article").dataset.materialId,material=MATERIALS.find(item=>item.id===id);if(!material||!confirm(tr("Delete {material}?",{material:material.name})))return;
  const fallback=material.baseId||"PLA";customMaterials=customMaterials.filter(item=>item.id!==id);const index=MATERIALS.findIndex(item=>item.id===id);if(index>=0)MATERIALS.splice(index,1);profiles.forEach(profile=>{profile.materials=profile.materials.filter(mid=>mid!==id);delete profile.measurements[id];if(!profile.materials.length)profile.materials=["PLA"];});additionalMaterialPaths=readAdditionalMaterialPaths().map(path=>path.materialId===id?{...path,materialId:fallback}:path);window.PrintWattMaterialProfiles.save(localStorage,customMaterials);saveProfiles();renderMaterialOptions(materialSelect.value===id?fallback:materialSelect.value);setupDialogOptions();renderMaterialPaths();renderCustomMaterialList();renderProfiles();syncMaterialEvidence();
});

function profileCard(profile){
  const m=measurementFor(profile,materialSelect.value);
  const support=supported(profile,materialSelect.value);
  const sourceOptions=Object.entries(SOURCE_LABELS).map(([id,label])=>`<option value="${id}" ${m.source===id?"selected":""}>${escHtml(tr(label))}</option>`).join("");
  const evidence=profile.compatibilityEvidence?`<p class="profile-evidence">${escHtml(tr(profile.compatibilityEvidence.note))} <a href="${escHtml(profile.compatibilityEvidence.url)}" target="_blank" rel="noopener">${escHtml(tr("Manufacturer source"))}</a> · ${escHtml(profile.compatibilityEvidence.reviewed)}</p>`:profile.userModified?`<p class="profile-evidence local-modified">${escHtml(tr("Modified locally — manufacturer evidence no longer applies to this profile."))}</p>`:"";
  const bodyId=`printer-profile-${profile.id.replace(/[^a-zA-Z0-9_-]/g,"-")}`;
  return `<article class="printer ${profile.owned?"active":"collapsed"}" data-id="${escHtml(profile.id)}">
    <div class="top">
      <label class="printer-owned-toggle">
        <input class="owned" type="checkbox" ${profile.owned?"checked":""} aria-label="${escHtml(tr("Own {printer}",{printer:profile.name}))}" aria-expanded="${profile.owned}" aria-controls="${escHtml(bodyId)}">
        <span class="printer-title"><strong>${escHtml(profile.name)}</strong><small>${escHtml(profile.manufacturer)} · ${profile.volume.join(" × ")} mm · ${escHtml(tr(profile.enclosure?"enclosed":"open"))}</small></span>
      </label>
      <span class="printer-card-state">${escHtml(tr(profile.owned?"Owned — settings expanded":"Check to add"))}</span>
    </div>
    <div id="${escHtml(bodyId)}" class="profile-card-body" ${profile.owned?"":"hidden"}>
      <div class="profile-card-actions"><button class="mini-button edit-profile" type="button">${escHtml(tr("Edit profile"))}</button></div>
      <div class="compatibility ${support?"ok":"bad"}">${escHtml(tr(support?"{material} is listed as supported":"{material} is not listed in this profile",{material:materialSelect.value}))}</div>
      <div class="power-editor">
        <label><span>${escHtml(tr("Power with {material} (W)",{material:materialSelect.value}))}</span><input class="printerPower" type="number" min="1" max="5000" step="any" value="${m.watts}"></label>
        <label><span>${escHtml(tr("Source"))}</span><select class="printerSource">${sourceOptions}</select></label>
      </div>${evidence}
    </div>
  </article>`;
}
function renderProfiles(){
  const previous=selectedPrinter.value;
  const previousManufacturer=printerManufacturer.value;
  const manufacturers=[...new Set(profiles.map(profile=>profile.manufacturer||"Custom"))].sort((a,b)=>a.localeCompare(b));
  printerManufacturer.innerHTML=`<option value="">${escHtml(tr("All manufacturers"))}</option>${manufacturers.map(name=>`<option value="${escHtml(name)}">${escHtml(name)}</option>`).join("")}`;
  if(manufacturers.includes(previousManufacturer))printerManufacturer.value=previousManufacturer;
  const query=printerSearch.value.trim().toLocaleLowerCase(),manufacturer=printerManufacturer.value;
  const visible=profiles.filter(profile=>(!manufacturer||profile.manufacturer===manufacturer)&&(!query||`${profile.manufacturer} ${profile.name}`.toLocaleLowerCase().includes(query)));
  printerGrid.innerHTML=visible.length?visible.map(profileCard).join(""):`<p class="empty-state">${escHtml(tr("No printers match this search."))}</p>`;
  $("printerCount").textContent=tr("Showing {visible} of {total} printer profiles.",{visible:visible.length,total:profiles.length});
  selectedPrinter.innerHTML=ownedProfiles().map(p=>`<option value="${escHtml(p.id)}">${escHtml(p.name)}</option>`).join("");
  if([...selectedPrinter.options].some(o=>o.value===previous))selectedPrinter.value=previous;
  else if([...selectedPrinter.options].some(o=>o.value==="kobra-3-max"))selectedPrinter.value="kobra-3-max";
  else if(selectedPrinter.options.length)selectedPrinter.selectedIndex=0;
  const onboarding=$("printerOnboarding");
  if(onboarding){const ownedCount=ownedProfiles().length;onboarding.textContent=ownedCount?tr("Owned printers available for this job: {count}. Use the open catalogue below to add or remove printers.",{count:ownedCount}):tr("Start by checking at least one printer you own, or add your own profile.");onboarding.classList.toggle("attention",!ownedCount);}
  const catalog=document.querySelector(".printer-catalog");if(catalog&&!ownedProfiles().length)catalog.open=true;
  syncPower();
}
function syncPower(){
  const profile=getProfile(selectedPrinter.value);
  if(!profile){$("selectedProfileStatus").innerHTML=`<span class='status-bad'>${escHtml(tr("Select at least one owned printer."))}</span>`;return;}
  const m=measurementFor(profile,materialSelect.value);
  $("avgPower").value=m.watts;
  $("powerSource").value=m.source;
  const support=supported(profile,materialSelect.value);
  const measuredJobs=m.sampleCount?tr(m.sampleCount===1?"1 measured job":"{count} measured jobs",{count:m.sampleCount}):"";
  $("measurementNote").textContent=`${profile.name} + ${materialSelect.value}: ${m.watts} W · ${sourceLabel(m.source)}${measuredJobs?` · ${measuredJobs}`:""}.`;
  $("selectedProfileStatus").innerHTML=`<span class="source-badge source-${escHtml(m.source)}">${escHtml(sourceLabel(m.source))}</span><small>${escHtml(tr(support?"Material listed as supported":"Material compatibility needs checking"))}</small>`;
  const nozzleOptions=[.2,.25,.4,.6,.8];
  const current=Number($("nozzle").value);
  $("nozzle").innerHTML=nozzleOptions.map(n=>`<option value="${n}" ${n===current?"selected":""} ${profile.nozzles.includes(n)?"":"disabled"}>${n}${profile.nozzles.includes(n)?"":` — ${escHtml(tr("not in profile"))}`}</option>`).join("");
  if(!profile.nozzles.includes(current))$("nozzle").value=String(profile.nozzles[0]||.4);
}
renderProfiles();
syncMaterialEvidence();

printerGrid.addEventListener("change",e=>{
  const card=e.target.closest(".printer");if(!card)return;
  const p=getProfile(card.dataset.id);if(!p)return;
  if(e.target.classList.contains("owned")){p.owned=e.target.checked;saveProfiles();renderProfiles();const checkbox=printerGrid.querySelector(`.printer[data-id="${CSS.escape(p.id)}"] .owned`);if(checkbox)checkbox.focus();return;}
  if(e.target.classList.contains("printerPower")||e.target.classList.contains("printerSource")){
    const watts=clamp(Number(card.querySelector(".printerPower").value)||p.defaultPower,1,5000);
    const source=card.querySelector(".printerSource").value;
    p.measurements[materialSelect.value]={watts,source};saveProfiles();
    if(p.id===selectedPrinter.value)syncPower();
  }
});
printerGrid.addEventListener("click",e=>{if(e.target.classList.contains("edit-profile"))openProfileDialog(e.target.closest(".printer").dataset.id,e.target);});
selectedPrinter.addEventListener("change",syncPower);
materialSelect.addEventListener("change",()=>{renderProfiles();syncTemperatureDefaults();syncMaterialEvidence();renderMaterialPaths();});
printerSearch.addEventListener("input",renderProfiles);
printerManufacturer.addEventListener("change",renderProfiles);

function syncMaterialEvidence(){
  const material=MATERIALS.find(item=>item.id===materialSelect.value),host=$("materialEvidence");if(!material||!host)return;
  const evidence=material.evidence||{};
  host.innerHTML=material.custom?`${escHtml(tr(evidence.note||"User-defined local filament profile. Verify the exact manufacturer data sheet."))} <a href="methodology.html#material-data">${escHtml(tr("Method and limits"))}</a> · ${escHtml(evidence.reviewed||"")}`:`${escHtml(tr("Starter heuristic — not a material certification."))} ${escHtml(tr(evidence.basis||"Verify the exact filament data sheet."))} <a href="${escHtml(evidence.url||"methodology.html#material-data")}">${escHtml(tr("Method and limits"))}</a> · ${escHtml(evidence.reviewed||"")}`;
}

function syncTemperatureDefaults(){
  const m=MATERIALS.find(x=>x.id===materialSelect.value);if(!m)return;
  $("nozzleTemp").value=Math.round((m.nozzle[0]+m.nozzle[1])/2);
  $("bedTemp").value=Math.round((m.bed[0]+m.bed[1])/2);
}

$("saveMeasurement").addEventListener("click",()=>{
  const p=getProfile(selectedPrinter.value);if(!p)return;
  p.measurements[materialSelect.value]={watts:clamp(Number($("avgPower").value)||p.defaultPower,1,5000),source:$("powerSource").value,sampleCount:$("powerSource").value==="measured"?1:0,method:"manual-average-power",updatedAt:new Date().toISOString(),totalEnergyKwh:0,totalHours:0};
  saveProfiles();renderProfiles();selectedPrinter.value=p.id;syncPower();
  $("measurementNote").textContent=tr("Power measurement saved locally for this printer and material.");
});

$("calculatePower").addEventListener("click",()=>{
  const energy=Number($("meterEnergy").value),hours=Number($("meterHours").value),status=$("meterStatus");
  if(!Number.isFinite(energy)||energy<=0||!Number.isFinite(hours)||hours<=0){status.textContent=tr("Enter positive meter energy and duration values.");return;}
  const watts=energy/hours*1000;if(watts<1||watts>5000){status.textContent=tr("The calculated average power is outside the supported 1–5000 W range.");return;}
  const p=getProfile(selectedPrinter.value),measurement=p?recordJobMeasurement(p,materialSelect.value,energy,hours,"wall-meter-job-energy"):null;if(p)saveProfiles();
  $("avgPower").value=(measurement?measurement.watts:watts).toFixed(1);$("powerSource").value="measured";$("printHours").value=hours;
  const count=measurement?measurement.sampleCount:1,jobs=tr(count===1?"1 measured job":"{count} measured jobs",{count});
  status.textContent=tr("Calculated {watts} W average; the saved profile now uses {average} W based on {jobs}.",{watts:watts.toFixed(1),average:measurement?measurement.watts:watts.toFixed(1),jobs});
});

function setupDialogOptions(){
  $("profileNozzles").innerHTML=[.25,.4,.6,.8].map(n=>`<label><input type="checkbox" value="${n}"> ${n} mm</label>`).join("");
  $("profileMaterials").innerHTML=MATERIALS.map(m=>`<label><input type="checkbox" value="${m.id}"> ${m.name}</label>`).join("");
}
setupDialogOptions();
let printerReturnFocus=null,actualReturnFocus=null;
function openProfileDialog(id=null,trigger=document.activeElement){
  printerReturnFocus=trigger;
  const p=id?getProfile(id):null;
  $("profileId").value=p?p.id:"";
  $("profileDialogTitle").textContent=p?"Edit printer":"Add a printer";
  $("profileName").value=p?p.name:"";
  $("profileX").value=p?p.volume[0]:220;$("profileY").value=p?p.volume[1]:220;$("profileZ").value=p?p.volume[2]:250;
  $("profilePower").value=p?p.defaultPower:150;$("profileEnclosure").checked=p?p.enclosure:false;
  [...$("profileNozzles").querySelectorAll("input")].forEach(i=>i.checked=p?p.nozzles.includes(Number(i.value)):Number(i.value)===.4);
  [...$("profileMaterials").querySelectorAll("input")].forEach(i=>i.checked=p?p.materials.includes(i.value):["PLA","PETG","TPU"].includes(i.value));
  $("deleteProfile").classList.toggle("hidden",!p||p.builtIn);
  $("printerDialog").showModal();
}
$("addPrinter").addEventListener("click",event=>openProfileDialog(null,event.currentTarget));
document.querySelectorAll(".close-dialog").forEach(button=>button.addEventListener("click",()=>$("printerDialog").close()));
$("printerDialog").addEventListener("close",()=>{const target=printerReturnFocus&&printerReturnFocus.isConnected?printerReturnFocus:$("addPrinter");printerReturnFocus=null;setTimeout(()=>target?.focus(),0);});
$("printerForm").addEventListener("submit",e=>{
  e.preventDefault();
  const id=$("profileId").value;
  const nozzles=[...$("profileNozzles").querySelectorAll("input:checked")].map(i=>Number(i.value));
  const materials=[...$("profileMaterials").querySelectorAll("input:checked")].map(i=>i.value);
  if(!nozzles.length||!materials.length){alert(tr("Select at least one nozzle and one material."));return;}
  const values={name:$("profileName").value.trim(),volume:[+$("profileX").value,+$("profileY").value,+$("profileZ").value],enclosure:$("profileEnclosure").checked,
    defaultPower:+$("profilePower").value,nozzles,materials};
  if(id){
    const p=getProfile(id);Object.assign(p,values,{size:sizeClass(values.volume),userModified:p.builtIn||p.userModified,compatibilityEvidence:null,powerEvidence:null});
    materials.forEach(mid=>{if(!p.measurements[mid])p.measurements[mid]={watts:Math.round(values.defaultPower*(MATERIAL_POWER_FACTOR[mid]||1)),source:"starter"};});
  }else{
    const p={id:"custom-"+Date.now(),...values,size:sizeClass(values.volume),builtIn:false,owned:true,measurements:{}};
    p.measurements=starterMeasurements(p);profiles.push(p);
  }
  saveProfiles();$("printerDialog").close();renderProfiles();
});
$("deleteProfile").addEventListener("click",()=>{
  const id=$("profileId").value;const p=getProfile(id);if(!p||p.builtIn)return;
  if(confirm(tr("Delete {printer}?",{printer:p.name}))){profiles=profiles.filter(x=>x.id!==id);saveProfiles();$("printerDialog").close();renderProfiles();}
});
$("resetProfiles").addEventListener("click",()=>{
  if(confirm(tr("Reset all local printer profiles and measurements?"))){profiles=defaultProfiles();saveProfiles();renderProfiles();}
});

$("exportMeasurements").addEventListener("click",()=>{
  const exchange=window.PrintWattMeasurementExchange,status=$("measurementExchangeStatus");if(!exchange)return;
  const payload=exchange.exportProfiles(profiles),blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),anchor=document.createElement("a");
  anchor.href=url;anchor.download="printwatt-measurements-v1.json";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  status.textContent=tr("Exported {count} measured record(s).",{count:payload.records.length});
});
$("importMeasurements").addEventListener("change",async event=>{
  const input=event.currentTarget,file=input.files&&input.files[0],status=$("measurementExchangeStatus"),exchange=window.PrintWattMeasurementExchange;if(!file||!exchange)return;
  try{
    if(file.size>exchange.limits.MAX_IMPORT_BYTES)throw new Error("Measurement file exceeds the 1 MB safety limit.");
    const payload=exchange.parseText(await file.text());let imported=0,skipped=payload.rejected||0;
    for(const record of payload.records){
      const profile=getProfile(record.printerId);if(!profile||!profile.materials.includes(record.materialId)){skipped++;continue;}
      const existing=profile.measurements&&profile.measurements[record.materialId];if(existing&&existing.source==="measured"){skipped++;continue;}
      profile.measurements=profile.measurements||{};profile.measurements[record.materialId]={...record};imported++;
    }
    saveProfiles();renderProfiles();status.textContent=tr("Imported {imported} community record(s); skipped {skipped} unmatched or locally measured record(s).",{imported,skipped});
  }catch(error){status.textContent=tr(error.message||"Measurement file could not be imported.");}
  finally{input.value="";}
});

function getState(){
  const spools=+$("spools").value,dryerHours=+$("dryerHours").value;
  const chambers=(spools<=0||dryerHours<=0)?0:+$("dryerChambers").value;
  additionalMaterialPaths=readAdditionalMaterialPaths();const primaryMaterial=MATERIALS.find(m=>m.id===materialSelect.value),extraGrams=additionalMaterialPaths.reduce((sum,path)=>sum+path.grams,0);
  const materialPaths=window.PrintWattMaterialPaths.normalize([{id:"primary",materialId:primaryMaterial.id,grams:Math.max(0,+$("filamentUsed").value-extraGrams),spools,dryerHours,storedDry:$("storedDry").checked,wet:$("actuallyWet").checked},...additionalMaterialPaths],MATERIALS);
  return {part:$("partType").value,x:+$("sizeX").value,y:+$("sizeY").value,z:+$("sizeZ").value,heat:$("heatExposure").value,
    fine:$("fineDetail").checked,strength:$("strength").checked,uv:$("uv").checked,flex:$("flexible").checked,flame:$("flame").checked,chemical:$("chemical").checked,
    jobName:$("jobName").value.trim(),material:primaryMaterial,materialPaths,dryer:selectedDryer(),dryerHours,dryerPower:+$("dryerPower").value,spools,dryerSpoolsPerChamber:selectedDryer().spoolsPerChamber||1,dryerMaxChambers:selectedDryer().chambers||2,
    chambers,storedDry:$("storedDry").checked,wet:$("actuallyWet").checked,printer:getProfile(selectedPrinter.value),printers:ownedProfiles(),
    nozzle:+$("nozzle").value,layer:+$("layerHeight").value,walls:+$("walls").value,infill:+$("infill").value,nozzleTemp:+$("nozzleTemp").value,
    bedTemp:+$("bedTemp").value,supports:$("supports").checked,raft:$("raft").checked,brim:$("brim").checked,adaptive:$("adaptive").checked,
    printHours:+$("printHours").value,avgPower:+$("avgPower").value,powerSource:$("powerSource").value,grams:+$("filamentUsed").value,price:+$("energyPrice").value,currency:$("currency").value};
}
function fits(profile,s){return PrintWattAdvisorCore.fits(profile,s);}
function materialAllowed(m,s){return PrintWattAdvisorCore.materialAllowed(m,s);}
function printerCompatible(p,m,s){return PrintWattAdvisorCore.printerCompatible(p,m,s);}
function bestMaterial(s){return PrintWattAdvisorCore.bestMaterial(s,MATERIALS);}
function powerData(printer,material,s){if(printer.id===s.printer.id&&material.id===s.material.id)return {watts:s.avgPower,source:s.powerSource};return measurementFor(printer,material.id);}
function bestPrinter(s,material){return PrintWattAdvisorCore.bestPrinter(s,material);}
function buildPlans(s){return PrintWattAdvisorCore.buildPlans(s,{materials:MATERIALS,blocked:isSuggestionBlocked});}
function estimatePlan(s,p){return PrintWattAdvisorCore.estimatePlan(s,p);}
function diffList(current,p){return PrintWattAdvisorCore.diffList(current,p).map(x=>{
  if(x.key==="dryer-chambers")return tr("Active dryer chambers: {from} → {to}",{from:current.chambers,to:p.chambers});
  if(x.key==="walls")return tr("Walls: {from} → {to}",{from:current.walls,to:p.walls});
  if(x.key==="brim")return tr("Remove brim after an adhesion test");
  return tr(x.text);
});}
function confidenceLabel(p){
  if(p.key==="current")return sourceLabel(p.powerSource)||tr("Entered data");
  if(p.key==="safe"||p.key==="same")return tr("High-confidence rules");
  return tr("Experimental estimate");
}
function evidenceForConfidence(confidence){
  const map={"Hard rule":"User data + explicit rule","High confidence":"Rule-based estimate","Likely":"General FDM practice","Experimental":"Cautious estimate","Check manually":"Manufacturer documentation required"};
  return tr(map[confidence]||"Cautious estimate");
}
function rec(title,text,confidence,tags=[],evidence=null,meta={}){
  return {title:tr(title),text:tr(text),confidence:tr(confidence),evidence:evidence?tr(evidence):evidenceForConfidence(confidence),tags:tags.map(tr),
    key:meta.key||String(title).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,""),dismissible:meta.dismissible!==false,
    why:tr(meta.why||text),risk:tr(meta.risk||PrintWattAdvisorCore.risks.default)};
}
function analyze(s,plans){return PrintWattAdvisorCore.analyze(s,plans,{blocked:isSuggestionBlocked,makeRec:rec});}
function recHtml(r){
  const reasons=["Quality is more important","The material is required or already chosen","The suggested printer is unavailable","A specific colour or finish is required","I do not want to change the nozzle","I already tested and rejected this","Other reason"];
  const dismiss=r.dismissible?`<div class="dismiss-row"><label><span class="visually-hidden">${escHtml(tr("Select a reason"))}</span><select class="dismiss-reason">${reasons.map(x=>`<option value="${escHtml(x)}">${escHtml(tr(x))}</option>`).join("")}</select></label><button class="mini-button dismiss-suggestion" type="button" data-key="${escHtml(r.key)}">${escHtml(tr("Don't suggest this again"))}</button></div>`:`<p class="hard-rule-note">${escHtml(tr("This is a hard safety or compatibility rule and cannot be dismissed."))}</p>`;
  return `<article class="rec" data-rec-key="${escHtml(r.key)}"><div class="rec-head"><h4>${escHtml(r.title)}</h4><span class="confidence">${escHtml(r.confidence)}</span></div><p>${escHtml(r.text)}</p>
    <details class="rec-detail"><summary>${escHtml(tr("Why this suggestion?"))}</summary><p>${escHtml(r.why)}</p></details>
    <details class="rec-detail risk-detail"><summary>${escHtml(tr("What can go wrong?"))}</summary><p>${escHtml(r.risk)}</p></details>
    <div class="evidence-line"><strong>${escHtml(tr("Evidence:"))}</strong> ${escHtml(r.evidence)}</div><div class="tags">${r.tags.map(t=>`<span>${escHtml(t)}</span>`).join("")}</div>${dismiss}</article>`;
}
function estimateDisplay(plan,value,unit,digits=2){if(plan.key==="current")return `${value.toFixed(digits)} ${unit}`;const margin=plan.key==="maximum"?.2:.15;return `${(value*(1-margin)).toFixed(digits)}–${(value*(1+margin)).toFixed(digits)} ${unit}`;}
function renderPlans(plans,s){
  const current=plans[0];
  $("variantCards").innerHTML=plans.map(p=>{
    const diffs=diffList(current,p);
    const saving=p.key==="current"?tr("Baseline"):`${Math.max(0,p.savings).toFixed(2)} kWh ${tr("potential saving")}`;
    return `<article class="variant-card variant-${p.key}" data-plan-key="${p.key}"><div class="variant-top"><div><span class="variant-label">${escHtml(tr(p.label))}</span><h3>${escHtml(p.material.name)} · ${escHtml(p.printer.name)}</h3></div><span class="source-badge source-${p.powerSource}">${confidenceLabel(p)}</span></div>
      <p>${escHtml(tr(p.description))}</p><div class="variant-metrics"><div><small>${escHtml(tr("Energy"))}</small><strong>${estimateDisplay(p,p.total,"kWh")}</strong></div><div><small>${escHtml(tr("Time"))}</small><strong>${estimateDisplay(p,p.hours,"h")}</strong></div><div><small>${escHtml(tr("Material"))}</small><strong>${estimateDisplay(p,p.grams,"g",0)}</strong></div></div>
      <div class="saving-line">${saving}</div><ul>${(diffs.length?diffs:[tr("No setting changed")]).map(d=>`<li>${escHtml(d)}</li>`).join("")}</ul><button class="button apply-plan" type="button" data-plan-key="${p.key}">${escHtml(tr("Mark this plan as applied"))}</button></article>`;
  }).join("");
  const rows=[
    [tr("Material"),...plans.map(p=>p.material.name)],
    [tr("Printer"),...plans.map(p=>escHtml(p.printer.name))],
    [tr("Nozzle / layer"),...plans.map(p=>`${p.nozzle} / ${p.layer.toFixed(2)} mm`)],
    [tr("Infill"),...plans.map(p=>`${p.infill}%`)],
    [tr("Drying"),...plans.map(p=>`${p.dryerHours} h · ${p.chambers} ${tr(p.chambers===1?"chamber":"chambers")}`)],
    [tr("Average power"),...plans.map(p=>`${p.power} W (${sourceLabel(p.powerSource)||tr("derived")})`)],
    [tr("Estimated time"),...plans.map(p=>estimateDisplay(p,p.hours,"h"))],
    [tr("Estimated material"),...plans.map(p=>estimateDisplay(p,p.grams,"g",0))],
    [tr("Total energy"),...plans.map(p=>estimateDisplay(p,p.total,"kWh"))],
    [tr("Cost"),...plans.map(p=>estimateDisplay(p,p.cost,escHtml(s.currency==="OTHER"?tr("your currency"):s.currency)))]
  ];
  $("variantTable").innerHTML=`<caption>${escHtml(tr("Comparison of the current and alternative print plans"))}</caption><thead><tr><th scope="col">${tr("Parameter")}</th>${plans.map(p=>`<th scope="col">${escHtml(tr(p.label))}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>i?`<td>${v}</td>`:`<th scope="row">${v}</th>`).join("")}</tr>`).join("")}</tbody>`;
}

function renderDismissedSummary(){
  const host=$("dismissedSummary");if(!host)return;const entries=Object.entries(advisorPreferences.blocked||{});
  host.classList.toggle("hidden",!entries.length);
  if(!entries.length){host.innerHTML="";return;}
  host.innerHTML=`<div><strong>${escHtml(tr("Dismissed suggestions"))}</strong><div class="dismissed-list">${entries.map(([key,v])=>`<span>${escHtml(key)} · ${escHtml(tr(v.reason||"Other reason"))}<button type="button" class="restore-suggestion" data-key="${escHtml(key)}">${escHtml(tr("Restore"))}</button></span>`).join("")}</div></div><button class="mini-button" id="resetDismissed" type="button">${escHtml(tr("Reset all"))}</button>`;
}
function rerunAfterPreferenceChange(message){renderDismissedSummary();const status=$("advisorPreferenceStatus");if(status)status.textContent=message;$("auditForm").requestSubmit();}
$("results").addEventListener("click",e=>{
  const applied=e.target.closest(".apply-plan");if(applied){recordAppliedPlan(applied.dataset.planKey);return;}
  const dismiss=e.target.closest(".dismiss-suggestion");if(dismiss){const card=dismiss.closest(".rec"),select=card.querySelector(".dismiss-reason");blockSuggestion(dismiss.dataset.key,select.value);rerunAfterPreferenceChange(tr("The analysis was recalculated after dismissing this suggestion."));return;}
  const restore=e.target.closest(".restore-suggestion");if(restore){restoreSuggestion(restore.dataset.key);rerunAfterPreferenceChange(tr("The suggestion was restored and the analysis was recalculated."));return;}
  if(e.target.id==="resetDismissed"){resetAdvisorPreferences();rerunAfterPreferenceChange(tr("All dismissed suggestions were restored."));}
});
renderDismissedSummary();
renderHistory();
$("exportHistory").addEventListener("click",downloadHistory);
$("exportCalibrationCsv").addEventListener("click",downloadCalibrationCsv);
$("clearHistory").addEventListener("click",()=>{if(confirm(tr("Clear the local applied-plan history?"))){appliedHistory=[];saveHistory();renderHistory();$("historyStatus").textContent=tr("Applied-plan history cleared.");}});
$("historyList").addEventListener("click",e=>{const button=e.target.closest(".add-actual-result");if(!button)return;const entry=appliedHistory.find(item=>item.id===button.dataset.entryId);if(!entry)return;actualReturnFocus=button;const actual=entry.actual||{};$("actualEntryId").value=entry.id;$("actualPlanSummary").textContent=`${entry.planLabel} · ${entry.printer} · ${tr("planned")} ${Number(entry.appliedEnergy).toFixed(2)} kWh`;$("actualPrintEnergy").value=actual.printEnergy??Number(entry.plannedPrintEnergy||entry.appliedEnergy||0).toFixed(3);$("actualDryEnergy").value=actual.dryEnergy??Number(entry.plannedDryEnergy||0).toFixed(3);$("actualHours").value=actual.hours??Number(entry.plannedHours||0).toFixed(2);$("actualGrams").value=actual.grams??Number(entry.plannedGrams||0).toFixed(1);$("actualOutcome").value=actual.outcome||"success";$("actualResultDialog").showModal();});
$("actualResultDialog").addEventListener("close",()=>{const replacement=document.querySelector(`.add-actual-result[data-entry-id="${CSS.escape($("actualEntryId").value)}"]`),target=actualReturnFocus&&actualReturnFocus.isConnected?actualReturnFocus:replacement;target?.focus();actualReturnFocus=null;});
$("historyList").addEventListener("click",e=>{const button=e.target.closest(".delete-history-entry");if(!button)return;const entry=appliedHistory.find(item=>item.id===button.dataset.entryId);if(!entry||!confirm(tr("Delete this history entry?")))return;appliedHistory=appliedHistory.filter(item=>item.id!==entry.id);saveHistory();renderHistory();$("historyStatus").textContent=tr("History entry deleted.");});
document.querySelectorAll(".close-actual-dialog").forEach(button=>button.addEventListener("click",()=>$("actualResultDialog").close()));
$("actualResultForm").addEventListener("submit",e=>{
  e.preventDefault();if(!e.currentTarget.checkValidity()){e.currentTarget.reportValidity();return;}
  const entry=appliedHistory.find(item=>item.id===$("actualEntryId").value);if(!entry)return;
  entry.actual={printEnergy:+$("actualPrintEnergy").value,dryEnergy:+$("actualDryEnergy").value,hours:+$("actualHours").value,grams:+$("actualGrams").value,outcome:$("actualOutcome").value,recordedAt:new Date().toISOString()};
  saveHistory();renderHistory();$("actualResultDialog").close();$("historyStatus").textContent=tr("Measured result saved. Projected and actual values remain separate.");
});

try{
  const savedCurrency=localStorage.getItem("printwatt-currency-set-v1");
  $("currency").value=["EUR","PLN","USD","GBP","OTHER"].includes(savedCurrency)?savedCurrency:(navigator.language||"").toLowerCase().startsWith("pl")?"PLN":"EUR";
}catch(e){$("currency").value=(navigator.language||"").toLowerCase().startsWith("pl")?"PLN":"EUR";}
$("currency").addEventListener("change",()=>{try{localStorage.setItem("printwatt-currency-set-v1",$("currency").value);}catch(e){}});

$("auditForm").addEventListener("submit",e=>{
  e.preventDefault();const form=e.currentTarget,status=$("formStatus");status.textContent="";
  if(!form.checkValidity()){status.textContent=tr("Complete the highlighted required fields with valid values.");form.reportValidity();return;}
  const s=getState();if(!s.printer){status.textContent=tr("Select at least one printer you own.");$("printerOnboarding").scrollIntoView({behavior:"smooth",block:"center"});return;}
  if(!Object.values(s).filter(v=>typeof v==="number").every(Number.isFinite)){status.textContent=tr("All numeric values must be finite numbers.");return;}
  const plans=buildPlans(s).map(p=>estimatePlan(s,p));const result=analyze(s,plans);
  lastAudit={version:"0.9.2-beta.1",createdAt:new Date().toISOString(),state:s,plans,result};
  renderPlans(plans,s);$("rules").innerHTML=result.rules.map(recHtml).join("");$("suggestions").innerHTML=result.ideas.map(recHtml).join("");
  $("keepList").innerHTML=`<ul>${result.keep.map(x=>`<li>${escHtml(tr(x))}</li>`).join("")}</ul>`;renderDismissedSummary();$("results").classList.remove("hidden");
  window.dispatchEvent(new CustomEvent("printwatt:audit",{detail:lastAudit}));
  $("results").scrollIntoView({behavior:"smooth",block:"start"});
});

$("loadExample").addEventListener("click",()=>{
  $("partType").value="decorative";$("sizeX").value=70;$("sizeY").value=60;$("sizeZ").value=160;$("heatExposure").value="low";
  $("fineDetail").checked=true;$("strength").checked=false;$("uv").checked=false;$("flexible").checked=false;$("flame").checked=false;$("chemical").checked=false;
  materialSelect.value="ABS";const examplePrinter=getProfile("kobra-3-max");if(examplePrinter)examplePrinter.owned=true;saveProfiles();renderProfiles();if([...selectedPrinter.options].some(o=>o.value==="kobra-3-max"))selectedPrinter.value="kobra-3-max";syncPower();
  $("nozzle").value="0.4";$("layerHeight").value="0.12";$("walls").value=3;$("infill").value=25;$("nozzleTemp").value=245;$("bedTemp").value=100;
  $("supports").checked=true;$("raft").checked=false;$("adaptive").checked=false;$("printHours").value=9.7;$("filamentUsed").value=180;
  $("dryerHours").value=4;$("dryerChambers").value=2;$("spools").value=1;$("storedDry").checked=true;$("actuallyWet").checked=false;
});


function compactStateForSharing(s){
  return {
    jobName:s.jobName,part:s.part,x:s.x,y:s.y,z:s.z,heat:s.heat,fine:s.fine,strength:s.strength,uv:s.uv,flex:s.flex,flame:s.flame,chemical:s.chemical,
    material:s.material.id,materialPaths:s.materialPaths.slice(1).map(path=>({materialId:path.material.id,grams:path.grams,spools:path.spools,dryerHours:path.dryerHours,storedDry:path.storedDry,wet:path.wet})),dryerProfile:s.dryer&&s.dryer.id,dryerHours:s.dryerHours,dryerPower:s.dryerPower,spools:s.spools,chambers:s.chambers,storedDry:s.storedDry,wet:s.wet,
    nozzle:s.nozzle,layer:s.layer,walls:s.walls,infill:s.infill,nozzleTemp:s.nozzleTemp,bedTemp:s.bedTemp,supports:s.supports,raft:s.raft,brim:s.brim,adaptive:s.adaptive,
    printHours:s.printHours,grams:s.grams,avgPower:s.avgPower,powerSource:s.powerSource,price:s.price,currency:s.currency,
    printer:{id:s.printer.id,name:s.printer.name,volume:s.printer.volume,enclosure:s.printer.enclosure,nozzles:s.printer.nozzles,materials:s.printer.materials,
      defaultPower:s.printer.defaultPower,measurement:{watts:s.avgPower,source:s.powerSource}}
  };
}
function upsertSharedPrinter(snapshot,materialId){
  if(!snapshot)return null;
  snapshot={...snapshot,name:String(snapshot.name||"Shared printer").replace(/[<>]/g,"").slice(0,80)};
  let profile=profiles.find(p=>p.id===String(snapshot.id||""));
  const sharedWatts=clamp(Number(snapshot.measurement&&snapshot.measurement.watts)||Number(snapshot.defaultPower)||150,1,5000);
  if(!profile){
    if(!confirm(tr("This shared link includes the printer profile {printer} and a community power value of {watts} W. Add them to your local library?",{printer:snapshot.name||"Shared printer",watts:sharedWatts})))return null;
    const safeId="shared-"+String(snapshot.name||"printer").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"")+"-"+Date.now().toString(36);
    profile=normalizeProfile({id:safeId,name:snapshot.name||"Shared printer",volume:snapshot.volume||[220,220,250],enclosure:!!snapshot.enclosure,
      nozzles:snapshot.nozzles||[.4],materials:snapshot.materials||[materialId],defaultPower:snapshot.defaultPower||150,builtIn:false,owned:true,measurements:{[materialId]:{watts:sharedWatts,source:"community",sampleCount:0,method:"shared-link",updatedAt:new Date().toISOString()}}});
    profiles.push(profile);
  }else if(!profile.owned){
    if(!confirm(tr("This shared configuration uses {printer}. Mark this existing local profile as owned?",{printer:profile.name})))return null;
    profile.owned=true;
  }
  saveProfiles();renderProfiles();return profile.id;
}
function setChecked(id,value){const el=$(id);if(el)el.checked=!!value;}
function setValue(id,value){const el=$(id);if(el&&value!==undefined&&value!==null)el.value=String(value);}
function setBounded(id,value,min,max){const n=Number(value);if(Number.isFinite(n))setValue(id,clamp(n,min,max));}
function applySharedConfiguration(c){
  if(!c||typeof c!=="object")throw new Error("Invalid shared configuration.");
  if(["decorative","prototype","enclosure","mechanical","outdoor","heat","flexible","lamp","electrical"].includes(c.part))setValue("partType",c.part);
  if(typeof c.jobName==="string")setValue("jobName",c.jobName.replace(/[<>]/g,"").slice(0,80));
  setBounded("sizeX",c.x,1,2000);setBounded("sizeY",c.y,1,2000);setBounded("sizeZ",c.z,1,2000);if(["low","medium","high"].includes(c.heat))setValue("heatExposure",c.heat);
  setChecked("fineDetail",c.fine);setChecked("strength",c.strength);setChecked("uv",c.uv);setChecked("flexible",c.flex);setChecked("flame",c.flame);setChecked("chemical",c.chemical);
  if(c.material&&MATERIALS.some(m=>m.id===c.material))materialSelect.value=c.material;
  if(Array.isArray(c.materialPaths)){additionalMaterialPaths=c.materialPaths.slice(0,7).filter(path=>MATERIALS.some(material=>material.id===path.materialId)).map((path,index)=>({id:`shared-${index+1}`,materialId:path.materialId,grams:clamp(Number(path.grams)||0,0,100000),spools:clamp(Number(path.spools)||0,0,8),dryerHours:clamp(Number(path.dryerHours)||0,0,240),storedDry:path.storedDry===true,wet:path.wet===true}));renderMaterialPaths();}
  const sharedMaterialId=MATERIALS.some(m=>m.id===c.material)?c.material:materialSelect.value;
  const sharedPrinterId=upsertSharedPrinter(c.printer,sharedMaterialId);if(c.printer&&!sharedPrinterId)throw new Error("Shared printer profile was not accepted.");
  renderProfiles();if(sharedPrinterId){selectedPrinter.value=sharedPrinterId;syncPower();}
  if(c.dryerProfile&&DRYER_PROFILES.some(d=>d.id===c.dryerProfile)){setValue("dryerProfile",c.dryerProfile);syncDryerProfile();}setBounded("dryerHours",c.dryerHours,0,240);setBounded("dryerPower",c.dryerPower,0,5000);setBounded("spools",c.spools,0,8);setBounded("dryerChambers",c.chambers,0,selectedDryer().chambers||2);
  setChecked("storedDry",c.storedDry);setChecked("actuallyWet",c.wet);
  setBounded("nozzle",c.nozzle,.1,2);setBounded("layerHeight",c.layer,.01,1);setBounded("walls",c.walls,1,12);setBounded("infill",c.infill,0,100);
  setBounded("nozzleTemp",c.nozzleTemp,120,400);setBounded("bedTemp",c.bedTemp,0,160);setChecked("supports",c.supports);setChecked("raft",c.raft);setChecked("brim",c.brim);setChecked("adaptive",c.adaptive);
  setBounded("printHours",c.printHours,.01,10000);setBounded("filamentUsed",c.grams,0,100000);setBounded("energyPrice",c.price,0,10000);if(["EUR","PLN","USD","GBP","OTHER"].includes(c.currency))setValue("currency",c.currency);
  syncPower();setBounded("avgPower",c.avgPower,1,5000);if(Object.hasOwn(SOURCE_LABELS,c.powerSource))setValue("powerSource",c.powerSource);
}
window.PrintWattApp={
  getState,
  getLastAudit:()=>lastAudit,
  compactStateForSharing:()=>compactStateForSharing(getState()),
  applySharedConfiguration,
  requestAnalysis:()=>$("auditForm").requestSubmit(),
  setImportedMaterialPaths:ids=>{const unique=[...new Set((ids||[]).filter(id=>MATERIALS.some(material=>material.id===id)))];if(!unique.length)return;materialSelect.value=unique[0];additionalMaterialPaths=unique.slice(1,8).map((materialId,index)=>({id:`imported-${index+1}`,materialId,grams:0,spools:1,dryerHours:0,storedDry:true,wet:false}));renderMaterialPaths();renderProfiles();syncTemperatureDefaults();syncMaterialEvidence();},
  auditConfiguration:c=>{applySharedConfiguration(c);const s=getState(),plans=buildPlans(s).map(p=>estimatePlan(s,p));return {state:s,plans,result:analyze(s,plans)};},
  clearDismissed:()=>{resetAdvisorPreferences();renderDismissedSummary();},
  getDismissed:()=>clone(advisorPreferences.blocked||{})
};
