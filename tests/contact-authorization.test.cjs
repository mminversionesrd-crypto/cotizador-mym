const {test}=require('node:test'),assert=require('node:assert/strict');
const C=require('../contact-authorization.js');
const data={date:'2026-12-07',reference:'AUT-PRUEBA',branch:'VegaMotors',staff:'Ejecutivo de prueba',clientName:'Cliente de prueba',clientId:'00112345678',phone:'8095550100',email:'prueba@example.com',address:'Calle de prueba, La Vega',loanNumber:'PRE-001'};
const checks=C.channels.map((item,i)=>({item,checked:i===0}));
test('requiere consentimiento explícito y datos de contacto adecuados al canal',()=>{
 assert.equal(C.validate(data,checks),null);
 assert.equal(C.validate(data,checks.map(c=>({...c,checked:false}))).field,'check_0');
 assert.equal(C.validate({...data,phone:''},checks).field,'phone');
 assert.equal(C.validate({...data,email:''},checks.map((c,i)=>({...c,checked:i===2}))).field,'email');
 assert.equal(C.validate({...data,date:'2026-02-30'},checks).field,'date');
 assert.equal(C.validate({...data,loanNumber:''},checks).field,'loanNumber');
});
test('codeudor opcional completo y distinto; entidad Otra debe identificarse',()=>{
 assert.equal(C.validate({...data,coDebtor:'Otra persona'},checks).field,'coDebtorId');
 assert.equal(C.validate({...data,coDebtor:'Otra persona',coDebtorId:data.clientId,coDebtorPhone:'8095550101'},checks).field,'coDebtorId');
 assert.equal(C.validate({...data,branch:'Otra'},checks).field,'entityName');
 assert.equal(C.validate({...data,branch:'Otra',entityName:'Entidad de prueba'},checks),null);
});
test('el documento conserva selecciones, datos y límites de la autorización sin marcado inyectado',()=>{
 const html=C.render({...data,clientName:'<script>Prueba</script>'},checks);
 assert(!html.includes('<script>'));assert(html.includes('&lt;script&gt;'));
 assert(html.includes('sin divulgar la existencia, monto o estado de la deuda'));
 assert(html.includes('no permite débitos automáticos'));
 assert.equal((html.match(/class="is-selected"/g)||[]).length,1);
 assert(!html.includes('________________'));assert(!html.includes('Codeudor</small>'));
});
