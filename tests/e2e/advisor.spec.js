const {test,expect}=require('@playwright/test');
const path=require('path');

test.beforeEach(async({page})=>{
  await page.goto('/index.html');
  await page.evaluate(()=>localStorage.clear());
  await page.reload();
});

test('fresh user chooses an owned printer and runs the example',async({page})=>{
  await expect(page.locator('#printerOnboarding')).toContainText('Start by checking');
  await page.locator('#loadExample').click();
  await page.locator('#auditForm button[type=submit]').click();
  await expect(page.locator('.variant-card')).toHaveCount(4);
  await expect(page.locator('#formStatus')).toBeEmpty();
});

test('3MF apply and analyze reaches four plans with decimal slicer values',async({page})=>{
  await page.evaluate(()=>localStorage.setItem('printwatt-language','pl'));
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
  await page.evaluate(()=>localStorage.setItem('printwatt-language','pl'));
  await page.reload();
  await page.locator('#loadExample').click();
  await page.locator('#gcodeFile').setInputFiles(path.join(__dirname,'../../samples/sample-orca.gcode'));
  await expect(page.locator('#gcodeDetected')).toBeVisible();
  await expect(page.locator('#gcodeFields')).toContainText('Model drukarki ze slicera');
  await page.locator('#applyAnalyzeGcode').click();
  await expect(page.locator('.variant-card')).toHaveCount(4);
  await expect(page.locator('#printHours')).toHaveValue(/2\.308/);
});

test('untrusted import metadata is rendered as text, not markup',async({page})=>{
  await page.locator('#gcodeFile').setInputFiles({name:'<img src=x onerror=alert(1)>.gcode',mimeType:'text/plain',buffer:Buffer.from(';TIME:3600\n;MATERIAL:PLA\n')});
  await expect(page.locator('#gcodeSummary strong')).toContainText('<img src=x onerror=alert(1)>.gcode');
  await expect(page.locator('#gcodeSummary img')).toHaveCount(0);
});

test('applied plan history records local impact',async({page})=>{
  await page.locator('#loadExample').click();
  await page.locator('#auditForm button[type=submit]').click();
  await page.locator('.variant-safe .apply-plan').click();
  await expect(page.locator('#historyMetrics')).toContainText('1');
  await expect(page.locator('#historyList article')).toHaveCount(1);
});

test('mobile page and Arabic RTL do not overflow horizontally',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>localStorage.setItem('printwatt-language','ar'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('cached advisor remains available offline',async({page,context})=>{
  await page.evaluate(()=>navigator.serviceWorker.ready);
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveTitle(/PrintWatt Advisor v0\.9 beta/);
  await expect(page.locator('#connectionStatus')).toContainText(/Offline|Pamięć offline/);
  await context.setOffline(false);
});
