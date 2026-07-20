const assert=require("assert");
const {DRYER_DATA_VERSION,DRYER_PROFILES}=require("../dryer-data.js");

assert.equal(DRYER_DATA_VERSION,"2026-07-20");
assert(DRYER_PROFILES.length>=19,"dryer catalogue should contain a broad current-market selection plus custom");
assert(new Set(DRYER_PROFILES.map(profile=>profile.id)).size===DRYER_PROFILES.length,"dryer ids must be unique");
assert(new Set(DRYER_PROFILES.filter(profile=>profile.id!=="custom").map(profile=>profile.manufacturer)).size>=8,"dryer catalogue should cover at least eight manufacturers");
DRYER_PROFILES.forEach(profile=>{
  assert(profile.manufacturer,`${profile.id} must identify its manufacturer`);
  assert(Number.isInteger(profile.chambers)&&profile.chambers>0,`${profile.id} must have at least one chamber`);
  assert(Number.isInteger(profile.spoolsPerChamber)&&profile.spoolsPerChamber>0,`${profile.id} must have positive spool capacity`);
  assert(Number.isFinite(profile.wattsPerChamber)&&profile.wattsPerChamber>0,`${profile.id} must have positive power`);
  assert(profile.evidence&&profile.evidence.reviewed===DRYER_DATA_VERSION,`${profile.id} evidence must be current`);
  assert(profile.evidence.note,`${profile.id} must explain its evidence`);
  assert(profile.evidence.url,`${profile.id} must link its evidence`);
  if(profile.source==="manufacturer")assert(/^https:\/\//.test(profile.evidence.url),`${profile.id} manufacturer source must use HTTPS`);
  if(profile.temperature)assert(profile.temperature.length===2&&profile.temperature[0]>=0&&profile.temperature[1]>profile.temperature[0],`${profile.id} temperature range must be valid`);
});
assert.equal(DRYER_PROFILES.filter(profile=>profile.featured).length,1,"only one dryer may be featured");

const e1=DRYER_PROFILES.find(profile=>profile.id==="chitu-e1");
assert(e1,"Chitu E1 dryer profile must exist");
assert.equal(e1.chambers,2);
assert.equal(e1.spoolsPerChamber,2);
assert.equal(e1.wattsPerChamber,120);
assert.equal(e1.source,"manufacturer");
assert.equal(e1.featured,true);
assert.equal(e1.evidence.url,"https://www.chitusystems.com/products/filament-dryer");
console.log("dryer profile data: ok");
