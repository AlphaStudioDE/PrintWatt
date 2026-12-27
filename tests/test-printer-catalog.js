const fs=require('fs');
const vm=require('vm');
const assert=require('assert');
const context={};
vm.createContext(context);
vm.runInContext(fs.readFileSync(`${__dirname}/../data.js`,'utf8')+';this.printers=DEFAULT_PRINTERS;this.materials=MATERIALS;',context);
const printers=context.printers,ids=printers.map(profile=>profile.id),manufacturers=new Set(printers.map(profile=>profile.manufacturer));
assert(printers.length>=65,`expected a broad market catalogue, received ${printers.length}`);
assert(manufacturers.size>=10,`expected at least 10 manufacturers, received ${manufacturers.size}`);
assert.equal(new Set(ids).size,ids.length,'printer IDs must be unique');
for(const profile of printers){
  assert(profile.manufacturer&&profile.name&&profile.volume.length===3,`incomplete profile: ${profile.id}`);
  assert(profile.volume.every(value=>Number.isFinite(value)&&value>0),`invalid build volume: ${profile.id}`);
  assert(profile.materials.length&&profile.materials.every(id=>context.materials.some(material=>material.id===id)),`invalid material list: ${profile.id}`);
  assert(/^https:\/\//.test(profile.compatibilityEvidence.url),`official source missing: ${profile.id}`);
}
const core=require('../advisor-core.js');
const find=id=>printers.find(p=>p.id===id);
for(const id of ["bambu-p2s","bambu-x1e","bambu-h2s","bambu-h2d","bambu-h2c","bambu-h3c","bambu-p3c","creality-k2","creality-k2-pro","creality-k2-se","creality-hi","creality-k1-se","ender-5-max","creality-sparkx-i7","prusa-mk4","prusa-core-one-l-plus","anycubic-kobra-2-pro","anycubic-kobra-2-plus","anycubic-kobra-2-max","anycubic-kobra-3-v2","anycubic-kobra-x","qidi-q2","qidi-max4","flashforge-ad5x","sovol-sv08-max","elegoo-centauri-carbon-2"]){
  assert(find(id)?.estimatePeer,"new estimates must identify their reference model: "+id);
}
assert.deepStrictEqual([...find("anycubic-kobra-2-neo").volume],[220,220,250]);
const mk3=find("prusa-mk3s-plus"),large=find("prusa-core-one-l-plus");
for(const [profile,id,watts] of [
  [mk3,"PLA",80],[mk3,"ABS",120],[large,"PLA",90],[large,"ASA",215],
  [find("prusa-mk4s"),"PLA",80],[find("prusa-mk4s"),"ABS",120],
  [find("prusa-core-one"),"PLA",90],[find("prusa-core-one"),"ABS",110]
]){
  assert(profile.materials.includes(id));
  assert.deepStrictEqual(core.measurementFor(profile,id),{watts,source:"manufacturer",method:"published-average"});
  assert.equal(core.profilePower({...profile,userModified:true},id).source,"starter");
}
assert.equal(core.measurementFor(large,"PETG").source,"starter");
assert.equal(core.measurementFor({...large,measurements:{PLA:{source:"measured",watts:85}}},"PLA").watts,85);
console.log(`printer catalogue: ${printers.length} profiles from ${manufacturers.size} manufacturers`);
