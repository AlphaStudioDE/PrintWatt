const assert=require("assert");
const api=require("../material-paths.js");
const materials=[{id:"PLA"},{id:"PETG"}];
const paths=api.normalize([{materialId:"PLA",grams:40,spools:1,dryerHours:0},{materialId:"PETG",grams:60,spools:2,dryerHours:4,wet:true},{materialId:"UNKNOWN"}],materials);
assert.equal(paths.length,2);
assert.equal(paths[1].material.id,"PETG");
assert.equal(api.extraDryEnergy({materialPaths:paths,dryerPower:100,dryerMaxChambers:2,dryerSpoolsPerChamber:1},{key:"current"}),.8);
console.log("material paths: ok");
