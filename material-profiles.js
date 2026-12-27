(function(global){
  "use strict";
  const STORAGE_KEY="printwatt-material-profiles-v1";
  const LIMIT=100;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const numberOr=(value,fallback)=>Number.isFinite(Number(value))?Number(value):fallback;
  const clean=(value,max=80)=>String(value??"").replace(/[<>]/g,"").trim().slice(0,max);
  function normalize(input,builtIns){
    if(!input||typeof input!=="object")return null;
    const base=(builtIns||[]).find(material=>material.id===input.baseId)||(builtIns||[]).find(material=>material.id==="PLA");
    if(!base)return null;
    const name=clean(input.name);if(!name)return null;
    // The form sends individual bounds, while saved v1 records contain arrays.
    const range=(key,min,max)=>["Min","Max"].map((suffix,index)=>{
      const saved=Array.isArray(input[key])?input[key][index]:undefined;
      return clamp(numberOr(input[key+suffix]??saved,base[key][index]),min,max);
    }).sort((a,b)=>a-b);
    const nozzle=range("nozzle",120,450),bed=range("bed",0,200);
    const id=clean(input.id,100)||`custom-material-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`;
    return {...JSON.parse(JSON.stringify(base)),id,name,baseId:base.id,nozzle,bed,enclosure:input.enclosure===true,dry:["low","medium","high"].includes(input.dry)?input.dry:base.dry,
      custom:true,energy:clamp(numberOr(input.energy,base.energy),.5,2),evidence:{quality:"user",reviewed:new Date().toISOString().slice(0,10),note:"User-defined local filament profile. Verify the exact manufacturer data sheet.",url:"methodology.html#material-data"}};
  }
  function parse(text,builtIns){
    let raw;try{raw=JSON.parse(text||"[]");}catch(_){return [];}
    if(!Array.isArray(raw))return [];
    const seen=new Set((builtIns||[]).map(item=>item.id));
    return raw.slice(0,LIMIT).map(item=>normalize(item,builtIns)).filter(item=>item&&!seen.has(item.id)&&(seen.add(item.id),true));
  }
  function load(storage,builtIns){try{return parse(storage.getItem(STORAGE_KEY),builtIns);}catch(_){return [];}}
  function save(storage,materials){try{storage.setItem(STORAGE_KEY,JSON.stringify((materials||[]).filter(item=>item.custom).slice(0,LIMIT)));return true;}catch(_){return false;}}
  const api={STORAGE_KEY,LIMIT,normalize,parse,load,save};
  global.PrintWattMaterialProfiles=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
