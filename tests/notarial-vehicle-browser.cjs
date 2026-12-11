const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
  await page.addInitScript(()=>{window.__notarialPrints=0;window.print=()=>window.__notarialPrints++;});
  await page.goto(pathToFileURL(path.resolve('index.html')).href);
  await page.locator('[data-workspace-target="notarial-promissory"]').evaluate(n=>n.click());
  page.setDefaultTimeout(10000);
  const form=page.locator('#notarialPromissoryForm'),report=page.locator('#notarialPromissoryPrintReport');
  const fill=async(values)=>page.evaluate(values=>{const f=document.querySelector('#notarialPromissoryForm');for(const[name,value]of Object.entries(values)){const n=f.elements[name];if(n.type==='checkbox')n.checked=value;else n.value=value;n.dispatchEvent(new Event('input',{bubbles:true}));}f.dispatchEvent(new Event('change',{bubbles:true}));},values);
  await fill({actNumber:'407',folioStart:'785',actDate:'2026-12-05',debtorName:'ANA MARIA PRUEBA',debtorGender:'female',debtorId:'00112345678',debtorAddress:'CALLE CENTRAL',debtorHouseNumber:'40',debtorSector:'VILLA ROSA',principal:'98000',rate:'3',installments:'18',lateRate:'2.5',disbursementDate:'2026-12-05',firstDueDate:'2027-01-05'});
  await form.locator('[data-notarial-variant=vehicle-single]').click();
  assert(await form.locator('[name=vehicleBrand]').isEnabled());
  await page.locator('[data-notarial-step="4"]').click();await form.locator('[data-notarial-print]').click();
  assert.equal(await page.evaluate(()=>window.__notarialPrints),0);assert.match(await form.locator('[data-notarial-status]').innerText(),/marca/);
  await fill({vehicleBrand:'Suzuki',vehicleModel:'Address',vehicleYear:'1994',vehicleColor:'Negro',vehiclePlate:'En trámite',vehicleChassis:'CE47A-135024',codebtorName:'LUIS PRUEBA',codebtorId:'00212345678',codebtorAddress:'CALLE SEGUNDA',codebtorHouseNumber:'20',codebtorSector:'CENTRO'});
  assert.equal(await form.locator('[name=vehicleRegistration]').count(),0);
  assert.equal(await form.locator('[name=loanPurpose]').count(),0);
  assert.equal(await form.locator('[name=disbursementConfirmed]').count(),0);
  await fill({marginLeft:'18',marginRight:'18'});
  await page.waitForTimeout(250);
  assert.match(await page.locator('#notarialPageMargins').textContent(),/18mm/);
  await fill({marginLeft:'15.7',marginRight:'15.7'});
  fs.mkdirSync('test-results/notarial-vehicle' ,{recursive:true});let printCalls=0;
  for(const [variant,font]of [['single','courier'],['double','courier'],['vehicle-single','courier'],['vehicle-double','courier'],['vehicle-single','myriad'],['vehicle-double','arial']]){
   await page.emulateMedia({media:'screen'});await form.locator(`[data-notarial-variant="${variant}"]`).click();await fill({printFont:font});
   const guaranteed=variant.startsWith('vehicle'),double=variant.endsWith('double');
   assert.equal(await form.locator('[name=vehicleBrand]').isEnabled(),guaranteed);
   await page.locator('[data-notarial-step="4"]').click();
   try{await page.waitForFunction(()=>document.querySelector('[data-notarial-status]').classList.contains('is-success'));}catch(e){console.log(variant,await form.locator('[data-notarial-status]').innerText(),await report.evaluate(n=>n.dataset));throw e;}
   await form.locator('[data-notarial-print]').click();assert.equal(await page.locator('#notarialPrintDialog').getAttribute('data-ready'),'true');
   if(variant==='vehicle-double'&&font==='courier'){
    const dialog=page.locator('#notarialPrintDialog');
    await dialog.locator('[name=marginLeft]').fill('16');
    assert(await dialog.locator('[data-np=print]').isDisabled());
    await dialog.locator('[data-np=apply]').click();
    await page.waitForFunction(()=>document.querySelector('#notarialPrintDialog').dataset.ready==='true');
    assert.equal(await form.locator('[name=marginLeft]').inputValue(),'16');
    assert.equal(await dialog.locator('.notarial-print-page').count(),2);assert.equal(await dialog.locator('.notarial-print-header').first().evaluate(n=>getComputedStyle(n).display),'grid');
    await dialog.screenshot({path:'test-results/notarial-vehicle/print-dialog.png'});
   }
   await page.locator('#notarialPrintDialog [data-np=print]').click();await page.locator('#notarialPrintDialog [data-np=close]').click();try{await page.waitForFunction(n=>window.__notarialPrints===n,++printCalls);}catch(e){console.log(variant,await form.locator('[data-notarial-status]').innerText(),await report.evaluate(n=>({...n.dataset})));throw e;}
   assert.equal(await report.getAttribute('data-pagination-state'),'valid');assert.equal(await report.getAttribute('data-text-integrity'),'valid');
   const text=(await report.locator('.notarial-legal-copy').allTextContents()).join(' ');
   assert.doesNotMatch(text,/solidari|EL\/LOS|DEUDOR\(ES\)/i);
   const ordinals=await report.locator('[data-notarial-article]').allTextContents();
   assert.deepEqual(ordinals,guaranteed?['PRIMERO:','SEGUNDO:','TERCERO:','CUARTO:','QUINTO:','SEXTO:','SÉPTIMO:','OCTAVO:','NOVENO:']:['PRIMERO:','SEGUNDO:','TERCERO:','CUARTO:','QUINTO:','SEXTO:','SÉPTIMO:']);
   assert.equal(text.includes('45-20'),guaranteed);assert.equal(text.includes('CE47A-135024'),guaranteed);
   if(guaranteed)assert.match(text,double?/LOS DEUDORES.*adeudan.*SUZUKI.*ADDRESS.*1994/s:/LA DEUDORA.*adeuda.*SUZUKI.*ADDRESS.*1994/s);
   assert(text.includes('DIECIOCHO (18) MESES'));assert(text.includes('DOS PUNTO CINCO (2.50%)'));
   assert.equal(await report.locator('.notarial-signatures').count(),1);assert.equal(await report.locator('.notarial-signatures>div').count(),double?6:5);
   assert.equal((await report.locator('.notarial-signatures').innerText()).includes('CODEUDOR'),double);
   const count=await report.locator('.notarial-print-page').count();assert.equal(count,2);assert.doesNotMatch(text,/número de registro|capital fue desembolsado|con ocasión de|PENDIENTE DE CONFIRMACIÓN/i);assert.equal(Number(await form.locator('[name=folioEnd]').inputValue()),785+count-1);
   await page.emulateMedia({media:'print'});
   assert(await report.locator('.notarial-print-page').evaluateAll(xs=>xs.every(n=>n.scrollHeight<=n.clientHeight+1&&n.scrollWidth<=n.clientWidth+1)));
   const file=`test-results/notarial-vehicle/${variant}-${font}.pdf`;await page.pdf({path:file,preferCSSPageSize:true,printBackground:true});
   console.log(variant,font,count,file);
  }
  await page.emulateMedia({media:'screen'});await form.locator('[data-notarial-variant=vehicle-double]').click();await fill({codebtorId:'00112345678'});
  await page.locator('[data-notarial-step="4"]').click();await form.locator('[data-notarial-print]').click();assert.match(await form.locator('[data-notarial-status]').innerText(),/persona distinta/);assert.equal(await page.evaluate(()=>window.__notarialPrints),printCalls);
  await fill({codebtorId:'00212345678',vehicleYear:'1800'});await page.locator('[data-notarial-step="4"]').click();await form.locator('[data-notarial-print]').click();assert.match(await form.locator('[data-notarial-status]').innerText(),/1900 y 2100/);
  await fill({vehicleYear:'1994'});await page.locator('[data-notarial-step="3"]').click();await page.setViewportSize({width:390,height:844});
  assert(await form.locator('[name=vehicleChassis]').isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Formulario de garantía en móvil');
  assert.deepEqual(errors,[]);console.log('PASS: cuatro modalidades, dos cláusulas, codeudor sin solidaridad, folios, firmas, PDF y validaciones.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
