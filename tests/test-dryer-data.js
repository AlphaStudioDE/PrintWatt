const assert=require("assert");
const {DRYER_PROFILES}=require("../dryer-data.js");

const e1=DRYER_PROFILES.find(profile=>profile.id==="chitu-e1");
assert(e1,"Chitu E1 dryer profile must exist");
assert.equal(e1.chambers,2);
assert.equal(e1.spoolsPerChamber,2);
assert.equal(e1.wattsPerChamber,120);
assert.equal(e1.source,"manufacturer");
assert(/^https:\/\/support\.chitusystems\.com\//.test(e1.evidence.url));
console.log("dryer profile data: ok");
