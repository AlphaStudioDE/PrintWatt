const assert=require('assert');
const exchange=require('../measurement-exchange.js');

const payload=exchange.exportProfiles([{id:'printer-1',name:'Printer <One>',measurements:{PLA:{watts:123.4,source:'measured',sampleCount:2,totalEnergyKwh:2.468,totalHours:20,method:'wall-meter-job-energy',updatedAt:'2026-07-19T00:00:00Z'},ABS:{watts:180,source:'starter'}}}]);
assert.equal(payload.format,'printwatt-printer-measurements');
assert.equal(payload.version,1);
assert.equal(payload.records.length,1,'starter estimates must not be exported as measurements');
assert.equal(payload.records[0].printerName,'Printer One');

const imported=exchange.parseText(JSON.stringify(payload));
assert.equal(imported.records.length,1);
assert.equal(imported.records[0].source,'community','external records must not impersonate a local measurement');
assert.equal(imported.records[0].watts,123.4);
const alias=exchange.parseText(JSON.stringify({format:exchange.format,version:1,records:[{printerId:'printer-1',material:'PETG',watts:140}]}));
assert.equal(alias.records[0].materialId,'PETG','the readable material alias should import safely');
assert.throws(()=>exchange.parseText('{bad json'),/valid JSON/);
assert.throws(()=>exchange.parseText(JSON.stringify({format:'other',version:1,records:[]})),/Unsupported/);
assert.throws(()=>exchange.parseText('x'.repeat(exchange.limits.MAX_IMPORT_BYTES+1)),/1 MB/);
console.log('measurement exchange: ok');
