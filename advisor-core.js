(function(global){
  "use strict";
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const pathsApi=typeof module!=="undefined"&&module.exports?require("./material-paths.js"):global.PrintWattMaterialPaths;
  const FACTOR={PLA:.72,PVB:.75,PETG:.84,TPU:.82,ABS:1,ASA:1.03,"ABS-GF":1.05,"ABS-FR":1.07,"PC-ABS":1.1,PA:1.08,"PA-CF":1.12,"PET-CF":1.08};
  const sourceConfidence={measured:4,manufacturer:3,community:2,starter:1};
  const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
  const isBlocked=(options,key)=>typeof options.blocked==="function"?options.blocked(key):!!(options.blocked&&options.blocked.has(key));
  function profilePower(profile,materialId){
    const watts=!profile.userModified&&profile.powerEvidence?.averages?.[materialId];
    if(Number.isFinite(watts)&&watts>0)return {watts,source:"manufacturer",method:"published-average"};
    return {watts:Math.round((Number(profile.defaultPower)||150)*(FACTOR[materialId]||1)),source:"starter"};
  }
  function measurementFor(profile,materialId){
    if(profile.measurements&&profile.measurements[materialId])return profile.measurements[materialId];
    return profilePower(profile,materialId);
  }
  function supported(profile,materialId){return !!profile&&Array.isArray(profile.materials)&&profile.materials.includes(materialId);}
  function fits(profile,s){
    if(!profile)return false;const dims=[s.x,s.y,s.z];const perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
    return perms.some(a=>dims[a[0]]<=profile.volume[0]&&dims[a[1]]<=profile.volume[1]&&dims[a[2]]<=profile.volume[2]);
  }
  function materialAllowed(m,s){
    const family=m.baseId||m.id;
    if(s.flame&&!m.flame)return false;if(s.flex&&family!=="TPU")return false;
    if(s.uv&&!["ASA","PETG","PA","PA-CF","PET-CF"].includes(family))return false;
    if(s.heat==="high"&&!["PC-ABS","PA","PA-CF","PET-CF"].includes(family))return false;
    if(s.heat==="medium"&&["PLA","PVB","TPU"].includes(family))return false;
    return (m.ok[s.part]||0)>=.4;
  }
  function printerCompatible(p,m,s){return fits(p,s)&&(supported(p,m.id)||(m.baseId&&supported(p,m.baseId)))&&(!m.enclosure||p.enclosure);}
  function printerCompatibleWithPaths(p,m,s){
    if(!printerCompatible(p,m,s))return false;const paths=Array.isArray(s.materialPaths)?s.materialPaths:[];
    // The candidate material replaces the first path, never the secondary ones.
    return paths.slice(1).every(path=>path.material&&printerCompatible(p,path.material,s));
  }
  function bestMaterial(s,materials){
    // No claim that a different filament will feed through this accessory.
    if(s.feeder)return s.material;
    if(Array.isArray(s.materialPaths)&&s.materialPaths.length>1)return s.material;
    if(s.strength||s.flame||s.chemical||s.part==="electrical")return s.material;
    return materials.filter(m=>materialAllowed(m,s)).sort((a,b)=>a.energy-b.energy)[0]||s.material;
  }
  function isHighConfidenceMaterialSwap(s,target){
    const noSpecial=!s.strength&&!s.uv&&!s.flex&&!s.flame&&!s.chemical&&s.heat==="low"&&s.part!=="electrical";
    return target.id!==s.material.id&&noSpecial&&["decorative","prototype","lamp"].includes(s.part);
  }
  function powerData(printer,material,s){
    if(printer.id===s.printer.id&&material.id===s.material.id)return {watts:s.avgPower,source:s.powerSource};
    if(material.baseId&&!(printer.measurements&&printer.measurements[material.id]))return measurementFor(printer,material.baseId);
    return measurementFor(printer,material.id);
  }
  function projectPowerData(printer,material,s){
    // A single whole-job reading includes ALL paths and replaces their weighted average.
    if(s.feeder?.mode==="included")return {watts:s.feeder.watts,source:s.feeder.source==="community"?"community":"combined"};
    const paths=Array.isArray(s.materialPaths)?s.materialPaths.filter(path=>path.material&&(Number(path.grams)||0)>0):[];
    if(paths.length<=1)return powerData(printer,material,s);const total=paths.reduce((sum,path)=>sum+Number(path.grams),0);
    const records=paths.map(path=>({grams:Number(path.grams),data:powerData(printer,path.material,s)}));
    return {watts:records.reduce((sum,record)=>sum+record.data.watts*record.grams/total,0),source:records.map(record=>record.data.source).sort((a,b)=>(sourceConfidence[a]||0)-(sourceConfidence[b]||0))[0]||"starter"};
  }
  function bestPrinter(s,material){
    if(s.feeder)return s.printer;
    const candidates=s.printers.filter(p=>printerCompatibleWithPaths(p,material,s)&&p.nozzles.includes(s.nozzle));
    return candidates.sort((a,b)=>{const pa=projectPowerData(a,material,s).watts,pb=projectPowerData(b,material,s).watts;return (pa+(a.size||1)*4)-(pb+(b.size||1)*4);})[0]||s.printer;
  }
  function normalizedChambers(s){if(s.spools<=0||s.dryerHours<=0)return 0;return clamp(Number(s.chambers)||0,0,Number(s.dryerMaxChambers)||2);}
  function basePlan(s){return {key:"current",label:"Current plan",description:"Exactly as entered",material:s.material,printer:s.printer,nozzle:s.nozzle,layer:s.layer,walls:Number(s.walls)||3,brim:!!s.brim,infill:s.infill,adaptive:s.adaptive,supportFraction:s.supports?1:0,raft:s.raft,dryerHours:s.spools>0?s.dryerHours:0,chambers:normalizedChambers(s),confidence:s.powerSource};}
  const conservativeLayer=s=>Number((s.fine?Math.min(s.nozzle*.45,.2):Math.min(s.nozzle*.6,.28)).toFixed(2));
  const maximumLayer=(s,nozzle)=>Number((s.fine?Math.min(nozzle*.5,.24):Math.min(nozzle*.7,.32)).toFixed(2));
  function safeInfill(s){if(s.strength)return s.infill;if(["decorative","prototype","lamp"].includes(s.part))return Math.min(s.infill,12);return Math.min(s.infill,18);}
  function maxInfill(s){if(s.strength)return s.infill;if(["decorative","prototype","lamp"].includes(s.part))return Math.min(s.infill,8);return Math.min(s.infill,15);}
  function safeWalls(s){const walls=Number(s.walls)||3;return s.strength?walls:Math.min(walls,3);}
  function maxWalls(s){const walls=Number(s.walls)||3;return s.strength?walls:Math.min(walls,2);}
  function suggestedChambers(s){if(s.spools<=0||s.dryerHours<=0)return 0;return Math.min(Number(s.dryerMaxChambers)||2,Math.max(1,Math.ceil(s.spools/(Number(s.dryerSpoolsPerChamber)||1))));}
  function buildPlans(s,options={}){
    const materials=options.materials||global.MATERIALS||[];const current=basePlan(s);let bestM=bestMaterial(s,materials);
    if(isBlocked(options,"material"))bestM=s.material;
    const safeM=(!isBlocked(options,"material")&&isHighConfidenceMaterialSwap(s,bestM)&&printerCompatible(s.printer,bestM,s))?bestM:s.material;
    const chooseExperimentalPrinter=material=>isBlocked(options,"printer")?s.printer:bestPrinter(s,material);
    const chooseMeasuredPrinter=material=>{
      const target=chooseExperimentalPrinter(material);if(target.id===s.printer.id)return target;
      const currentPower=projectPowerData(s.printer,s.material,s),targetPower=projectPowerData(target,material,s);
      return currentPower.source==="measured"&&targetPower.source==="measured"&&targetPower.watts<currentPower.watts?target:s.printer;
    };
    const safe={...current,key:"safe",label:"Safe optimisation",description:"Only high-confidence changes",material:safeM,printer:chooseMeasuredPrinter(safeM),
      layer:isBlocked(options,"layer")?s.layer:Math.max(s.layer,conservativeLayer(s)),walls:isBlocked(options,"walls")?s.walls:safeWalls(s),infill:isBlocked(options,"infill")?s.infill:safeInfill(s),
      chambers:isBlocked(options,"dryer-chambers")?normalizedChambers(s):suggestedChambers(s),confidence:"high"};
    const same={...safe,key:"same",label:"Keep current material",description:`Keep current material: ${s.material.name}`,material:s.material,printer:chooseMeasuredPrinter(s.material),confidence:"high"};
    if(bestM.id!==s.material.id&&!printerCompatible(chooseExperimentalPrinter(bestM),bestM,s))bestM=s.material;
    const maxPrinter=chooseExperimentalPrinter(bestM);let maxNozzle=s.nozzle;
    if(!isBlocked(options,"nozzle")&&!s.fine&&s.nozzle<.6&&maxPrinter.nozzles.includes(.6))maxNozzle=.6;
    const maximum={...current,key:"maximum",label:"Maximum potential",description:"Includes testable Smart Suggestions",material:bestM,printer:maxPrinter,nozzle:maxNozzle,
      layer:isBlocked(options,"layer")?s.layer:Math.max(s.layer,maximumLayer(s,maxNozzle)),infill:isBlocked(options,"infill")?s.infill:maxInfill(s),
      walls:isBlocked(options,"walls")?s.walls:maxWalls(s),brim:isBlocked(options,"brim")?s.brim:false,
      adaptive:isBlocked(options,"adaptive")?s.adaptive:(s.fine?true:s.adaptive),supportFraction:isBlocked(options,"supports")?(s.supports?1:0):(s.supports?.65:0),
      raft:isBlocked(options,"raft")?s.raft:false,skipDryPaths:!isBlocked(options,"drying"),
      dryerHours:!isBlocked(options,"drying")&&s.storedDry&&!s.wet?0:current.dryerHours,
      chambers:isBlocked(options,"dryer-chambers")?normalizedChambers(s):suggestedChambers(s),confidence:"experimental"};
    if(!maximum.dryerHours)maximum.chambers=0;
    return [current,safe,same,maximum];
  }
  function estimatePlan(s,p){
    let timeFactor=1;if(p.key!=="current"){
      timeFactor*=clamp(Math.pow(s.layer/p.layer,.78),.38,1.3);timeFactor*=clamp(Math.pow(s.nozzle/p.nozzle,.45),.62,1.2);
      timeFactor*=clamp(.72+.28*((p.infill+5)/(s.infill+5)),.72,1.18);if(s.supports)timeFactor*=1-.12*(1-p.supportFraction);
      timeFactor*=clamp(.82+.18*(p.walls/(Number(s.walls)||3)),.82,1.12);if(s.brim&&!p.brim)timeFactor*=.98;
      if(s.raft&&!p.raft)timeFactor*=.95;if(!s.adaptive&&p.adaptive)timeFactor*=.91;
    }
    let gramFactor=1;if(p.key!=="current"){
      gramFactor*=clamp(.65+.35*((p.infill+5)/(s.infill+5)),.65,1.15);gramFactor*=clamp(.78+.22*(p.walls/(Number(s.walls)||3)),.78,1.12);if(s.brim&&!p.brim)gramFactor*=.98;if(s.supports)gramFactor*=1-.1*(1-p.supportFraction);if(s.raft&&!p.raft)gramFactor*=.93;
    }
    const hours=s.printHours*timeFactor,grams=s.grams*gramFactor,pd=projectPowerData(p.printer,p.material,s);
    const drying=plan=>s.dryerPower/1000*plan.dryerHours*plan.chambers;
    const extraDryEnergy=pathsApi.extraDryEnergy(s,p);
    // Separately timed pre-drying is a fixed load for all four alternatives.
    // The combined meter mode already includes the feeder in printEnergy.
    const feederEnergy=s.feeder?.mode==="separate"?s.feeder.watts*s.feeder.hours/1000:0;
    const standaloneDryEnergy=drying(p)+extraDryEnergy;
    const printEnergy=pd.watts/1000*hours,dryEnergy=standaloneDryEnergy+feederEnergy,total=printEnergy+dryEnergy;
    const baselineDry=drying(basePlan(s))+pathsApi.extraDryEnergy(s)+feederEnergy;
    const baseline=projectPowerData(s.printer,s.material,s).watts/1000*s.printHours+baselineDry;
    return {...p,hours,grams,power:pd.watts,powerSource:pd.source,printEnergy,dryEnergy,standaloneDryEnergy,extraDryEnergy,feederEnergy,total,cost:total*s.price,savings:baseline-total};
  }
  function diffList(current,p){
    const d=[];if(p.material.id!==current.material.id)d.push({key:"material",text:`${current.material.name} → ${p.material.name}`});
    if(p.printer.id!==current.printer.id)d.push({key:"printer",text:`${current.printer.name} → ${p.printer.name}`});
    if(p.nozzle!==current.nozzle)d.push({key:"nozzle",text:`nozzle ${current.nozzle} → ${p.nozzle} mm`});
    if(p.layer!==current.layer)d.push({key:"layer",text:`layer ${current.layer} → ${p.layer} mm`});
    if(p.infill!==current.infill)d.push({key:"infill",text:`infill ${current.infill}% → ${p.infill}%`});
    if(p.walls!==current.walls)d.push({key:"walls",text:`walls ${current.walls} → ${p.walls}`});
    if(current.brim&&!p.brim)d.push({key:"brim",text:"remove brim after adhesion test"});
    if(p.adaptive!==current.adaptive&&p.adaptive)d.push({key:"adaptive",text:"adaptive layers on"});
    if(p.supportFraction<current.supportFraction)d.push({key:"supports",text:"review and reduce supports"});
    if(current.raft&&!p.raft)d.push({key:"raft",text:"remove raft after adhesion test"});
    if(p.dryerHours!==current.dryerHours)d.push({key:"drying",text:`drying ${current.dryerHours} h → ${p.dryerHours} h`});
    else if(p.extraDryEnergy<current.extraDryEnergy)d.push({key:"drying",text:"Review drying for additional material paths"});
    if(p.chambers!==current.chambers)d.push({key:"dryer-chambers",text:`${current.chambers} → ${p.chambers} dryer chamber`});return d;
  }
  const risks={
    material:"The substitute may lose heat, UV, chemical, impact, flame or finishing properties that were not fully described.",
    printer:"A different printer may need another calibration, surface, nozzle, enclosure or quality profile and may be unavailable for this job.",
    layer:"Thicker layers can reduce fine detail, make slopes more visible and change dimensional accuracy.",
    infill:"Too little infill can weaken the part or leave top surfaces poorly supported.",
    walls:"Fewer walls can reduce strength, impact resistance, sealing and thread reliability.",
    brim:"Removing a useful brim can cause corner lift or first-layer failure.",
    "dryer-chambers":"A single chamber may be unsuitable when the dryer airflow or spool load requires another chamber.",
    adaptive:"Layer transitions can create visible bands, and slicer-generated changes still need previewing.",
    supports:"Removing the wrong support can cause sagging, failed bridges or damaged surfaces.",
    raft:"Removing a necessary raft can cause first-layer or warping failure.",
    drying:"Skipping drying when the filament is actually wet can cause bubbles, stringing, weak layers and a failed print.",
    nozzle:"A larger nozzle can lose small details, alter holes and exceed the hot end's reliable volumetric flow.",
    "nozzle-temperature":"A poor temperature change can cause weak bonding, under-extrusion, oozing or material degradation.",
    "bed-temperature":"A poor bed-temperature change can cause warping, detachment or excessive adhesion.",
    default:"Any estimated optimisation can change quality, strength or reliability. Re-slice, preview and test before a long print."
  };
  function defaultRec(title,text,confidence,tags,evidence,meta){return {title,text,confidence,tags,evidence,...meta};}
  function analyze(s,plans,options={}){
    const make=options.makeRec||defaultRec;const rules=[],ideas=[],keep=[];const [current,safe,same,maximum]=plans;
    const R=(bucket,key,title,text,confidence,tags=[],meta={})=>{
      const hard=confidence==="Hard rule"||meta.dismissible===false;const rec=make(title,text,confidence,tags,meta.evidence||null,{key,id:key||slug(title),dismissible:!hard,why:meta.why||text,risk:meta.risk||risks[key]||risks.default});bucket.push(rec);
    };
    if(!fits(s.printer,s))R(rules,"fit","The model does not fit the selected printer","Change orientation or choose a printer with a sufficient build volume.","Hard rule",["fit","required"],{why:`The entered model envelope is ${s.x} × ${s.y} × ${s.z} mm, while ${s.printer.name} is ${s.printer.volume.join(" × ")} mm.`});
    if(!s.printer.nozzles.includes(s.nozzle))R(rules,"nozzle-support","Check nozzle availability","The selected nozzle is missing from this printer profile. Verify the setup before comparing plans.","Hard rule",["compatibility"]);
    if(s.wet&&(!s.dryerHours||!s.spools||!s.chambers))R(rules,"wet-material","Check moisture before printing",s.feeder?"The feeder energy entry does not confirm that wet filament is dry. Check the spool, temperature and time before printing.":"The primary filament is marked as wet, but no active drying cycle is planned.","Hard rule",["dryer"]);
    if(!supported(s.printer,s.material.id)&&!(s.material.baseId&&supported(s.printer,s.material.baseId)))R(rules,"material-support","Material is not listed for the selected printer",`${s.material.name} is not enabled in the local ${s.printer.name} profile. Confirm hot-end, bed, enclosure and manufacturer limits.`,"Hard rule",["compatibility"]);
    if(s.material.enclosure&&!s.printer.enclosure)R(rules,"enclosure","Use a suitable enclosure or another printer",`${s.material.name} commonly benefits from an enclosure. Failure prevention matters more than a small heater saving.`,"Hard rule",["failure prevention"],{risk:"Printing a warp-prone material without suitable thermal control can cause delamination, warping or a complete failure."});
    if(!materialAllowed(s.material,s))R(rules,"material-suitability","Review material suitability",`${s.material.name} conflicts with at least one selected functional requirement. Energy optimisation should not continue until the material choice is validated.`,"Hard rule",["safety","function"]);
    if(s.chemical)R(rules,"chemical-verification","Verify compatibility with the exact chemical","A generic material family is not enough to confirm chemical resistance. Check the filament maker's data for the exact chemical, concentration, temperature and exposure time.","Hard rule",["manufacturer data","chemical"]);
    if(s.flame||s.part==="electrical")R(rules,"safety-certification","Verify the exact grade and safety requirements","A material name such as ABS-FR does not by itself prove a fire rating, electrical suitability or compliance in the final printed geometry.","Hard rule",["manufacturer data","safety"]);
    if(s.nozzleTemp>s.material.nozzle[1])R(rules,"nozzle-temperature-high","The nozzle temperature is above the starter range",`The entered ${s.nozzleTemp}°C is above the ${s.material.nozzle[0]}–${s.material.nozzle[1]}°C starter range. Check the exact filament data sheet.`,"High confidence",["temperature","profile"],{risk:risks["nozzle-temperature"]});
    if(s.nozzleTemp<s.material.nozzle[0])R(rules,"nozzle-temperature-low","The nozzle temperature is below the starter range",`The entered ${s.nozzleTemp}°C is below the ${s.material.nozzle[0]}–${s.material.nozzle[1]}°C starter range. Check flow and layer bonding.`,"High confidence",["temperature","profile"],{risk:risks["nozzle-temperature"]});
    if(s.bedTemp>s.material.bed[1])R(rules,"bed-temperature-high","The bed temperature is above the starter range",`The entered ${s.bedTemp}°C is above the ${s.material.bed[0]}–${s.material.bed[1]}°C starter range. Confirm the plate and filament profile.`,"High confidence",["temperature","adhesion"],{risk:risks["bed-temperature"]});
    if(s.material.bed[0]>0&&s.bedTemp<s.material.bed[0])R(rules,"bed-temperature-low","The bed temperature is below the starter range",`The entered ${s.bedTemp}°C is below the ${s.material.bed[0]}–${s.material.bed[1]}°C starter range. Verify first-layer adhesion.`,"High confidence",["temperature","adhesion"],{risk:risks["bed-temperature"]});
    if(s.dryerHours>0&&s.spools===0)R(rules,"dryer-empty","Turn off empty drying","Drying time was entered with zero spools. Empty chambers add energy without drying benefit.","High confidence",["dryer","free"],{dismissible:false});
    if(s.dryerHours>0&&s.spools>s.chambers*(Number(s.dryerSpoolsPerChamber)||1))R(rules,"dryer-capacity","Verify dryer capacity","There are more spools than the active chambers are rated to hold. Confirm the dryer's rated spool capacity and airflow before starting.","Hard rule",["dryer","manufacturer data"]);
    const paths=Array.isArray(s.materialPaths)?s.materialPaths:[];
    if(paths.length>1){
      const allocated=paths.reduce((sum,path)=>sum+(Number(path.grams)||0),0);
      if(paths.some(path=>(Number(path.grams)||0)<=0))R(rules,"material-path-empty","Allocate filament to every material path","Every selected material path needs a positive filament allocation before the result can be treated as a complete project model.","Hard rule",["multi-material","input"]);
      if(allocated>Number(s.grams)+.01)R(rules,"material-path-allocation","Review material-path allocation",`The material paths allocate ${allocated.toFixed(1)} g, more than the entered ${Number(s.grams).toFixed(1)} g total.`,"Hard rule",["multi-material","input"]);
      paths.forEach((path,index)=>{
        const label=path.material&&path.material.name||`path ${index+1}`,key=`material-path-${index+1}`;
        if(!index||!path.material)return; // Primary material was checked above.
        if(path.dryerHours>0&&(!path.spools||path.spools>(s.dryerMaxChambers||2)*(s.dryerSpoolsPerChamber||1)))R(rules,`${key}-capacity`,"Verify dryer capacity","Check the spool count for each additional drying cycle against the dryer capacity.","Hard rule",["multi-material","dryer"]);
        if(!supported(s.printer,path.material.id)&&!(path.material.baseId&&supported(s.printer,path.material.baseId)))R(rules,`${key}-support`,"A material path is not listed for the selected printer",`${label} is not enabled in the local ${s.printer.name} profile. Confirm the exact hot-end, nozzle and thermal limits.`,"Hard rule",["multi-material","compatibility"]);
        if(path.material.enclosure&&!s.printer.enclosure)R(rules,`${key}-enclosure`,"A material path needs suitable thermal control",`${label} commonly benefits from an enclosure. Validate the complete multi-material job before printing.`,"Hard rule",["multi-material","failure prevention"]);
        if(!materialAllowed(path.material,s))R(rules,`${key}-suitability`,"Review every material path",`${label} conflicts with at least one selected functional requirement.`,"Hard rule",["multi-material","safety"]);
        if(path.wet&&path.dryerHours<=0)R(rules,`${key}-drying`,"Do not skip drying a wet material path",s.feeder?"The feeder energy entry does not confirm that wet filament is dry. Check the spool, temperature and time before printing.":`${label} is marked as wet but has no drying time.`,"Hard rule",["multi-material","dryer"]);
      });
      keep.push("Multi-material paths share one print time; compatibility and drying demand are checked for every entered path. Allocated filament mass is used only as a planning proxy for each path's share of machine time.");
    }

    const safeDiff=diffList(current,safe);
    if(safe.material.id!==current.material.id)R(rules,"material",`Use ${safe.material.name} instead of ${current.material.name}`,"The part is indoor, non-structural and has no special heat, UV, flexibility, chemical or flame requirement.","High confidence",["material","less heat"],{why:`The selected use is ${s.part}, heat exposure is ${s.heat}, and no special functional requirement blocks the lower-demand material.`});
    if(safe.printer.id!==current.printer.id)R(rules,"printer",`Use ${safe.printer.name}`,`The model fits and ${safe.material.name} is supported by the profile. Its saved power profile is lower than the current plan.`,"High confidence",["smaller or lower-power printer"],{why:`The model envelope fits ${safe.printer.volume.join(" × ")} mm and its ${measurementFor(safe.printer,safe.material.id).watts} W profile is below the current ${s.avgPower} W.`});
    if(safe.layer>current.layer)R(rules,"layer",`Increase layer height to ${safe.layer.toFixed(2)} mm`,"The conservative limit respects the selected nozzle and fine-detail setting while reducing the number of layers.","High confidence",["time","layers"],{why:`The current ${current.layer.toFixed(2)} mm layer is below a conservative ${safe.layer.toFixed(2)} mm limit for a ${s.nozzle} mm nozzle.`});
    if(safe.infill<current.infill)R(rules,"infill",`Reduce infill to about ${safe.infill}%`,"The selected part is not structural. Keep enough support under top surfaces and verify the slicer preview.","High confidence",["material","time"],{why:`The part is marked ${s.part}, structural strength is off, and the entered infill is ${current.infill}%.`});
    if(safe.walls<current.walls)R(rules,"walls","Reduce wall count","The selected part is not structural. Verify top surfaces, threads, impact loads and sealing before applying the change.","High confidence",["material","time"]);
    if(safe.chambers<current.chambers)R(rules,"dryer-chambers","Use one dryer chamber","The selected number of spools does not require both independently controlled chambers.","High confidence",["dryer","free"],{why:`You entered ${s.spools} spool(s) and ${s.chambers} active chambers.`});
    if(!safeDiff.length&&!rules.some(rule=>!rule.dismissible))R(rules,"no-forced-change","No automatic high-confidence change found","The current plan passes the present hard-rule set. The experimental advisor may still find opportunities below.","High confidence",["no forced change"],{dismissible:false,risk:"No change is being requested."});

    const safeKeys=new Set(safeDiff.map(x=>x.key));
    diffList(current,maximum).filter(x=>!safeKeys.has(x.key)).forEach(change=>{
      if(change.key==="material")R(ideas,"material",`Consider ${maximum.material.name} as an alternative`,"The material meets the selected rule set and could reduce heating or drying demand, but the functional trade-offs require confirmation.","Experimental",[change.text]);
      else if(change.key==="printer")R(ideas,"printer",`Consider ${maximum.printer.name}`,"The model fits and the local profile suggests a lower-energy route, but re-slicing and availability still matter.","Experimental",[change.text]);
      else if(change.key==="adaptive")R(ideas,"adaptive","Enable adaptive layers","Use fine layers only on curved or detailed regions and thicker layers on simple walls.","Likely",[change.text]);
      else if(change.key==="supports")R(ideas,"supports","Re-orient or paint supports manually","The maximum-saving variant assumes a modest support reduction, not complete removal. Validate overhangs and surface requirements.","Experimental",[change.text]);
      else if(change.key==="raft")R(ideas,"raft","Try printing without the raft","Use a clean plate, correct Z-offset or smaller brim first. Keep the raft when it is the reliable solution.","Experimental",[change.text]);
      else if(change.key==="brim")R(ideas,"brim","Try a smaller or no brim","Only remove the brim after confirming first-layer adhesion and warp resistance on this geometry.","Experimental",[change.text]);
      else if(change.key==="walls")R(ideas,"walls","Review the wall count","The maximum-saving variant lowers walls only for a non-structural part. Re-slice and test strength, sealing and threads.","Experimental",[change.text]);
      else if(change.key==="drying")R(ideas,"drying","Verify moisture before drying","The filament is marked as sealed and no wet-filament symptoms were selected. Inspect extrusion or humidity before skipping the cycle.","Experimental",[change.text]);
      else if(change.key==="nozzle")R(ideas,"nozzle","Consider the larger nozzle already listed in the printer profile","The part does not require fine detail. Re-slice the model and check walls, holes and volumetric flow.","Experimental",[change.text]);
    });
    if(!isBlocked(options,"nozzle-temperature"))R(ideas,"nozzle-temperature","Run a temperature tower","Find the lowest reliable nozzle temperature that preserves flow and layer bonding. The advisor does not automatically subtract an untested temperature reduction.","Experimental",["calibration","quality check"],{risk:risks["nozzle-temperature"]});
    if(!isBlocked(options,"bed-temperature"))R(ideas,"bed-temperature","Test a lower bed holding temperature","Some material and plate combinations need the highest bed temperature only for initial adhesion. Large warp-prone parts may not allow this.","Experimental",["bed","adhesion"],{risk:risks["bed-temperature"]});

    if(s.strength)keep.push("Structural strength is selected, so the advisor does not aggressively reduce infill, walls or material class.");
    if(s.flame||s.part==="electrical")keep.push("Electrical or flame-related requirements block automatic lower-specification material substitutions.");
    if(s.fine)keep.push("Fine visible detail prevents an automatic jump to a very large nozzle.");
    if(s.heat!=="low")keep.push("Heat exposure prevents low-temperature materials from being selected merely because they use less energy.");
    if(s.chemical)keep.push("Chemical resistance remains a manual compatibility check for the exact substance and exposure conditions.");
    if(!keep.length)keep.push("Material functionality, printer fit and declared requirements remain hard constraints in every alternative plan.");
    return {rules,ideas,keep};
  }
  const api={FACTOR,sourceConfidence,profilePower,measurementFor,supported,fits,materialAllowed,printerCompatible,bestMaterial,bestPrinter,buildPlans,estimatePlan,diffList,analyze,risks};
  global.PrintWattAdvisorCore=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
