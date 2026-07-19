(function(global){
  "use strict";
  const FORMAT="printwatt-printer-measurements",VERSION=1,MAX_IMPORT_BYTES=1024*1024,MAX_RECORDS=5000;
  const clean=(value,max=100)=>String(value||"").replace(/[<>]/g,"").slice(0,max);
  const finite=(value,min,max)=>{const number=Number(value);return Number.isFinite(number)?Math.min(max,Math.max(min,number)):0;};

  function exportProfiles(profiles){
    const records=[];
    for(const profile of profiles||[]){
      for(const [materialId,measurement] of Object.entries(profile.measurements||{})){
        if(!measurement||measurement.source!=="measured")continue;
        records.push({printerId:clean(profile.id),printerName:clean(profile.name,80),materialId:clean(materialId,30),watts:finite(measurement.watts,1,5000),source:"measured",sampleCount:Math.round(finite(measurement.sampleCount,1,100000)),totalEnergyKwh:finite(measurement.totalEnergyKwh,0,1000000),totalHours:finite(measurement.totalHours,0,1000000),method:clean(measurement.method,40),updatedAt:clean(measurement.updatedAt,40)});
      }
    }
    return {format:FORMAT,version:VERSION,exportedAt:new Date().toISOString(),records};
  }

  function parseText(text){
    if(typeof text!=="string"||new TextEncoder().encode(text).length>MAX_IMPORT_BYTES)throw new Error("Measurement file exceeds the 1 MB safety limit.");
    let payload;try{payload=JSON.parse(text);}catch(e){throw new Error("Measurement file is not valid JSON.");}
    if(!payload||payload.format!==FORMAT||payload.version!==VERSION||!Array.isArray(payload.records))throw new Error("Unsupported PrintWatt measurement format.");
    if(payload.records.length>MAX_RECORDS)throw new Error("Measurement file contains too many records.");
    const normalized=payload.records.map(record=>({printerId:clean(record&&record.printerId),printerName:clean(record&&record.printerName,80),materialId:clean(record&&(record.materialId||record.material),30),watts:finite(record&&record.watts,1,5000),source:"community",sampleCount:Math.round(finite(record&&record.sampleCount,0,100000)),totalEnergyKwh:finite(record&&record.totalEnergyKwh,0,1000000),totalHours:finite(record&&record.totalHours,0,1000000),method:"imported-measurement",updatedAt:clean(record&&record.updatedAt,40)}));
    const records=normalized.filter(record=>record.printerId&&record.materialId&&record.watts>=1);
    return {format:FORMAT,version:VERSION,records,rejected:normalized.length-records.length};
  }
  const api={exportProfiles,parseText,limits:{MAX_IMPORT_BYTES,MAX_RECORDS},format:FORMAT,version:VERSION};
  global.PrintWattMeasurementExchange=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
