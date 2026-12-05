'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.stack));
    await page.route('https://**', (route) => route.abort());
    await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    assert.ok(await page.locator('.desk-commandbar').isVisible());
    assert.ok(await page.locator('.desk-recent').isVisible());

    await page.locator('.desk-commandbar [data-system-documents]').click();
    await page.locator('.system-palette[open]').waitFor();
    assert.ok(await page.locator('[data-palette-tool=transfer-checklist]').isVisible());
    await page.locator('[data-palette-tool=transfer-checklist]').click();
    assert.ok(await page.locator('#transferChecklistForm').isVisible());
    await page.keyboard.press('Control+k');
    assert.ok(await page.locator('.system-palette[open]').isVisible());
    await page.keyboard.press('Escape');

    await page.evaluate(() => SystemHome.show());
    await page.screenshot({ path: path.join(os.tmpdir(), 'crm-redesign-home.png'), fullPage: true });
    await page.evaluate(() => {
      const operation = OperationCore.create('personal_loan');
      operation.people.customer.fullName = 'Cliente de prueba de interfaz';
      operation.proposal.principal = 50000;
      operation.crm = {
        stage: 'review', owner: 'Jefry Miguel Subí Ynfante',
        nextAction: 'Revisar documentos', due: PerformanceCore.day(), history: []
      };
      OperationRepository.save(operation);
      SystemHome.show();
    });
    await page.locator('[data-system-operation]').first().click();
    await page.locator('#fcrmDialog').waitFor();
    assert.match(await page.locator('.desk-stage-track [aria-current=step]').innerText(), /Revisión del oficial/);
    await page.keyboard.press('Escape');

    await page.evaluate(() => SystemHome.openTool('quote'));
    await page.locator('.quote-edit-amounts>summary').click();
    assert.ok(await page.locator('.quote-editor-dialog[open]').isVisible());
    await page.locator('.quote-editor-dialog[open] footer .quiet-btn').click();
    await page.evaluate(() => SystemHome.openTool('document-motorcycles'));
    assert.ok(await page.locator('#vehicleDocumentsForm').isVisible());

    const tools = await page.evaluate(() => SystemNavigation.groupsFor()
      .flatMap((group) => group.tools).filter((tool) => !tool.href).map((tool) => tool.id));
    for (const id of tools) {
      await page.evaluate((id) => SystemHome.openTool(id), id);
      assert.ok(await page.locator('.desk-commandbar').isVisible(), id);
      await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close()));
    }
    await page.evaluate(() => SystemHome.show());
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Inicio móvil');
    await page.locator('#systemMenuToggle').click();
    assert.equal(await page.locator('#systemMenuToggle').getAttribute('aria-expanded'), 'true');
    await page.locator('#systemSidebar [data-system-area=business]').click();
    assert.equal(await page.locator('#systemMenuToggle').getAttribute('aria-expanded'), 'false');
    const overflowing = [];
    for (const id of tools) {
      await page.evaluate((id) => SystemHome.openTool(id), id);
      if (!await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)) overflowing.push(id);
      await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close()));
    }
    console.log('Mobile overflow:', overflowing);
    assert.deepEqual(overflowing, []);
    assert.deepEqual(errors, []);
    console.log('PASS: dashboard, quick menu, Ctrl+K, drawer, quote dialogs and ' + tools.length + ' tools on desktop/mobile.');
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
