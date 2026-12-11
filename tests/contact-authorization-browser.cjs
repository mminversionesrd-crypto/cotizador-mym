const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
 const url=pathToFileURL(path.resolve('index.html')).href,output=path.resolve('test-results/contact-authorization');fs.mkdirSync(output,{recursive:true});await page.goto(url);await page.evaluate(()=>SystemHome.openTool('authorization'));
 const form=page.locator('#documentWorkspace-authorization form'),status=form.locator('.application-status');
 for(const [key,value]of Object.entries({date:'2026-12-07',branch:'VegaMotors',staff:'Jefry Miguel Subí Ynfante',clientName:'CLIENTE DE PRUEBA',clientId:'00112345678',phone:'8095550100',address:'Calle de prueba, Villa Rosa, La Vega',loanNumber:'PRE-2026-001'})){const n=form.locator(`[name=${key}]`);if(key==='branch')await n.selectOption(value);else await n.fill(value);}
 await form.locator('[data-print]').click();assert.match(await status.innerText(),/Selecciona al menos/);assert.equal(await page.locator('#optimalPrintDialog').count(),0);
 await form.locator('[name=check_0]').check();await form.locator('[name=check_1]').check();await form.locator('[name=check_3]').check();
 for(const co of [false,true]){
  if(co){for(const [key,value]of Object.entries({coDebtor:'CODEUDOR DE PRUEBA',coDebtorId:'00212345678',coDebtorPhone:'8095550101'}))await form.locator(`[name=${key}]`).fill(value);}
  await form.locator('[data-print]').click();await page.waitForFunction(()=>{const s=document.querySelector('#optimalPrintStatus');return s&&!s.textContent.includes('Componiendo');});
  assert.equal(await page.locator('#optimalPrintDialog').getAttribute('data-ready'),'true',await page.locator('#optimalPrintStatus').innerText());
  const frame=page.frames().find(f=>f.name()==='optimalPrintFrame');assert.equal(await frame.locator('.op-page').count(),1);
  assert.equal(await frame.locator('.ca-brand img').count(),2);assert(await frame.locator('img').evaluateAll(xs=>xs.every(x=>x.complete&&x.naturalWidth>0)));
  const spacing=await frame.locator('.ca-consent p').evaluateAll(xs=>xs.map(n=>{const s=getComputedStyle(n);return {align:s.textAlign,ratio:parseFloat(s.lineHeight)/parseFloat(s.fontSize)};}));
  assert(spacing.every(x=>x.align==='justify'&&Math.abs(x.ratio-1.25)<.01),JSON.stringify(spacing));
  assert.equal(await frame.locator('.ca-channels .is-selected').count(),3);
  assert.equal(await frame.locator('.op-signatures>div').count(),co?3:2);
  const text=await frame.locator('#optimalPages').innerText();for(const term of ['PRE-2026-001','CLIENTE DE PRUEBA','sin divulgar','no permite débitos automáticos','809-832-0442','José Cabrera'])assert(text.includes(term),term);
  assert.equal(text.includes('CODEUDOR DE PRUEBA'),co);
  assert(await frame.locator('.op-page').evaluateAll(xs=>xs.every(n=>n.scrollHeight<=n.clientHeight+2&&n.scrollWidth<=n.clientWidth+2)));
  const pdf=await browser.newPage();await pdf.goto(url);await pdf.setContent(await frame.content());await pdf.evaluate(()=>document.fonts.ready);await pdf.pdf({path:path.join(output,co?'con-codeudor.pdf':'titular.pdf'),preferCSSPageSize:true,printBackground:true});await pdf.close();
  await page.locator('[data-op=close]').click();
 }
 await form.locator('[name=check_2]').check();await form.locator('[data-print]').click();assert.match(await status.innerText(),/correo electrónico/);
 await form.locator('[name=email]').fill('cliente@example.com');await form.locator('[name=coDebtorId]').fill('00112345678');await form.locator('[data-print]').click();assert.match(await status.innerText(),/personas distintas/);
 await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('PASS: autorización premium, dos logos, Carta, justificado, 1.25, selecciones expresas, firmas e identificación del codeudor.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
