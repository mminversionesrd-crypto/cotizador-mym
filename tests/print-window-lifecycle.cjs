const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage();await page.route('https://**',r=>r.abort());
  await page.goto(pathToFileURL(path.resolve('index.html')).href);
  await page.evaluate(()=>{
   const report=document.querySelector('#printReport');report.innerHTML='<section><h2>Documento de prueba</h2><p>Una sola ventana de impresión.</p></section>';
   document.body.dataset.printTarget='quote';window.print();
  });
  await page.waitForFunction(()=>document.querySelector('#optimalPrintDialog')?.dataset.ready==='true');
  await page.evaluate(()=>{
   window.openCalls=0;window.printCalls=0;
   window.open=()=>{
    window.openCalls++;const iframe=document.createElement('iframe');document.body.append(iframe);
    const events=new EventTarget();
    const popup={document:iframe.contentDocument,closed:false,focus(){},print(){window.printCalls++},close(){this.closed=true;iframe.remove()},addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events),dispatchEvent:events.dispatchEvent.bind(events)};
    window.testPopup=popup;return popup;
   };
   const button=document.querySelector('[data-op=print]');button.click();button.click();
  });
  await page.waitForFunction(()=>window.printCalls>=1);
  assert.equal(await page.evaluate(()=>window.openCalls),1,'Doble clic debe abrir una sola ventana');
  await page.evaluate(()=>document.querySelector('[data-op=print]').click());
  assert.equal(await page.evaluate(()=>window.openCalls),1,'Una ventana pendiente no debe multiplicarse');
  await page.evaluate(()=>window.testPopup.dispatchEvent(new Event('afterprint')));
  assert.equal(await page.evaluate(()=>window.testPopup.closed),true,'Cerrar auxiliar después de imprimir o cancelar');
  await page.locator('[data-op=print]').click();await page.waitForFunction(()=>window.printCalls===2);
  assert.equal(await page.evaluate(()=>window.openCalls),2,'Permitir una impresión nueva al terminar');
  await page.evaluate(()=>{window.testPopup.close();document.querySelector('[data-op=print]').click()});
  await page.waitForFunction(()=>window.printCalls===3);
  await page.evaluate(()=>window.testPopup.dispatchEvent(new Event('afterprint')));
  await page.evaluate(()=>{window.open=()=>null;document.querySelector('[data-op=print]').click()});
  assert.match(await page.locator('#optimalPrintStatus').innerText(),/Permite abrir/);
  const word=await browser.newPage();await word.route('https://**',r=>r.abort());
  await word.goto(pathToFileURL(path.resolve('index.html')).href);
  await word.evaluate(()=>{
   VehicleDocuments.open();const f=document.querySelector('#vehicleDocumentsForm');
   for(const[k,v]of Object.entries({firstNames:'ANA',lastNames:'PRUEBA',id:'00112345678',address:'CALLE CENTRAL',phone:'8095550100',brand:'SUZUKI',model:'ADDRESS',color:'BLANCA',year:'2026',chassis:'CE47A-108257',price:'150000'})){
    f.elements[k].value=v;f.elements[k].dispatchEvent(new Event('input',{bubbles:true}));
   }
  });
  let downloads=0,popups=0;word.on('download',()=>downloads++);word.on('popup',()=>popups++);
  const download=word.waitForEvent('download');await word.locator('[data-vdoc-word]').click();
  assert.match((await download).suggestedFilename(),/\.docx$/);
  await word.waitForFunction(()=>document.querySelector('[data-word-status]')?.textContent.startsWith('Word descargado'));
  assert.equal(downloads,1,'Exportar Word genera una sola descarga');
  assert.equal(popups,0,'Exportar Word no abre ventanas auxiliares');
  console.log('PASS: ventana única, doble clic, cierre al terminar/cancelar, cierre manual y ventanas bloqueadas.');
  console.log('PASS: botón original de Word, una descarga DOCX y cero ventanas nuevas.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
