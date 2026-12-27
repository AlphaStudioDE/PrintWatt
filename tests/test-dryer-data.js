const assert=require("assert");
const {DRYER_DATA_VERSION,DRYER_PROFILES,FEEDER_PROFILES}=require("../dryer-data.js");

assert.equal(DRYER_DATA_VERSION,"2026-12-27");
assert(DRYER_PROFILES.filter(p=>p.id!=="custom").length>=25,"dryer catalogue should contain a broad current-market selection plus custom");
assert(new Set(DRYER_PROFILES.map(profile=>profile.id)).size===DRYER_PROFILES.length,"dryer ids must be unique");
assert(new Set(DRYER_PROFILES.filter(profile=>profile.id!=="custom").map(profile=>profile.manufacturer)).size>=8,"dryer catalogue should cover at least eight manufacturers");
DRYER_PROFILES.forEach(profile=>{
  assert(["allocated","maximum","rated","starter"].includes(profile.basis));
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
for(const [id,power] of [["sunlu-s4",300],["sunlu-s4-350",350],["creality-spacepi-x4l",340],["sunlu-s4-pro",380]]){
  const dryer=DRYER_PROFILES.find(p=>p.id===id);
  assert.equal(dryer.chambers*dryer.wattsPerChamber,power);
  assert.equal(dryer.basis,dryer.chambers===2?"allocated":"rated");
}
assert.deepEqual(FEEDER_PROFILES.map(p=>p.id),["ams-2-pro","ams-ht","ace-2-pro"]);
for(const f of FEEDER_PROFILES){
  assert(!DRYER_PROFILES.some(d=>d.id===f.id));
  assert(f.url.startsWith("https://"));
  assert.equal(f.watts,f.id==="ams-ht"?150:null,"ratings must not be used as averages");
}
console.log("dryer profile data:",DRYER_PROFILES.length-1,"standalone,",FEEDER_PROFILES.length,"active feeders");
