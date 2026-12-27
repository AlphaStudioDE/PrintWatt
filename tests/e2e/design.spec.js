const {test,expect}=require('@playwright/test');

test.beforeEach(async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce',colorScheme:'light'});
});

test('the live meter uses the current plan, including drying, and clears invalid estimates',async({page})=>{
  await page.goto('/index.html');
  await expect(page.locator('#liveTotal')).toHaveText('—');
  await expect(page.locator('#liveJump')).toBeVisible();
  await page.locator('#loadExample').click();
  await page.selectOption('#currency','USD');
  await expect(page.locator('#liveDry')).toHaveText('0.76 kWh');
  await expect(page.locator('#liveWarning')).toContainText('enclosure');
  await page.fill('#avgPower','200');
  await page.fill('#printHours','5');
  await expect(page.locator('#liveTotal')).toHaveText('1.76');
  await page.fill('#dryerHours','0');
  await expect(page.locator('#liveTotal')).toHaveText('1.00');
  await expect(page.locator('#liveCost')).toHaveText('0.35 USD');
  await expect(page.locator('#dryerRing')).toHaveAttribute('stroke-dasharray','0 100');
  await page.fill('#printHours','');
  await expect(page.locator('#liveTotal')).toHaveText('—');
  await expect(page.locator('#liveSource')).toHaveText('Check the highlighted fields.');
  await expect(page.locator('#liveCost')).toHaveText('—');
  expect(await page.evaluate(()=>PrintWattApp.getLastAudit())).toBeNull();
});

test('the phone menu transfers focus and respects a saved theme on each page',async({page})=>{
  await page.setViewportSize({width:375,height:720});
  await page.goto('/index.html');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.locator('#themeSwitch').press('Enter');
  await page.locator('#menuSwitch').press('Enter');
  await expect(page.locator('#siteNav a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menuSwitch')).toBeFocused();
  await expect(page.locator('#siteNav')).toBeHidden();
  for(const name of ['guide','validation','methodology','index']){
    await page.goto('/'+name+'.html');
    await expect(page.locator('#themeSwitch')).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    await expect(page.locator('#siteNav [aria-current="page"]')).toHaveCount(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.locator('#themeSwitch').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('PL comparison changes units, not the audit, with warnings still above the chart',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('printwatt-language','pl'));
  await page.setViewportSize({width:390,height:795});
  await page.goto('/index.html');
  await page.locator('#loadExample').click();
  await page.selectOption('#currency','PLN');
  await expect(page.locator('#compactTotal')).toHaveText('≈ 3,28 kWh');
  await page.locator('#compactAnalyze').click();
  const audit=await page.evaluate(()=>PrintWattApp.getLastAudit());
  for(const [key,unit] of [['cost','PLN'],['hours','h'],['grams','g'],['total','kWh']]){
    const button=page.locator('[data-metric="'+key+'"]');
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.metric-switch [aria-pressed=true]')).toHaveCount(1);
    await expect(page.locator('.energy-lead h3+p')).toContainText(unit);
    await expect(page.locator('#reviewFirst')).toContainText('Sprawdź przed drukiem');
    const values=await page.locator('.energy-bars progress').evaluateAll(nodes=>nodes.map(el=>el.value));
    audit.plans.forEach((plan,i)=>expect(values[i]).toBeCloseTo(plan[key],4));
  }
  expect(await page.evaluate(()=>PrintWattApp.getLastAudit().createdAt)).toBe(audit.createdAt);
  await expect(page.locator('.energy-bars a').first()).toHaveAttribute('href','#plan-current');
  await expect(page.locator('.energy-lead')).toContainText('mniej energii');
  await page.setViewportSize({width:320,height:780});
  await page.selectOption('#heatExposure','high');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});

test('advanced tools start folded and recording a plan gives local, reversible feedback',async({page})=>{
  await page.goto('/index.html');
  await expect(page.locator('#printerSearch')).toBeVisible();
  await expect(page.locator('#resetProfiles')).toBeHidden();
  await page.locator('.library-tools summary').press('Enter');
  await expect(page.locator('#exportMeasurements')).toBeVisible();
  await expect(page.locator('#exportHistory')).toBeHidden();
  await page.locator('#tryExample').click();
  const apply=page.locator('.variant-safe .apply-plan');
  await apply.click();
  await expect(apply).toContainText('Added to history');
  await expect(page.locator('#exportHistory')).toBeVisible();
  await expect(page.locator('#exportCalibrationCsv')).toBeHidden();
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('.delete-history-entry').click();
  await expect(apply).toHaveText('Mark this plan as applied');
  await expect(page.locator('#exportHistory')).toBeHidden();
});

test('the offline shell includes all three illustrations, local fonts and the interactive advisor',async({page,context,browserName})=>{
  const external=[];
  page.on('request',req=>{
    const url=new URL(req.url());
    if(url.protocol.startsWith('http')&&url.hostname!=='127.0.0.1')external.push(url.href);
  });
  await page.goto('/index.html');
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const missing=await page.evaluate(async()=>{
    const files=['guide.html','methodology.html','validation.html','offline.html','icons/mark.svg',
      'icons/spiral.webp','icons/gear.webp','icons/wave.webp',
      ...['latin','latin-ext'].flatMap(range=>[500,700,800].map(w=>'fonts/manrope-'+range+'-'+w+'-normal.woff2')),
      ...Array.from(document.scripts,s=>s.src)];
    const missing=[];
    for(const file of files)if(!await caches.match(file))missing.push(file);
    return missing;
  });
  expect(missing).toEqual([]);
  // WebKit's offline emulation also blocks service-worker navigations.
  if(browserName!=='webkit'){
    await context.setOffline(true);
    await page.reload();
  }
  for(const name of ['Helical gear','Wave lamp','Spiral vase']){
    await page.locator('#nextModel').press('Enter');
    await expect(page.locator('#modelName')).toHaveText(name);
    await page.locator('#modelArt').evaluate(img=>img.decode());
    expect(await page.locator('#modelArt').evaluate(img=>img.getAnimations().length)).toBe(0);
  }
  await page.locator('#tryExample').click();
  await expect(page.locator('.variant-card')).toHaveCount(4);
  expect(external).toEqual([]);
});
