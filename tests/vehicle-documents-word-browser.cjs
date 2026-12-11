const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await b.newPage({viewport:{width:1600,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());await page.goto(pathToFileURL(path.resolve('index.html')).href);await page.evaluate(()=>VehicleDocuments.open());
 const output=process.env.WORD_OUTPUT||'test-results/word-documents';fs.mkdirSync(output,{recursive:true});
 const fill=async(id,values)=>page.evaluate(({id,values})=>{const f=document.getElementById(id);for(const[k,v]of Object.entries(values)){if(!f.elements[k])throw Error(k);f.elements[k].value=v;f.elements[k].dispatchEvent(new Event('input',{bubbles:true}));}f.dispatchEvent(new Event('change',{bubbles:true}));},{id,values});
 await fill('vehicleDocumentsForm',{firstNames:'ANA MARIA',lastNames:'PRUEBA',id:'00112345678',address:'CALLE CENTRAL, VILLA ROSA, LA VEGA',phone:'8095550100',brand:'SUZUKI',model:'ADDRESS 110',color:'BLANCA',year:'2026',chassis:'CE47A-108257',price:'150000',paymentMethod:'Financiado',downPayment:'50000',installment:'11333.33',financingMonths:'12',date:'2026-12-10'});
 const results=[];
 async function download(kind,id=kind){
  const download=page.waitForEvent('download',{timeout:30000});await page.locator('[data-vdoc-word]').click();
  let file;try{file=await download;}catch(e){console.log('EXPORT ERROR',kind,await page.locator('[data-vdoc-status]').textContent(),await page.locator('[data-word-status],#optimalPrintStatus').allTextContents());throw e;}
  await file.saveAs(path.join(output,id+'.docx'));
  const data=await page.evaluate(()=>{const c=VehicleDocuments.exportContext(),d=document.querySelector('#notarialPrintDialog[open]')||document.querySelector('#optimalPrintDialog[open]');const pages=c.kind==='promissory'?[...d.querySelectorAll('.notarial-modal-preview .notarial-print-page')]:[...d.querySelector('iframe').contentDocument.querySelectorAll('.op-page')];return {context:c,pages:pages.length,text:pages.map(p=>p.textContent).join('\n')};});
  results.push({id,...data});
  const frame=page.frames().find(f=>f.name()==='optimalPrintFrame');if(kind!=='promissory'){
   const copy=await b.newPage();await copy.route('https://**',r=>r.abort());await copy.goto(pathToFileURL(path.resolve('index.html')).href);await copy.setContent(await frame.content());await copy.pdf({path:path.join(output,id+'-reference.pdf'),preferCSSPageSize:true,printBackground:true});await copy.close();
  }else await page.pdf({path:path.join(output,id+'-reference.pdf'),preferCSSPageSize:true,printBackground:true});
  await page.locator('#notarialPrintDialog[open] [data-np=close],#optimalPrintDialog[open] [data-op=close]').click();
 }
 for(const kind of ['invoice','route','warranty','received','authorization','amortization']){
  await page.locator(`[data-vdoc-kind=${kind}]`).click();if(kind==='amortization')await fill('vehicleDocumentsForm',{creditPrincipal:'100000',creditRate:'3',creditPeriods:'12',creditFrequency:'monthly',creditMethod:'absolute',creditFirstDueDate:'2027-01-10'});
  if(kind==='authorization')await fill('vehicleDocumentsForm',{authorizedParty:'jose'});await download(kind);
 }
 await page.locator('[data-vdoc-kind=amortization]').click();await fill('vehicleDocumentsForm',{creditPeriods:'120'});await download('amortization','amortization-long');
 await page.locator('[data-vdoc-kind=promissory]').click();await fill('notarialPromissoryForm',{actNumber:'414',folioStart:'801',principal:'100000',agreedPayment:'11333.33',rate:'3',installments:'12',lateRate:'2.5',debtorHouseNumber:'2',debtorSector:'VILLA ROSA',disbursementDate:'2026-12-10',firstDueDate:'2027-01-10'});
 for(const double of [false,true]){
  await page.locator(`[data-notarial-variant=vehicle-${double?'double':'single'}]`).click();if(double)await fill('notarialPromissoryForm',{codebtorName:'LUIS PRUEBA',codebtorId:'00212345678',codebtorAddress:'CALLE SEGUNDA',codebtorHouseNumber:'20',codebtorSector:'CENTRO'});
  await page.locator('[data-notarial-step="4"]').click();await download('promissory',double?'promissory-double':'promissory-single');
 }
 await page.locator('[data-vdoc-kind=checklist]').click();await page.locator('#manualChecklistForm [name=document-0][value=done]').check();await page.locator('#manualChecklistForm [name=executive]').fill('JOSE ANIBAL MORONTA MEJIA');await download('checklist');
 fs.writeFileSync(path.join(output,'reference.json'),JSON.stringify(results,null,2));assert.deepEqual(errors,[]);assert.equal(results.length,10);console.log('PASS: diez DOCX desde botones reales, ocho documentos, pagarés uno/dos y amortización larga.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
