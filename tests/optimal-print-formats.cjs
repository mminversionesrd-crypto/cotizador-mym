const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const {pathToFileURL}=require('node:url');
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const results=[];
try{const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);await page.route('https://**',r=>r.abort());await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
const ids=await page.locator('.document-workspace[id^="documentWorkspace-"]').evaluateAll(ns=>ns.filter(n=>n.querySelector('form [data-print]')).map(n=>n.id.replace('documentWorkspace-','')).filter(id=>!/promissory/.test(id)));
for(const id of ids){try{
 await page.evaluate(id=>{window.selectCotizadorWorkspace(id);const form=document.querySelector('#documentWorkspace-'+id+' form');for(const n of form.querySelectorAll('input,select,textarea')){if(n.readOnly||n.type==='file'||n.type==='checkbox')continue;if(n.tagName==='SELECT'){if(!n.value)n.selectedIndex=1;}else if(n.type==='date')n.value='2026-11-04';else if((n.type==='number'||n.inputMode==='decimal'))n.value='100';else if(n.type==='email')n.value='prueba@example.com';else n.value=/id|cedula/i.test(n.name)?'00112345678':/phone/i.test(n.name)?'8095550101':'Dato de prueba';n.dispatchEvent(new Event('input',{bubbles:true}));}},id);
 if(id==='authorization'){await page.locator('#documentWorkspace-authorization [name=check_0]').check();await page.locator('#documentWorkspace-authorization [name=coDebtorId]').fill('00212345678');}
 await page.locator('#documentWorkspace-'+id+' [data-print]').click();
 assert(!(await page.locator('#documentWorkspace-'+id+' .application-status').getAttribute('class')).includes('is-error'),await page.locator('#documentWorkspace-'+id+' .application-status').innerText());
 await page.locator('#optimalPrintDialog').waitFor({state:'visible'});
 await page.waitForFunction(()=>{const s=document.querySelector('#optimalPrintStatus');return s&&!s.textContent.includes('Componiendo');});
 const status=await page.locator('#optimalPrintStatus').innerText();assert.equal(await page.locator('#optimalPrintDialog').getAttribute('data-ready'),'true',status);
 const frame=page.frames().find(f=>f.name()==='optimalPrintFrame');const layout=await frame.evaluate(()=>Array.from(document.querySelectorAll('.op-page')).map(n=>({overflow:n.scrollHeight-n.clientHeight,body:n.querySelector('.op-body').scrollHeight-n.querySelector('.op-body').clientHeight,closeGap:n.getBoundingClientRect().bottom-n.querySelector('.op-closing').getBoundingClientRect().bottom})));
 assert(layout.every(n=>n.overflow<=2&&n.body<=2&&Math.abs(n.closeGap-48)<2),JSON.stringify(layout));
 results.push({id,ok:true,pages:layout.length});
 if(['payment','disbursement','authorization'].includes(id)){const pdf=await browser.newPage();await pdf.setContent(await frame.content());await pdf.pdf({path:path.resolve(__dirname,'../test-results/optimal-print/'+id+'.pdf'),preferCSSPageSize:true,printBackground:true});await pdf.close();}
 await page.locator('[data-op=close]').click();
}catch(e){results.push({id,ok:false,error:e.message});if(await page.locator('#optimalPrintDialog').isVisible())await page.locator('[data-op=close]').click();}}
console.log(JSON.stringify(results,null,2));fs.mkdirSync(path.resolve(__dirname,'../test-results/optimal-print'),{recursive:true});fs.writeFileSync(path.resolve(__dirname,'../test-results/optimal-print/formats.json'),JSON.stringify(results,null,2));assert(results.length>0&&results.every(r=>r.ok),'Todos los formatos deben pasar');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
