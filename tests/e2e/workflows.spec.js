const {test,expect}=require('@playwright/test');

test('a session without browser storage can still analyze, with honest save status',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled');}}));
  await page.goto('/index.html');
  await expect(page.locator('#storageWarning')).toBeVisible();
  await page.locator('#tryExample').click();
  await page.locator('.variant-safe .apply-plan').click();
  await expect(page.locator('#historyStatus')).toContainText('only in the current tab');
  await expect(page.locator('#historyList article')).toHaveCount(1);
  await page.emulateMedia({media:'print'});
  await expect(page.locator('#savingsHistory')).toBeHidden();
  await expect(page.locator('#results')).toBeVisible();
  await expect(page.locator('.apply-plan').first()).toBeHidden();
});

test('example is temporary and stale comparisons cannot be exported',async({page})=>{
  await page.goto('/index.html');
  await page.locator('#tryExample').click();
  await expect(page.locator('#results')).toBeFocused();
  await expect(page.locator('#reviewFirst')).toContainText('enclosure');
  await expect(page.locator('#energyOverview progress')).toHaveCount(4);
  await page.locator('#avgPower').fill('123');
  await expect(page.locator('#results')).toBeHidden();
  expect(await page.evaluate(()=>window.PrintWattApp.getLastAudit())).toBeNull();
  await page.reload();
  await expect(page.locator('#selectedPrinter option')).toHaveCount(0);
});

test('catalogue filters preserve manually entered printer and dryer power',async({page})=>{
  await page.goto('/index.html');
  await page.locator('.printer[data-id="a1-mini"] .owned').check();
  await page.locator('#avgPower').fill('114');
  await page.locator('#ownedOnly').check();
  await expect(page.locator('#printerGrid .printer')).toHaveCount(1);
  await page.locator('#printerSearch').fill('unknown');
  await page.locator('#clearPrinterFilters').click();
  await expect(page.locator('#printerGrid .printer')).toHaveCount(67);
  await expect(page.locator('#avgPower')).toHaveValue('114');
  await page.locator('#dryerPower').fill('87');
  await page.locator('#dryerChambers').selectOption('2');
  await page.locator('#dryerProfile').selectOption('sunlu-s1-plus');
  await page.locator('#dryerProfile').selectOption('custom');
  await expect(page.locator('#dryerChambers')).toHaveValue('2');
  await expect(page.locator('#dryerPower')).toHaveValue('87');
  await page.locator('#dryerProfile').selectOption('chitu-e1');
  await page.locator('#dryerPower').fill('91');
  await page.locator('#spools').fill('4');
  await expect(page.locator('#dryerChambers')).toHaveValue('2');
  await expect(page.locator('#dryerPower')).toHaveValue('91');
});

test('shared plans respect consent and never claim external power as a local measurement',async({page})=>{
  await page.goto('/index.html');
  await page.locator('#tryExample').click();
  page.on('dialog',dialog=>dialog.dismiss());
  const result=await page.evaluate(()=>{
    const app=window.PrintWattApp,original=app.compactStateForSharing();
    const rejected=change=>{
      try{app.applySharedConfiguration({...original,jobName:'Wrong job',...change});return false;}
      catch{return app.getState().jobName===original.jobName&&app.getLastAudit()!==null;}
    };
    const unknown=rejected({materialPaths:[{materialId:'missing-local-profile'}]});
    const declined=rejected({printer:{id:'other-printer',name:'Other printer'}});
    app.applySharedConfiguration({...original,avgPower:119,powerSource:'measured'});
    const {avgPower,powerSource}=app.getState();
    return {unknown,declined,avgPower,powerSource};
  });
  expect(result).toEqual({unknown:true,declined:true,avgPower:119,powerSource:'community'});
});

test('multi-material imports respect review choices and require complete allocations',async({page})=>{
  await page.goto('/index.html');
  await page.locator('#loadExample').click();
  await expect(page.locator('#gcodeFile')).toHaveAttribute('accept',/\.bgcode/);
  await page.locator('#gcodeFile').setInputFiles({
    name:'multi.gcode',mimeType:'text/plain',
    buffer:Buffer.from('; filament_type = PLA;PETG\n; filament used [g] = 80;20\n;TIME:7200\n')
  });
  const paths=page.locator('#gcodeFields [data-field="materialPaths"]');
  await paths.uncheck();
  await page.locator('#applyGcode').click();
  await expect(page.locator('#material')).toHaveValue('ABS');
  await expect(page.locator('.material-path')).toHaveCount(0);
  await paths.check();
  await page.locator('#applyGcode').click();
  await page.locator('#auditForm button[type=submit]').click();
  await expect(page.locator('.path-grams')).toBeFocused();
  await expect(page.locator('#results')).toBeHidden();
  await page.locator('.path-grams').fill('200');
  await page.locator('#auditForm button[type=submit]').click();
  await expect(page.locator('#pathStatus')).toContainText('primary');
  await page.locator('.path-grams').fill('20');
  await page.locator('#auditForm button[type=submit]').click();
  await expect(page.locator('#results')).toBeVisible();
});

test('calibration waits for five comparable readings and failed prints do not count as savings',async({page})=>{
  await page.goto('/index.html');
  await page.evaluate(()=>{
    const entries=Array.from({length:6},(_,i)=>({
      id:'test-'+i,printerId:i<4?'p1':'p2',printer:'Printer',materialId:'PLA',material:'PLA',
      appliedAt:'2026-07-18',appliedEnergy:1,projectedEnergySaving:.2,
      actual:{outcome:i===0?'failed':'success',printEnergy:1.2,dryEnergy:0,hours:4,grams:80}
    }));
    entries.push({...entries[0],id:'legacy',appliedEnergy:0});
    localStorage.setItem('printwatt-applied-plans-v2',JSON.stringify(entries));
  });
  await page.reload();
  await expect(page.locator('#calibrationSummary')).toContainText('4/5');
  await expect(page.locator('#historyMetrics')).toContainText('1.00 kWh');
  await expect(page.locator('#historyMetrics')).not.toContainText('1.20×');
  await page.evaluate(()=>{
    const key='printwatt-applied-plans-v2',entries=JSON.parse(localStorage.getItem(key));
    entries[4].printerId='p1';
    localStorage.setItem(key,JSON.stringify(entries));
  });
  await page.reload();
  await expect(page.locator('#calibrationSummary')).toContainText('1.20×');
  await expect(page.locator('#historyMetrics')).toContainText('1.20×');
});

test('Polish guide search ignores accents, and clearing restores every tip',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('printwatt-language','pl'));
  await page.goto('/guide.html');
  const search=page.locator('#guideSearch'),tips=page.locator('.guide-tip');
  const count=await tips.count();
  expect(count).toBeGreaterThan(40);
  await search.fill('średnic');
  const matches=await tips.count();
  expect(matches).toBeGreaterThan(0);
  await search.fill('srednic');
  await expect(tips).toHaveCount(matches);
  await search.clear();
  await expect(tips).toHaveCount(count);
});

test('Polish and RTL mobile comparisons stay inside the viewport',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
  await page.goto('/index.html');
  for(const lang of ['pl','en','ar']){
    await page.evaluate(lang=>localStorage.setItem('printwatt-language',lang),lang);
    await page.reload();
    await page.locator('#tryExample').click();
    await expect(page.locator('#energyOverview')).toBeVisible();
    if(lang==='pl')await expect(page.locator('#energyOverview')).toContainText('mniej energii');
    for(const width of [320,360,700,768,1024]){
      await page.setViewportSize({width,height:800});
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
      expect(overflow,`${lang} at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});

test('all public validation scenarios run against the browser engine',async({page})=>{
  await page.goto('/validation.html');
  await expect(page.locator('.scenario-card.pass')).toHaveCount(30);
  await expect(page.locator('.scenario-card.fail')).toHaveCount(0);
  await page.locator('#showFailures').click();
  await expect(page.locator('#scenarioList')).toContainText('No failures');
  await expect(page.locator('.scenario-card')).toHaveCount(0);
  await page.locator('#runValidation').click();
  await expect(page.locator('.scenario-card.pass')).toHaveCount(30);
});

test('offline shell leaves neighbouring caches intact',async({page})=>{
  await page.goto('/offline.html');
  await page.evaluate(async()=>{
    const other=await caches.open('another-site');
    await other.put('./other-page',new Response('unrelated'));
    await caches.open('printwatt-v0.9.2-beta.1@/other/');
    const old=await caches.open('printwatt-v0.9.1-beta.5');
    await old.add('./index.html');
    // Keep the seeding document alive while WebKit transfers the legacy cache.
    await navigator.serviceWorker.register('./service-worker.js');
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  await expect.poll(()=>page.evaluate(()=>caches.keys())).not.toContain('printwatt-v0.9.1-beta.5');
  const keys=await page.evaluate(()=>caches.keys());
  expect(keys).toEqual(expect.arrayContaining(['another-site','printwatt-v0.9.2-beta.1@/other/']));
  expect(await page.evaluate(async()=>{
    const other=await caches.open('another-site');
    return (await other.match('./other-page'))?.text();
  })).toBe('unrelated');
});
