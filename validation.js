(() => {
  "use strict";
  const $=id=>document.getElementById(id);const tr=(s,v={})=>window.PrintWattI18n?window.PrintWattI18n.t(s,v):s;const core=PrintWattAdvisorCore;const scenarios=PRINTWATT_VALIDATION_SCENARIOS;
  const FACTOR=core.FACTOR;
  function profiles(){return DEFAULT_PRINTERS.map(p=>({...JSON.parse(JSON.stringify(p)),builtIn:true,owned:true,measurements:Object.fromEntries(p.materials.map(id=>[id,{watts:Math.round(p.defaultPower*(FACTOR[id]||1)),source:"starter"}]))}));}
  function makeState(config={}){
    const ps=profiles(),matId=config.material||"PLA",printerId=config.printer||"a1-mini",material=MATERIALS.find(m=>m.id===matId),printer=ps.find(p=>p.id===printerId);
    const c={part:"prototype",x:70,y:60,z:80,heat:"low",fine:false,strength:false,uv:false,flex:false,flame:false,chemical:false,material:matId,printer:printerId,
      dryerHours:0,dryerPower:95,spools:1,chambers:1,storedDry:true,wet:false,nozzle:.4,layer:.2,walls:3,infill:15,nozzleTemp:Math.round((material.nozzle[0]+material.nozzle[1])/2),bedTemp:Math.round((material.bed[0]+material.bed[1])/2),supports:false,raft:false,brim:false,adaptive:false,printHours:6,grams:100,price:.35,...config};
    const m=MATERIALS.find(x=>x.id===c.material),p=ps.find(x=>x.id===c.printer),pd=core.measurementFor(p,m.id);
    return {...c,material:m,printer:p,printers:ps,avgPower:c.avgPower||pd.watts,powerSource:c.powerSource||pd.source};
  }
  function runScenario(sc){
    const s=makeState(sc.config),plans=core.buildPlans(s,{materials:MATERIALS}).map(p=>core.estimatePlan(s,p)),result=core.analyze(s,plans);
    const rules=new Set(result.rules.map(r=>r.key)),ideas=new Set(result.ideas.map(r=>r.key));const checks=[];
    for(const key of sc.expect.rules||[])checks.push({ok:rules.has(key),text:`required rule: ${key}`});
    for(const key of sc.expect.ideas||[])checks.push({ok:ideas.has(key),text:`required suggestion: ${key}`});
    for(const key of sc.expect.notRules||[])checks.push({ok:!rules.has(key),text:`forbidden rule absent: ${key}`});
    for(const key of sc.expect.notIdeas||[])checks.push({ok:!ideas.has(key),text:`forbidden suggestion absent: ${key}`});
    const all=[...result.rules,...result.ideas];for(const [key,confidence] of Object.entries(sc.expect.confidence||{})){const found=all.find(r=>r.key===key);checks.push({ok:!!found&&found.confidence===confidence,text:`${key} classified as ${confidence}`});}
    return {scenario:sc,ok:checks.every(c=>c.ok),checks,rules:[...rules],ideas:[...ideas]};
  }
  function render(results){
    const passed=results.filter(r=>r.ok).length,failed=results.length-passed;
    $("validationMetrics").innerHTML=`<div class="metric"><small>${tr("Total scenarios")}</small><strong>${results.length}</strong></div><div class="metric"><small>${tr("Passed")}</small><strong>${passed}</strong></div><div class="metric"><small>${tr("Failed")}</small><strong>${failed}</strong></div><div class="metric"><small>${tr("Coverage")}</small><strong>${Math.round(passed/results.length*100)}%</strong></div>`;
    $("scenarioList").innerHTML=results.map(r=>`<article class="scenario-card ${r.ok?"pass":"fail"}"><div class="scenario-head"><div><span class="scenario-code">${r.scenario.id}</span><h3>${tr(r.scenario.name)}</h3></div><span class="pill ${r.ok?"safe":"idea"}">${tr(r.ok?"PASS":"FAIL")}</span></div><ul class="assertion-list">${r.checks.map(c=>`<li class="${c.ok?"assertion-pass":"assertion-fail"}">${c.ok?"✓":"✕"} ${tr(c.text)}</li>`).join("")}</ul><details><summary>${tr("Actual recommendation keys")}</summary><p><strong>${tr("Rules:")}</strong> ${r.rules.join(", ")||tr("none")}</p><p><strong>${tr("Suggestions:")}</strong> ${r.ideas.join(", ")||tr("none")}</p></details></article>`).join("");
    $("validationStatus").textContent=tr("{passed} of {total} scenarios passed.",{passed,total:results.length});
  }
  function runAll(){render(scenarios.map(runScenario));}
  $("runValidation").addEventListener("click",runAll);$("showFailures").addEventListener("click",()=>{const r=scenarios.map(runScenario).filter(x=>!x.ok);render(r.length?r:scenarios.map(runScenario));});
  window.PrintWattValidation={makeState,runScenario,runAll};runAll();
})();
