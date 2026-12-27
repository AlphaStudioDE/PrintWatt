const {test,expect}=require('@playwright/test');

const profilesKey='printwatt-printer-profiles-v5';
const start=async page=>{
  await page.goto('/index.html');
  await page.click('#loadExample');
  await page.fill('#printHours','4');
  await page.fill('#dryerHours','0');
  await page.fill('#avgPower','125');
  await page.click('#feederPanel summary');
};
const analyze=async page=>{
  await page.click('#auditForm button[type=submit]');
  await expect(page.locator('.variant-card')).toHaveCount(4);
  return page.evaluate(()=>window.PrintWattApp.getLastAudit().plans);
};

test('separate and single-meter cycles, provenance, totals, report and reset',async({page})=>{
  await start(page);
  await page.selectOption('#feederProfile','ams-2-pro');
  await expect(page.locator('#feederEvidence')).toContainText('96 W DC');
  await expect(page.locator('#feederPower')).toHaveValue('');
  await expect(page.locator('#liveTotal')).toHaveText('—');
  await page.click('#auditForm button[type=submit]');
  await expect(page.locator('#feederPower')).toBeFocused();
  await page.selectOption('#feederProfile','ams-ht');
  await expect(page.locator('#feederPower')).toHaveValue('150');
  await page.fill('#feederHours','2');
  const plans=await analyze(page);
  expect(plans[0].total).toBeCloseTo(.8);
  expect(plans.every(p=>p.feederEnergy===.3&&p.standaloneDryEnergy===0)).toBe(true);
  await expect(page.locator('#liveFeeder')).toHaveText('0.300 kWh in drying');
  await expect(page.locator('#variantTable')).toContainText('AMS HT');
  await expect(page.locator('#hardwareSummary')).toContainText('Manufacturer data');
  const report=await page.evaluate(()=>window.PrintWattSharing.reportText(window.PrintWattApp.getLastAudit()));
  expect(report).toContain('150 W × 2 h = 0.300 kWh');
  expect(report).toContain('Manufacturer data');
  await page.selectOption('#feederMode','included');
  await expect(page.locator('#feederPower')).toHaveValue('');
  await expect(page.locator('#feederHours')).toBeDisabled();
  await expect(page.locator('#saveMeasurement')).toBeHidden();
  await expect(page.locator('#avgPower')).toBeDisabled();
  await page.fill('#feederPower','180');
  const combined=await analyze(page);
  expect(combined[0].total).toBeCloseTo(.72);
  expect(combined.every(p=>p.feederEnergy===0&&p.power===180&&p.powerSource==='combined')).toBe(true);
  await expect(page.locator('#liveFeeder')).toHaveText('In printing');
  await expect(page.locator('#hardwareSummary')).toContainText('Shared reading');
  await page.selectOption('#feederProfile','');
  await expect(page.locator('#avgPower')).toHaveValue('125');
  await expect(page.locator('#avgPower')).toBeEnabled();
  await expect(page.locator('#liveTotal')).toHaveText('0.50');
  await page.click('#loadExample');
  await expect(page.locator('#feederProfile')).toHaveValue('');
});

test('shared feeder values are untrusted; invalid combinations do not mutate a job',async({page})=>{
  await start(page);
  await page.selectOption('#feederProfile','ace-2-pro');
  await expect(page.locator('#feederEvidence')).toContainText('235 W');
  await expect(page.locator('#feederEvidence')).toContainText('330 W');
  await expect(page.locator('#feederPower')).toHaveValue('');
  await page.fill('#feederPower','75');
  await page.fill('#feederHours','3');
  await analyze(page);
  const state=await page.evaluate(()=>{
    const app=window.PrintWattApp,c=app.compactStateForSharing(),f=c.feeder;
    const rejected=[{mode:'off'},{id:'invalid'},{watts:Infinity},{hours:-1},{mode:'included'}].map(overrides=>{
      try{app.applySharedConfiguration({...c,jobName:'wrong',feeder:{...f,...overrides}});return false;}
      catch{return app.getState().jobName!=='wrong';}
    });
    app.applySharedConfiguration({...c,feeder:{...f,source:'measured',name:'fake'}});
    return {rejected,shared:f,result:app.getState().feeder};
  });
  expect(state.rejected).toEqual([true,true,true,true,true]);
  expect(state.shared).toEqual({id:'ace-2-pro',mode:'separate',watts:75,hours:3});
  expect(state.result).toMatchObject({name:'Anycubic ACE 2 Pro',source:'community'});
  await page.click('#loadExample');
  await expect(page.locator('#feederProfile')).toHaveValue('');
  await expect(page.locator('#feederPanel')).not.toHaveAttribute('open','');
});

test('v5 keeps local measurements, custom profiles and edits, and upgrades only factory power',async({page})=>{
  await page.goto('/index.html');
  await page.evaluate(key=>{
    const manual={watts:99,source:'measured',sampleCount:3,totalHours:10,totalEnergyKwh:.99,method:'wall-meter-job-energy'};
    const local={id:'local-design',name:'My printer',volume:[101,102,103],owned:true,defaultPower:123,materials:['PLA'],measurements:{PLA:manual}};
    localStorage.setItem('printwatt-language','pl');
    localStorage.setItem(key,JSON.stringify([
      {id:'prusa-mk3s-plus',owned:true,measurements:{ABS:manual,PLA:{watts:76,source:'starter'},PETG:{watts:126,source:'community'}}},
      {...local,id:'anycubic-kobra-2-neo',userModified:true},local
    ]));
  },profilesKey);
  await page.reload();
  await page.reload();
  const items=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),profilesKey);
  expect(items).toHaveLength(68);
  expect(items.filter(p=>p.owned)).toHaveLength(3);
  const mk3=items.find(p=>p.id==='prusa-mk3s-plus');
  expect(mk3.measurements.PLA).toMatchObject({watts:80,source:'manufacturer',method:'published-average'});
  expect(mk3.measurements.ABS).toMatchObject({watts:99,source:'measured',sampleCount:3,totalHours:10,totalEnergyKwh:.99});
  expect(mk3.measurements.PETG).toMatchObject({watts:126,source:'community'});
  expect(items.find(p=>p.id==='local-design').measurements.PLA.watts).toBe(99);
  expect(items.find(p=>p.id==='anycubic-kobra-2-neo')).toMatchObject({name:'My printer',volume:[101,102,103],powerEvidence:null});
  await page.selectOption('#selectedPrinter','prusa-mk3s-plus');
  await page.selectOption('#material','PLA');
  await expect(page.locator('#avgPower')).toHaveValue('80');
  await expect(page.locator('#powerSource')).toHaveValue('manufacturer');
  await page.fill('#avgPower','119');
  await expect(page.locator('#powerSource')).toHaveValue('starter');
  await expect(page.locator('#feederPanel summary')).toContainText('Podajnik z aktywnym suszeniem');
  await page.click('#feederPanel summary');
  await page.selectOption('#feederProfile','ams-ht');
  await expect(page.locator('#feederEvidence')).toContainText('Średnia moc suszenia');
  await page.selectOption('#dryerProfile','sunlu-s4-pro');
  await expect(page.locator('#dryerEvidence')).toContainText('190 W');
  await expect(page.locator('#dryerEvidence')).not.toContainText('independently');
});

test('history and calibration distinguish a single meter from a separate cycle',async({page})=>{
  await start(page);
  await page.selectOption('#feederProfile','ams-ht');
  await page.fill('#feederHours','2');
  await analyze(page);
  await page.click('#plan-current .apply-plan');
  await page.selectOption('#feederMode','included');
  await page.fill('#feederPower','200');
  await analyze(page);
  await page.click('#plan-current .apply-plan');
  await page.reload();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('printwatt-applied-plans-v2')));
  expect(saved.map(entry=>entry.feeder.mode)).toEqual(['included','separate']);
  expect(saved.every(entry=>!entry.dryerId)).toBe(true);
  expect(saved.map(entry=>entry.plannedFeederEnergy)).toEqual([0,.3]);
  await page.locator('.add-actual-result').first().click();
  await expect(page.locator('#actualFeederHint')).toContainText('combined reading');
  await page.keyboard.press('Escape');
  await page.locator('.add-actual-result').last().click();
  await expect(page.locator('#actualFeederHint')).toContainText('once under dryer');
  const groups=await page.evaluate(()=>{
    appliedHistory.forEach(entry=>{entry.actual={printEnergy:.7,dryEnergy:0,outcome:'success'};});
    return historyTotals().calibration.map(g=>g.count);
  });
  expect(groups).toEqual([1,1]);
});

test('slicer model matching distinguishes K2, K2 Pro and unknown variants',async({page})=>{
  await page.goto('/index.html');
  for(const id of ['creality-k2','creality-k2-pro'])await page.locator('[data-id="'+id+'"] .owned').check();
  await expect(page.locator('#selectedPrinter')).toHaveValue('creality-k2');
  await page.locator('#gcodeFile').setInputFiles({
    name:'sample.gcode',mimeType:'text/plain',buffer:Buffer.from('; printer_model = Creality K2 Pro 0.4 nozzle\n;TIME:3600\n')
  });
  await page.locator('#gcodeFields [data-field="printerName"]').check();
  await expect(page.locator('#selectedPrinter')).toHaveValue('creality-k2');
  await page.click('#applyGcode');
  await expect(page.locator('#selectedPrinter')).toHaveValue('creality-k2-pro');
  expect(await page.evaluate(()=>PrintWattApp.chooseImportedPrinter('Creality K2 Plus'))).toBe(false);
  await expect(page.locator('#selectedPrinter')).toHaveValue('creality-k2-pro');
  expect(await page.evaluate(()=>PrintWattApp.chooseImportedPrinter('K2'))).toBe(true);
  await expect(page.locator('#selectedPrinter')).toHaveValue('creality-k2');
});
