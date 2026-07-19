const assert=require("assert");
const {DRYER_PROFILES}=require("../dryer-data.js");

const e1=DRYER_PROFILES.find(profile=>profile.id==="chitu-e1");
assert(e1,"Chitu E1 dryer profile must exist");
assert.equal(e1.chambers,2);
assert.equal(e1.spoolsPerChamber,2);
assert.equal(e1.wattsPerChamber,120);
assert.equal(e1.source,"manufacturer");
assert.equal(e1.featured,true);
assert.equal(e1.evidence.url,"https://www.chitusystems.com/products/filament-dryer");
console.log("dryer profile data: ok");
