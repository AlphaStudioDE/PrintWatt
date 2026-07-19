const fs=require('fs');
const vm=require('vm');
const assert=require('assert');
const context={};
vm.createContext(context);
vm.runInContext(fs.readFileSync(`${__dirname}/../data.js`,'utf8')+';this.printers=DEFAULT_PRINTERS;this.materials=MATERIALS;',context);
const printers=context.printers,ids=printers.map(profile=>profile.id),manufacturers=new Set(printers.map(profile=>profile.manufacturer));
assert(printers.length>=35,`expected a broad market catalogue, received ${printers.length}`);
assert(manufacturers.size>=10,`expected at least 10 manufacturers, received ${manufacturers.size}`);
assert.equal(new Set(ids).size,ids.length,'printer IDs must be unique');
for(const profile of printers){
  assert(profile.manufacturer&&profile.name&&profile.volume.length===3,`incomplete profile: ${profile.id}`);
  assert(profile.volume.every(value=>Number.isFinite(value)&&value>0),`invalid build volume: ${profile.id}`);
  assert(profile.materials.length&&profile.materials.every(id=>context.materials.some(material=>material.id===id)),`invalid material list: ${profile.id}`);
  assert(/^https:\/\//.test(profile.compatibilityEvidence.url),`official source missing: ${profile.id}`);
}
console.log(`printer catalogue: ${printers.length} profiles from ${manufacturers.size} manufacturers`);
