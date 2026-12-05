const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
  const url=pathToFileURL(path.resolve('index.html')).href,output=path.resolve(process.env.VEHICLE_PRINT_OUTPUT||'test-results/credit-authorization');fs.mkdirSync(output,{recursive:true});
  await page.goto(url);await page.evaluate(()=>SystemHome.openTool('document-motorcycles'));
  await page.locator('[data-vdoc-kind=authorization]').click();
  assert(await page.locator('#vdocVehicle').isHidden());
  assert(await page.locator('#vehicleDocumentsForm [name=price]').isHidden());
  const form=page.locator('#vehicleDocumentsForm');
  for(const [key,value]of Object.entries({firstNames:'CLIENTE DE',lastNames:'PRUEBA',id:'001-0000000-0',address:'Calle de prueba, La Vega',phone:'8095550100',date:'2026-12-05'}))await form.locator(`[name=${key}]`).fill(value);
  await page.locator('[data-vdoc-prepare]').click();assert(await page.locator('[data-vdoc-print]').isDisabled());
  assert.match(await page.locator('[data-vdoc-status]').innerText(),/Selecciona a quién/);
  for(const [party,name]of [['jose','José Aníbal Moronta Mejía'],['jarvis','Jarvis Miguel Moronta Mejía'],['company','EMPRESA DE PRUEBA SRL']]){
   await form.locator('[name=authorizedParty]').selectOption(party);
   if(party==='company'){
    assert(await page.locator('[data-vdoc-authorized-company]').isVisible());
    await page.locator('[data-vdoc-prepare]').click();assert(await page.locator('[data-vdoc-print]').isDisabled());
    await form.locator('[name=authorizedCompany]').fill(name);await form.locator('[name=authorizedRnc]').fill('123456789');
    await form.locator('[name=creditScope]').selectOption('consultation-reporting');
   }else assert(await page.locator('[data-vdoc-authorized-company]').isHidden());
   await page.locator('[data-vdoc-prepare]').click();await page.waitForFunction(()=>!document.querySelector('[data-vdoc-print]').disabled);
   await page.locator('[data-vdoc-print]').click();await page.waitForFunction(()=>{const s=document.querySelector('#optimalPrintStatus');return s&&!s.textContent.includes('Componiendo');});
   assert.equal(await page.locator('#optimalPrintDialog').getAttribute('data-ready'),'true',await page.locator('#optimalPrintStatus').innerText());
   const frame=page.frames().find(f=>f.name()==='optimalPrintFrame');assert.equal(await frame.locator('.op-page').count(),1);
   assert.deepEqual(await frame.locator('.vdoc-logos img').evaluateAll(xs=>xs.map(x=>x.alt)),['M&M Inversiones','VegaMotors']);
   assert(await frame.locator('img').evaluateAll(xs=>xs.every(x=>x.complete&&x.naturalWidth>0)));
   assert.equal(Number(await page.locator('#optimalPrintSettings [name=lineHeight]').inputValue()),1.5);
   const spacing=await frame.locator('.op-body>p').evaluateAll(xs=>xs.map(x=>{const s=getComputedStyle(x);return {font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),paragraph:parseFloat(s.marginBottom)};}));
   assert(spacing.length>=4&&spacing.every(x=>Math.abs(x.line/x.font-1.5)<.01&&Math.abs(x.paragraph/x.font-1.5)<.01),JSON.stringify(spacing));
   const body=await frame.locator('.op-body').innerText();
   const footerText=await frame.locator('.vdoc-branded-footer').innerText();for(const required of ['VEGAMOTORS MM','809-832-0442','José Cabrera','Joaquín Gómez','Aprezio','Villa Rosa, La Vega'])assert(footerText.includes(required),required);
assert(body.includes(name));
   assert(!body.includes(party==='jose'?'Jarvis Miguel Moronta Mejía':'José Aníbal Moronta Mejía'));
   assert.match(body,/dos \(2\) años/);assert(!body.includes('288-05'));assert(!body.includes('CINCO'));
   assert.equal(await frame.locator('.op-signatures>div').count(),1);
   assert.equal(body.includes('Alcance adicional expresamente seleccionado'),party==='company');
   const pdf=await browser.newPage();await pdf.goto(url);await pdf.setContent(await frame.content());await pdf.evaluate(()=>document.fonts.ready);
   await pdf.pdf({path:path.join(output,`authorization-${party}.pdf`),preferCSSPageSize:true,printBackground:true});
   await pdf.close();await page.locator('[data-op=close]').click();
  }
  await page.locator('[data-vdoc-save]').click();await page.reload();await page.evaluate(()=>SystemHome.openTool('document-motorcycles'));await page.locator('[data-vdoc-kind=authorization]').click();
  assert.equal(await form.locator('[name=authorizedParty]').inputValue(),'company');assert.equal(await form.locator('[name=authorizedCompany]').inputValue(),'EMPRESA DE PRUEBA SRL');
  await form.locator('[name=authorizedParty]').selectOption('jose');await page.locator('[data-vdoc-prepare]').click();await page.waitForFunction(()=>!document.querySelector('[data-vdoc-print]').disabled);
  assert(!(await page.locator('#vehicleDocumentsReport').innerText()).includes('EMPRESA DE PRUEBA SRL'));
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);console.log('PASS: tres autorizados, empresa requerida, alcance explícito, datos sin vehículo, firma única, PDF carta y restauración.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
