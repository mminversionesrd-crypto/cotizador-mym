const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
(async () => {
 const browser = await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const output = process.env.PRINT_OUTPUT || path.resolve(__dirname,'../test-results/optimal-print');fs.mkdirSync(output,{recursive:true});
 try {
  const page = await browser.newPage({viewport:{width:1440,height:1000}});
  await page.addInitScript(()=>{window.__nativePrintCalls=0;window.print=()=>{window.__nativePrintCalls++;};});
  page.setDefaultTimeout(10000);
  await page.route('https://**',r=>r.abort());
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  assert(await page.evaluate(()=>Boolean(window.OptimalPrint)), 'Motor de impresión disponible');
  await page.locator('[data-system-tool="quote"]').click();
  await page.locator('#sidebarPlanBtn').click();
  await page.locator('.plan-dialog__footer label').filter({hasText:'Amortización'}).click();
  await page.locator('#confirmPrintBtn').click();
  await page.locator('#optimalPrintDialog').waitFor({state:'visible'});
  await page.waitForFunction(()=>!document.querySelector('#optimalPrintStatus').textContent.includes('Componiendo'));
  assert.equal(await page.locator('#optimalPrintDialog').getAttribute('data-ready'),'true',await page.locator('#optimalPrintStatus').innerText());
  const frame = page.frames().find(f=>f.name()==='optimalPrintFrame');assert(frame,'Vista previa compartida');
  await page.locator('[name=units]').selectOption('in');assert.equal(Number(await page.locator('[name=top]').inputValue()),0.5);assert.equal(Number(await page.locator('[name=width]').inputValue()),8.5);
  await page.locator('[data-op=apply]').click();await page.waitForFunction(()=>document.querySelector('#optimalPrintDialog').dataset.ready==='true');assert.equal(await page.evaluate(()=>OptimalPrint.profile.top),12.7);
  await page.locator('[name=units]').selectOption('mm');assert.equal(Number(await page.locator('[name=top]').inputValue()),12.7);
  await page.locator('[name=fontFamily]').selectOption('Myriad Pro');await page.locator('[data-op=apply]').click();await page.waitForFunction(()=>!document.querySelector('#optimalPrintStatus').textContent.includes('Componiendo'));assert.equal(await page.locator('#optimalPrintDialog').getAttribute('data-ready'),'true',await page.locator('#optimalPrintStatus').innerText());
  const font=await frame.locator('.op-body .print-hero p').evaluate(n=>getComputedStyle(n).fontFamily);assert.match(font,/Myriad Pro/);
  const geometry=await frame.evaluate(()=>Array.from(document.querySelectorAll('.op-page')).map(p=>{
   const r=p.getBoundingClientRect(),s=p.querySelector('.op-signatures');return {height:r.height,overflow:p.scrollHeight-p.clientHeight,gap:s?r.bottom-s.getBoundingClientRect().bottom:null};
  }));
  assert(geometry.length);assert(geometry.every(p=>p.overflow<=2),JSON.stringify(geometry));
  assert(geometry.filter(p=>p.gap!==null).every(p=>p.gap>=45&&p.gap<82),JSON.stringify(geometry));
  const printPage = await browser.newPage();await printPage.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);await printPage.setContent(await frame.content());
  const metrics=()=>{const nodes=document.querySelectorAll('#optimalPages .op-page *');return Array.from(nodes).map(n=>{const r=n.getBoundingClientRect();return [r.width,r.height,getComputedStyle(n).fontSize];});};
  await printPage.setViewportSize({width:1200,height:1000});await printPage.evaluate(()=>document.fonts.ready);const before=await printPage.evaluate(metrics);await printPage.setViewportSize({width:816,height:1056});await printPage.emulateMedia({media:'print'});const after=await printPage.evaluate(metrics);assert.deepEqual(after,before,'Vista previa e impresión conservan tamaños y tipografía');
  await printPage.pdf({path:path.join(output,'amortizacion-boton-real.pdf'),preferCSSPageSize:true,printBackground:true});
  await printPage.close();
  await page.locator('[name="paper"]').selectOption('A4');await page.locator('[data-op="apply"]').click();
  await page.waitForFunction(()=>document.querySelector('#optimalPrintDialog').dataset.ready==='true');
  assert.match(await page.locator('#optimalPrintStatus').innerText(),/A4/);
  await page.locator('[name=fontFamily]').selectOption('Georgia');await page.locator('[name=font]').fill('12');await page.locator('[data-op=apply]').click();await page.waitForFunction(()=>document.querySelector('#optimalPrintDialog').dataset.ready==='true');
  const typography=await frame.locator('.op-body .print-hero p').evaluate(n=>({font:getComputedStyle(n).fontFamily,size:getComputedStyle(n).fontSize}));assert.match(typography.font,/Georgia/);assert.equal(typography.size,'16px');
  await page.locator('[data-op=apply]').click();await page.locator('[name=left]').fill('18');await page.waitForTimeout(150);assert.equal(await page.locator('#optimalPrintDialog').getAttribute('data-ready'),'false');assert(await page.locator('[data-op=print]').isDisabled(),'Un perfil editado no habilita una composición antigua');
  await page.locator('[name="top"]').fill('500');await page.locator('[data-op="apply"]').click();
  assert.match(await page.locator('#optimalPrintStatus').innerText(),/márgenes|útil/i);
  await page.locator('[data-op=reset]').click();await page.waitForFunction(()=>document.querySelector('#optimalPrintDialog').dataset.ready==='true');
  for(const [paper,orientation]of [['Legal','landscape'],['Custom','portrait']]){await page.locator('[name=paper]').selectOption(paper);await page.locator('[name=orientation]').selectOption(orientation);if(paper==='Custom'){await page.locator('[name=width]').fill('216');await page.locator('[name=height]').fill('330');}await page.locator('[data-op=apply]').click();await page.waitForFunction(()=>document.querySelector('#optimalPrintDialog').dataset.ready==='true');}
  await page.locator('[data-op=close]').click();
  await page.evaluate(()=>{const section=document.createElement('section');section.innerHTML='<h2>Dos tablas</h2><div>'+[1,2].map(k=>'<table><thead><tr><th>Control</th></tr></thead><tbody>'+Array.from({length:20},(_,i)=>'<tr><td>TEST-'+k+'-'+i+'</td></tr>').join('')+'</tbody></table>').join('')+'</div><p>CIERRE-UNICO</p>';document.querySelector('#printReport').append(section);document.body.dataset.printTarget='quote';window.print();});
  await page.waitForFunction(()=>document.querySelector('#optimalPrintDialog').dataset.ready==='true');
  const text=await frame.locator('#optimalPages').innerText();assert.equal((text.match(/CIERRE-UNICO/g)||[]).length,1);for(let k=1;k<=2;k++)for(let i=0;i<20;i++)assert.equal(text.split('TEST-'+k+'-'+i+'\n').length-1,1,'Fila única '+k+'/'+i);
  await page.locator('[data-op=close]').click();await page.evaluate(async()=>{document.body.dataset.printTarget='notarial-promissory';await OptimalPrint.open();});assert.equal(await page.evaluate(()=>window.__nativePrintCalls),1);assert.equal(await page.locator('#optimalPrintDialog').isVisible(),false,'Pagaré conserva recorrido propio');
  console.log('PASS: botón real, vista previa, geometría, PDF, cambio A4 y perfil imposible.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
