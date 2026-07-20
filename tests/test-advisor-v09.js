const assert=require('assert');
const core=require('../advisor-core.js');

function printer(){return {id:'test',name:'Test',volume:[300,300,300],enclosure:true,size:2,defaultPower:150,nozzles:[.4,.6],materials:['PLA'],measurements:{PLA:{watts:120,source:'measured'}}};}
function state(overrides={}){const p=printer(),material={id:'PLA',name:'PLA',energy:1,nozzle:[190,230],bed:[0,65],enclosure:false,ok:{decorative:1}};return {part:'decorative',x:50,y:50,z:50,heat:'low',fine:false,strength:false,uv:false,flex:false,flame:false,chemical:false,material,printer:p,printers:[p],dryerHours:4,dryerPower:100,spools:1,chambers:2,storedDry:false,wet:true,nozzle:.4,layer:.16,walls:6,infill:20,nozzleTemp:210,bedTemp:55,supports:false,raft:false,brim:true,adaptive:false,printHours:10,grams:200,avgPower:120,powerSource:'measured',price:.3,...overrides};}

const s=state(),plans=core.buildPlans(s,{materials:[s.material]}).map(p=>core.estimatePlan(s,p));
assert.equal(plans[0].walls,6);
assert(plans[1].walls<plans[0].walls,'safe non-structural plan should model wall reduction');
assert(plans[3].grams<plans[0].grams,'wall/brim changes should affect material estimate');
assert.equal(plans[1].chambers,1,'one spool should not heat two independent chambers');
const empty=state({spools:0,chambers:2}),emptyPlans=core.buildPlans(empty,{materials:[empty.material]}).map(p=>core.estimatePlan(empty,p));
assert(emptyPlans.every(p=>p.chambers===0&&p.dryEnergy===0),'zero spools must produce zero dryer energy');
const e1=state({spools:2,chambers:2,dryerSpoolsPerChamber:2,dryerMaxChambers:2,dryerPower:120}),e1Plans=core.buildPlans(e1,{materials:[e1.material]}).map(p=>core.estimatePlan(e1,p));
assert.equal(e1Plans[1].chambers,1,'two spools fit one rated E1 chamber');
assert.equal(e1Plans[1].dryEnergy,.48,'one 120 W E1 chamber for four hours should use rated 0.48 kWh');
const overloaded=state({spools:3,chambers:1,dryerSpoolsPerChamber:2,dryerMaxChambers:2}),overloadedPlans=core.buildPlans(overloaded,{materials:[overloaded.material]}).map(p=>core.estimatePlan(overloaded,p));
assert(core.analyze(overloaded,overloadedPlans).rules.some(r=>r.id==='dryer-capacity'),'dryer capacity warning must use spools per chamber');
const petg={id:'PETG',name:'PETG',energy:.84,nozzle:[220,260],bed:[65,85],enclosure:false,ok:{decorative:1}};
const multi=state({grams:100,materialPaths:[{material:state().material,grams:40,spools:1,dryerHours:0,storedDry:true,wet:false},{material:petg,grams:60,spools:1,dryerHours:3,storedDry:false,wet:true}]});
multi.printer.materials.push('PETG');multi.printer.measurements.PETG={watts:220,source:'measured'};
const primaryOnlyAlternative={...printer(),id:'primary-only',name:'Primary only',defaultPower:50,measurements:{PLA:{watts:50,source:'measured'}}};multi.printers.push(primaryOnlyAlternative);
const multiPlans=core.buildPlans(multi,{materials:[multi.material,petg]}).map(p=>core.estimatePlan(multi,p)),multiResult=core.analyze(multi,multiPlans);
assert(multiPlans[0].dryEnergy>.39,'additional material-path drying must contribute energy');
assert(multiResult.keep.some(text=>text.includes('Multi-material paths')),'multi-material audit must disclose shared print-time modelling');
assert(multiPlans.every(plan=>plan.material.id==='PLA'),'multi-material plans must not silently replace the primary material');
assert(multiPlans.every(plan=>plan.printer.id!=='primary-only'),'alternative printers must support every material path');
assert.equal(multiPlans[0].power,180,'multi-material print power must be weighted by explicit filament allocation');
const incompleteMulti=state({grams:100,materialPaths:[{material:state().material,grams:100,spools:1,dryerHours:0,storedDry:true,wet:false},{material:petg,grams:0,spools:1,dryerHours:0,storedDry:true,wet:false}]});
incompleteMulti.printer.materials.push('PETG');
const incompletePlans=core.buildPlans(incompleteMulti,{materials:[incompleteMulti.material,petg]}).map(p=>core.estimatePlan(incompleteMulti,p));
assert(core.analyze(incompleteMulti,incompletePlans).rules.some(r=>r.id==='material-path-empty'),'every selected material path must require a positive allocation');

const sourceGate=state();
const starterAlternative={...printer(),id:'starter-alt',name:'Starter alternative',defaultPower:60,measurements:{PLA:{watts:60,source:'starter'}}};
sourceGate.printers=[sourceGate.printer,starterAlternative];
let sourcePlans=core.buildPlans(sourceGate,{materials:[sourceGate.material]});
assert.equal(sourcePlans[1].printer.id,sourceGate.printer.id,'safe plan must not claim a starter estimate is a high-confidence printer saving');
assert.equal(sourcePlans[3].printer.id,starterAlternative.id,'starter-only printer comparison may remain an experimental maximum-potential idea');
starterAlternative.measurements.PLA.source='measured';
sourcePlans=core.buildPlans(sourceGate,{materials:[sourceGate.material]});
assert.equal(sourcePlans[1].printer.id,starterAlternative.id,'safe plan may switch printers when both values are measured');
console.log('advisor v0.9.2 behavior: ok');
