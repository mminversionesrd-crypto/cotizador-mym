const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:1000}}), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>r.abort());
  const url=pathToFileURL(path.resolve('index.html')).href;
  const output=path.resolve(process.env.VEHICLE_PRINT_OUTPUT||'test-results/vehicle-documents');
  await page.goto(url);await page.evaluate(()=>SystemHome.openTool('document-motorcycles'));
  const form=page.locator('#vehicleDocumentsForm');
  const values={firstNames:'CLIENTE DE',lastNames:'PRUEBA',id:'001-0000000-0',address:'Calle de prueba, La Vega',phone:'809-555-0100',brand:'Suzuki',model:'Address 110',color:'Negro',year:'2026',chassis:'PRUEBA123456789',price:'160000',discount:'2000',date:'2026-12-04'};
  for(const [key,value] of Object.entries(values)) await form.locator(`[name="${key}"]`).fill(value);
  fs.mkdirSync(output,{recursive:true});
  for(const kind of ['invoice','route','warranty','received']){
   await page.locator(`[data-vdoc-kind=${kind}]`).click();await page.locator('[data-vdoc-prepare]').click();
   await page.waitForFunction(()=>!document.querySelector('[data-vdoc-print]').disabled);
   if(kind!=='invoice'){const legal=await page.locator('#vehicleDocumentsReport').innerText();assert.doesNotMatch(legal,/no aceptamos cambios|no podrá realizarse devolución|permita transitar/i);if(kind==='route')assert.match(legal,/no constituye autorización para transitar/);else assert.match(legal,/358-05/);}
   if(kind==='invoice')assert.match(await page.locator('[data-vdoc-status]').innerText(),/04122026001/);
   await page.locator('[data-vdoc-print]').click();
   await page.waitForFunction(()=>{const s=document.querySelector('#optimalPrintStatus');return s&&!s.textContent.includes('Componiendo');},{},{timeout:15000});
   assert.equal(await page.locator('#optimalPrintDialog').getAttribute('data-ready'),'true',kind+': '+await page.locator('#optimalPrintStatus').innerText());
   const frame=page.frames().find(f=>f.name()==='optimalPrintFrame');
   const footerText=await frame.locator('.vdoc-branded-footer').innerText();for(const required of ['VEGAMOTORS MM','809-832-0442','José Cabrera','Joaquín Gómez','Aprezio','Villa Rosa, La Vega'])assert(footerText.includes(required),required);

   assert.equal(await frame.locator('.op-page').count(),1,kind+' debe ocupar una hoja');
   assert.equal(await frame.locator('.vdoc-logos img').count(),1,'Logo principal único de VegaMotors');
   assert.equal(await frame.locator('.vdoc-logos img').getAttribute('alt'),'VegaMotors');
   assert.equal(await frame.locator('img').count(),2,'Cada documento repite únicamente el logo real como marca de agua');
   {
    assert.equal(await frame.locator('.vdoc-branded-watermark').getAttribute('aria-hidden'),'true');
    assert.equal(await frame.locator('.vdoc-branded-watermark').getAttribute('src'),await frame.locator('.vdoc-logos img').getAttribute('src'));
    assert(await frame.locator('.vdoc-logos img').evaluate(n=>n.getBoundingClientRect().width>=279));
    const logoFit=await frame.locator('.vdoc-logos img').evaluate(img=>{
     const r=img.getBoundingClientRect(), heading=img.closest('header').querySelector('.vdoc-branded-heading').getBoundingClientRect();
     const scale=Math.max(r.width/img.naturalWidth,r.height/img.naturalHeight);
     const positionY=parseFloat(getComputedStyle(img).objectPosition.split(' ')[1])/100;
     const offset=(r.height-img.naturalHeight*scale)*positionY;
     // Visible artwork bounds in the source logo; surrounding pixels are white padding.
     return {gap:r.top-heading.bottom,top:246*scale+offset,bottom:734*scale+offset,height:r.height};
    });
    assert(logoFit.gap>=5&&logoFit.top>=3&&logoFit.bottom<=logoFit.height-3,JSON.stringify(logoFit));
   }
   assert.equal(await page.locator('#optimalPrintSettings [name=fontFamily]').inputValue(),'Myriad Pro');
   assert.match(await frame.locator('.op-page').evaluate(n=>getComputedStyle(n).fontFamily),/Myriad Pro/);
   assert.equal(await frame.locator('.op-body p').first().evaluate(n=>getComputedStyle(n).textAlign),'justify');
   assert(await frame.locator('img').evaluateAll(xs=>xs.every(x=>x.complete&&x.naturalWidth>0)),'Logos disponibles');
   const printPage=await browser.newPage();await printPage.goto(url);await printPage.setContent(await frame.content());await printPage.evaluate(()=>document.fonts.ready);
   await printPage.pdf({path:`${output}/${kind}.pdf`,preferCSSPageSize:true,printBackground:true});
   const pdfContents=fs.readFileSync(`${output}/${kind}.pdf`).toString('latin1');
   assert.match(pdfContents,/MyriadPro-Regular/,'Myriad Pro incorporada en el PDF');
   assert.match(pdfContents,/MyriadPro-Bold/,'Myriad Pro Bold incorporada en el PDF');
   await printPage.screenshot({path:`${output}/${kind}.png`,fullPage:true});await printPage.close();
   await page.locator('[data-op=close]').click();
  }
  await page.locator('[data-vdoc-print]').click();
  await page.waitForFunction(()=>document.querySelector('#optimalPrintDialog')?.dataset.ready==='true');
  await page.locator('#optimalPrintSettings [name=font]').fill('16');
  await page.locator('#optimalPrintSettings [name=signatureSpace]').fill('60');
  await page.locator('[data-op=apply]').click();
  await page.waitForFunction(()=>!document.querySelector('#optimalPrintStatus').textContent.includes('Componiendo'));
  assert.equal(await page.locator('#optimalPrintDialog').getAttribute('data-ready'),'false');
  assert(await page.locator('[data-op=print]').isDisabled());
  await page.locator('[data-op=close]').click();
  await page.reload();await page.evaluate(()=>SystemHome.openTool('document-motorcycles'));
  assert.equal(await page.locator('#vehicleDocumentsForm [name=firstNames]').inputValue(),'CLIENTE DE');
  await page.locator('[data-vdoc-prepare]').click();await page.waitForFunction(()=>!document.querySelector('[data-vdoc-print]').disabled);assert.match(await page.locator('[data-vdoc-status]').innerText(),/04122026001/);
  await page.locator('#vehicleDocumentsForm [name=price]').fill('170000');assert(await page.locator('[data-vdoc-print]').isDisabled());
  await page.locator('[data-vdoc-prepare]').click();await page.waitForFunction(()=>!document.querySelector('[data-vdoc-print]').disabled);assert.match(await page.locator('[data-vdoc-status]').innerText(),/04122026002/);
  await page.locator('#vehicleDocumentsForm [name=paymentMethod]').selectOption('Financiado');
  assert(await page.locator('[data-vdoc-financing]').isVisible());
  await page.locator('[data-vdoc-prepare]').click();
  assert(await page.locator('[data-vdoc-print]').isDisabled());
  assert.match(await page.locator('[data-vdoc-status]').innerText(),/cuota mensual/);
  for(const [key,value] of Object.entries({downPayment:'50000',installment:'6500',financingMonths:'24',receivedAmount:'50000'})) await page.locator(`#vehicleDocumentsForm [name=${key}]`).fill(value);
  await page.locator('[data-vdoc-prepare]').click();
  await page.waitForFunction(()=>!document.querySelector('[data-vdoc-print]').disabled);
  assert.match(await page.locator('[data-vdoc-status]').innerText(),/04122026003/);
  await page.locator('[data-vdoc-print]').click();
  await page.waitForFunction(()=>{const s=document.querySelector('#optimalPrintStatus');return s&&!s.textContent.includes('Componiendo');});
  assert.equal(await page.locator('#optimalPrintDialog').getAttribute('data-ready'),'true',await page.locator('#optimalPrintStatus').innerText());
  const financedFrame=page.frames().find(f=>f.name()==='optimalPrintFrame');
  assert.equal(await financedFrame.locator('.op-page').count(),1);
  const terms=await financedFrame.locator('.vdoc-invoice-financing').innerText();
  for(const value of ['50,000.00','118,000.00','6,500.00','24 meses'])assert(terms.includes(value),value);
  const financedPdf=await browser.newPage();await financedPdf.goto(url);await financedPdf.setContent(await financedFrame.content());await financedPdf.evaluate(()=>document.fonts.ready);
  await financedPdf.pdf({path:path.join(output,'invoice-financed.pdf'),preferCSSPageSize:true,printBackground:true});
  await financedPdf.close();await page.locator('[data-op=close]').click();
  await page.reload();await page.evaluate(()=>SystemHome.openTool('document-motorcycles'));
  assert.equal(await page.locator('#vehicleDocumentsForm [name=financingMonths]').inputValue(),'24');
  await page.locator('[data-vdoc-prepare]').click();await page.waitForFunction(()=>!document.querySelector('[data-vdoc-print]').disabled);
  assert.match(await page.locator('[data-vdoc-status]').innerText(),/04122026003/);
  await page.locator('#vehicleDocumentsForm [name=paymentMethod]').selectOption('Contado');
  assert(await page.locator('[data-vdoc-financing]').isHidden());
  await page.locator('[data-vdoc-prepare]').click();await page.waitForFunction(()=>!document.querySelector('[data-vdoc-print]').disabled);
  assert.equal(await page.locator('#vehicleDocumentsReport .vdoc-invoice-financing').count(),0);
  await page.locator('[data-vdoc-package]').click();assert(await page.locator('#gdocForm').isVisible());
  assert.deepEqual(errors,[]);console.log('PASS: cuatro PDF carta, logos, captura compartida, factura estable y paquete anterior.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
