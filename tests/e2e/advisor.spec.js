const {test,expect}=require('@playwright/test');
const path=require('path');

function bgcodeMetadata(text){
  const payload=Buffer.from(text,'utf8');
  const header=Buffer.alloc(10);header.writeUInt32LE(0x45444347,0);header.writeUInt32LE(1,4);header.writeUInt16LE(0,8);
  const block=Buffer.alloc(10);block.writeUInt16LE(2,0);block.writeUInt16LE(0,2);block.writeUInt32LE(payload.length,4);block.writeUInt16LE(0,8);
  return Buffer.concat([header,block,payload]);
}

test.beforeEach(async({page})=>{
  await page.goto('/index.html');
});

test('fresh user chooses an owned printer and runs the example',async({page})=>{
  await expect(page.locator('#printerOnboarding')).toContainText('Start by checking');
  await page.locator('#loadExample').click();
  await page.locator('#auditForm button[type=submit]').click();
  await expect(page.locator('.variant-card')).toHaveCount(4);
  await expect(page.locator('#formStatus')).toBeEmpty();
});

test('3MF apply and analyze reaches four plans with decimal slicer values',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('printwatt-language','pl'));
  await page.reload();
  await page.locator('#loadExample').click();
  await page.locator('#threeMfFile').setInputFiles(path.join(__dirname,'../../samples/sample-orca-bambu.3mf'));
  await expect(page.locator('#threeMfDetected')).toBeVisible();
  await expect(page.locator('#threeMfFields small').first()).toContainText('Metadane projektu 3MF');
  await expect(page.locator('#threeMfFields')).not.toContainText('Metadata/');
  await page.locator('#applyAnalyzeThreeMf').click();
  await expect(page.locator('.variant-card')).toHaveCount(4);
  await expect(page.locator('#printHours')).toHaveValue(/1\.50/);
});

test('G-code apply and analyze reaches four plans',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('printwatt-language','pl'));
  await page.reload();
  await page.locator('#loadExample').click();
  await page.locator('#gcodeFile').setInputFiles(path.join(__dirname,'../../samples/sample-orca.gcode'));
  await expect(page.locator('#gcodeDetected')).toBeVisible();
  await expect(page.locator('#gcodeFields')).toContainText('Model drukarki ze slicera');
  await page.locator('#applyAnalyzeGcode').click();
  await expect(page.locator('.variant-card')).toHaveCount(4);
  await expect(page.locator('#printHours')).toHaveValue(/2\.308/);
});

test('Prusa BGcode metadata creates material paths and can be analyzed',async({page})=>{
  await page.locator('#loadExample').click();
  const binary=bgcodeMetadata('filament_type = PLA;PETG\nestimated printing time = 2h 30m\nfilament used [g] = 80;20\nprinter_model = Original Prusa MK4S\n');
  await page.locator('#gcodeFile').setInputFiles({name:'multi-material.bgcode',mimeType:'application/octet-stream',buffer:binary});
  await expect(page.locator('#gcodeDetected')).toBeVisible();
  await expect(page.locator('#gcodeWarnings')).toContainText('allocate filament');
  await page.locator('#applyGcode').click();
  await expect(page.locator('#materialPaths .material-path')).toHaveCount(1);
  await expect(page.locator('.material-paths-panel')).toHaveAttribute('open','');
  await expect(page.locator('.path-grams')).toBeFocused();
  await page.locator('.path-grams').fill('20');
  await page.locator('#auditForm button[type=submit]').click();
  await expect(page.locator('.variant-card')).toHaveCount(4);
  await expect(page.locator('#results')).toContainText('Multi-material paths share one print time');
});

test('custom material profile persists locally and remains selectable',async({page})=>{
  await page.locator('#manageMaterials').click();
  await page.locator('#customMaterialName').fill('Studio PETG Orange');
  await page.locator('#customMaterialBase').selectOption('PETG');
  await page.locator('#materialForm button[type=submit]').click();
  await expect(page.locator('#materialProfileStatus')).toContainText('saved locally');
  await expect(page.locator('#customMaterialList')).toContainText('Studio PETG Orange');
  await page.locator('.close-material-dialog').first().click();
  await expect(page.locator('#material')).toHaveValue(/custom-material-/);
  await page.reload();
  await expect(page.locator('#material option',{hasText:'Studio PETG Orange'})).toHaveCount(1);
  await page.locator('#material').selectOption({label:'Studio PETG Orange'});
  await expect(page.locator('#material')).toHaveValue(/custom-material-/);
});

test('dryer catalogue can be narrowed without losing the selected model',async({page})=>{
  await page.locator('#dryerSearch').fill('Chitu');
  await expect(page.locator('#dryerProfile option')).toHaveCount(2);
  await page.locator('#dryerProfile').selectOption('chitu-e1');
  await expect(page.locator('#dryerPower')).toHaveValue('120');
  await page.locator('#dryerSearch').fill('Sunlu');
  await expect(page.locator('#dryerProfile option')).toHaveCount(8);
  await expect(page.locator('#dryerProfile')).toHaveValue('sunlu-s1-plus');
  await page.locator('#dryerSearch').fill('');
  await expect(page.locator('#dryerProfile')).toHaveValue('sunlu-s1-plus');
});

test('result card is rendered locally at social-post dimensions',async({page})=>{
  await page.locator('#loadExample').click();
  await page.locator('#auditForm button[type=submit]').click();
  const card=await page.evaluate(()=>{const canvas=window.PrintWattSharing.resultCard(window.PrintWattApp.getLastAudit());return {width:canvas.width,height:canvas.height,pixel:Array.from(canvas.getContext('2d').getImageData(20,20,1,1).data)};});
  expect(card.width).toBe(1200);expect(card.height).toBe(630);expect(card.pixel[3]).toBe(255);
});

test('untrusted import metadata is rendered as text, not markup',async({page})=>{
  await page.locator('#gcodeFile').setInputFiles({name:'<img src=x onerror=alert(1)>.gcode',mimeType:'text/plain',buffer:Buffer.from(';TIME:3600\n;MATERIAL:PLA\n')});
  await expect(page.locator('#gcodeSummary strong')).toContainText('<img src=x onerror=alert(1)>.gcode');
  await expect(page.locator('#gcodeSummary img')).toHaveCount(0);
});

test('applied plan history records local impact',async({page})=>{
  await page.locator('#loadExample').click();
  await page.locator('#jobName').fill('Bracket prototype');
  await page.locator('#auditForm button[type=submit]').click();
  await page.locator('.variant-safe .apply-plan').click();
  await page.locator('.variant-safe .apply-plan').click();
  await expect(page.locator('#historyMetrics')).toContainText('1');
  await expect(page.locator('#historyList article')).toHaveCount(1);
  await expect(page.locator('#historyList')).toContainText('Bracket prototype');
  await page.locator('.add-actual-result').click();
  await page.locator('#actualPrintEnergy').fill('1.25');
  await page.locator('#actualDryEnergy').fill('0.30');
  await page.locator('#actualHours').fill('8.5');
  await page.locator('#actualGrams').fill('150');
  await page.locator('#actualResultForm button[type=submit]').click();
  await expect(page.locator('#historyMetrics')).toContainText('Measured results');
  await expect(page.locator('#historyMetrics')).toContainText('Median energy error');
  await expect(page.locator('#historyList .actual-result')).toContainText('1.55 kWh');
});

test('Chitu E1 profile and wall-meter helper use sourced measured values',async({page})=>{
  await expect(page.locator('#dryerProfile optgroup')).toHaveCount(8);
  await expect(page.locator('#dryerProfile option')).toHaveCount(28);
  await page.locator('#dryerProfile').selectOption('chitu-e1');
  await expect(page.locator('#dryerPower')).toHaveValue('120');
  await expect(page.locator('#dryerEvidence')).toContainText('two independent 120 W');
  await page.locator('#spools').fill('4');
  await page.locator('#dryerProfile').selectOption('creality-spacepi-x4');
  await expect(page.locator('#dryerPower')).toHaveValue('180');
  await expect(page.locator('#dryerChambers')).toHaveValue('2');
  await expect(page.locator('#dryerEvidence')).toContainText('360 W total');
  await page.locator('#loadExample').click();
  await page.locator('.measurement-helper summary').click();
  await page.locator('#meterEnergy').fill('1.2');
  await page.locator('#meterHours').fill('8');
  await page.locator('#calculatePower').click();
  await expect(page.locator('#avgPower')).toHaveValue('150.0');
  await expect(page.locator('#powerSource')).toHaveValue('measured');
  await expect(page.locator('#meterStatus')).toContainText('1 measured job');
  await page.locator('#meterEnergy').fill('0.8');
  await page.locator('#calculatePower').click();
  await expect(page.locator('#avgPower')).toHaveValue('125.0');
  await expect(page.locator('#meterStatus')).toContainText('2 measured jobs');
});

test('currency choice survives a reload',async({page})=>{
  await page.locator('#currency').selectOption('USD');
  await page.reload();
  await expect(page.locator('#currency')).toHaveValue('USD');
});

test('shared links cannot overwrite an existing printer measurement or inject markup',async({page})=>{
  await page.locator('#loadExample').click();
  const result=await page.evaluate(()=>{
    const before=JSON.parse(localStorage.getItem('printwatt-printer-profiles-v5')).find(profile=>profile.id==='kobra-3-max').measurements.ABS;
    const shared=window.PrintWattApp.compactStateForSharing();
    shared.printer.measurement={watts:1,source:'<img src=x onerror=alert(1)>'};
    window.PrintWattApp.applySharedConfiguration(shared);
    const after=JSON.parse(localStorage.getItem('printwatt-printer-profiles-v5')).find(profile=>profile.id==='kobra-3-max').measurements.ABS;
    return {before,after};
  });
  expect(result.after.watts).toBe(result.before.watts);
  expect(result.after.source).toBe(result.before.source);
  await expect(page.locator('#selectedProfileStatus img')).toHaveCount(0);
});

test('editing a built-in printer removes manufacturer provenance',async({page})=>{
  await page.locator('#loadExample').click();
  const card=page.locator('.printer[data-id="kobra-3-max"]');
  await card.locator('.edit-profile').click();
  await page.locator('#profileX').fill('421');
  await page.locator('#printerForm button[type=submit]').click();
  await expect(card.locator('.profile-evidence.local-modified')).toBeVisible();
  await expect(card.locator('.profile-evidence a')).toHaveCount(0);
});

test('printer dialog returns keyboard focus to its trigger',async({page})=>{
  await page.locator('#addPrinter').click();
  await page.locator('#printerDialog').getByRole('button',{name:'Close'}).click();
  await expect(page.locator('#addPrinter')).toBeFocused();
});

test('v3 profile migration refreshes canonical safety data and preserves measurements',async({page})=>{
  await page.evaluate(()=>{
    localStorage.removeItem('printwatt-printer-profiles-v5');
    localStorage.setItem('printwatt-printer-profiles-v3',JSON.stringify([{
      id:'u1',name:'Snapmaker U1',volume:[270,270,270],enclosure:true,nozzles:[.4],materials:['PLA','ABS'],defaultPower:175,owned:true,builtIn:true,
      measurements:{PLA:{watts:111,source:'measured',sampleCount:2,totalEnergyKwh:2.22,totalHours:20,method:'wall-meter-job-energy'}}
    }]));
  });
  await page.reload();
  const card=page.locator('.printer[data-id="u1"]');
  await expect(card).toContainText('open');
  await page.locator('#material').selectOption('ABS');
  await expect(card.locator('.compatibility')).toContainText('not listed');
  await expect(card.locator('.owned')).toBeChecked();
  const migratedState=await page.evaluate(()=>{const profiles=JSON.parse(localStorage.getItem('printwatt-printer-profiles-v5'));return {profile:profiles.find(item=>item.id==='u1'),count:profiles.length};});
  const migrated=migratedState.profile;
  expect(migrated.measurements.PLA.watts).toBe(111);
  expect(migrated.measurements.PLA.sampleCount).toBe(2);
  expect(migratedState.count).toBe(67);
});

test('Polish analysis results do not leak key English dynamic advice',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('printwatt-language','pl'));
  await page.reload();
  await page.locator('#loadExample').click();
  await page.locator('#auditForm button[type=submit]').click();
  const results=page.locator('#results');
  await expect(results).toContainText('kontrolowanego środowiska termicznego');
  await expect(results).toContainText('Ściany: 3 → 2');
  await expect(results).not.toContainText('commonly benefits from an enclosure');
  await expect(results).not.toContainText('walls 3');
  await expect(results).not.toContainText('Printing a warp-prone material');
  await expect(results).not.toContainText('PrintWatt scales the current slicer time');
  await expect(results).not.toContainText('use is decorative');
});

test('community measurements import locally without replacing measured data',async({page})=>{
  await page.locator('#loadExample').click();
  await page.locator('.measurement-helper summary').click();
  await page.locator('#meterEnergy').fill('1.2');
  await page.locator('#meterHours').fill('8');
  await page.locator('#calculatePower').click();
  const payload={format:'printwatt-printer-measurements',version:1,exportedAt:'2026-07-19T00:00:00.000Z',records:[
    {printerId:'kobra-3-max',material:'PETG',watts:222,sampleCount:3,method:'wall-meter-job-energy'},
    {printerId:'kobra-3-max',material:'ABS',watts:1,sampleCount:1,method:'wall-meter-job-energy'}
  ]};
  await page.locator('#importMeasurements').setInputFiles({name:'measurements.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(payload))});
  await expect(page.locator('#measurementExchangeStatus')).toContainText('Imported 1');
  const measurements=await page.evaluate(()=>JSON.parse(localStorage.getItem('printwatt-printer-profiles-v5')).find(profile=>profile.id==='kobra-3-max').measurements);
  expect(measurements.PETG.watts).toBe(222);
  expect(measurements.PETG.source).toBe('community');
  expect(measurements.ABS.source).toBe('measured');
  expect(measurements.ABS.watts).not.toBe(1);
});

test('market printer catalogue is searchable and Chitu E1 is recommended contextually',async({page})=>{
  await expect(page.locator('.dryer-recommendation')).toContainText('Chitu Systems FilaPartner E1');
  await expect(page.locator('.dryer-recommendation')).toContainText('Recommended dryer');
  await expect(page.locator('.dryer-recommendation a')).toHaveAttribute('href','https://www.chitusystems.com/products/filament-dryer');
  const catalog=page.locator('.printer-catalog');
  await expect(catalog).toHaveAttribute('open','');
  const search=page.locator('#printerSearch');
  await expect(search).toBeVisible();
  await search.fill('QIDI');
  await expect(page.locator('#printerGrid .printer')).toHaveCount(5);
  await expect(page.locator('#printerCount')).toContainText('5');
  const plus4=page.locator('#printerGrid .printer[data-id="qidi-plus4"]');
  await expect(plus4.locator('.profile-card-body')).toBeHidden();
  await plus4.locator('.owned').check();
  await expect(plus4.locator('.profile-card-body')).toBeVisible();
  await expect(plus4.locator('.printerPower')).toBeVisible();
  await expect(page.locator('#printerGrid .printer.active')).toHaveCount(1);
  await search.fill('');
  await page.locator('#printerManufacturer').selectOption({label:'Bambu Lab'});
  await expect(page.locator('#printerGrid .printer')).toHaveCount(12);
});

test('mobile page and Arabic RTL do not overflow horizontally',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>localStorage.setItem('printwatt-language','ar'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('reduced-motion preference disables decorative animation',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.reload();
  expect(await page.locator('.hero h1').evaluate(element=>getComputedStyle(element).animationName)).toBe('none');
  await page.locator('#loadExample').click();
  await page.locator('#auditForm button[type=submit]').click();
  expect(await page.locator('.variant-card').first().evaluate(element=>getComputedStyle(element).animationName)).toBe('none');
});

test('cached advisor remains available offline',async({page,context,browserName})=>{
  await page.evaluate(()=>navigator.serviceWorker.ready);
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  if(browserName==='webkit'){
    const cached=await page.evaluate(async()=>{const names=await caches.keys();for(const name of names){const cache=await caches.open(name);if(await cache.match('./index.html'))return true;}return false;});
    expect(cached).toBe(true);
    return;
  }
  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveTitle(/PrintWatt Advisor v0\.9\.3 beta/);
  await expect(page.locator('#connectionStatus')).toContainText(/Offline|Pamięć offline/);
  await context.setOffline(false);
});

test('core form and local-profile dialogs remain keyboard accessible',async({page})=>{
  await expect(page.locator('main')).toHaveCount(1);
  await expect(page.locator('form#auditForm fieldset')).toHaveCount(5);
  await page.locator('#manageMaterials').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#materialDialog')).toBeVisible();
  await expect(page.locator('#materialDialog [aria-label="Close"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#customMaterialName')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#manageMaterials')).toBeFocused();
  const unlabeled=await page.locator('input:not([type="hidden"]),select,textarea').evaluateAll(elements=>elements.filter(element=>!element.labels?.length&&!element.getAttribute('aria-label')&&!element.getAttribute('aria-labelledby')).map(element=>element.id||element.outerHTML.slice(0,80)));
  expect(unlabeled).toEqual([]);
});
