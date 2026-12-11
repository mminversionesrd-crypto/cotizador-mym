const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../vehicle-documents-core.js');
const valid=()=>({...C.defaults('2026-12-04'),firstNames:'Cliente',lastNames:'Prueba',id:'00100000000',address:'La Vega',phone:'8095550100',brand:'Suzuki',model:'Address',color:'Negro',year:'2026',chassis:'TEST123',price:'160000',discount:'2000'});
test('importes calculados en centavos con impuesto sobre el subtotal',()=>{
 const result=C.totals({...valid(),taxRate:'18',other:'100',receivedAmount:'50000'});
 assert.equal(result.total,18654000);assert.equal(result.balance,13654000);
});
test('número estable al reimprimir y consecutivo por día',()=>{
 const db={invoices:[]},v=valid();
 assert.equal(C.reserveInvoice(db,'a',v),'04122026001');
 assert.equal(C.reserveInvoice(db,'a',v),'04122026001');
 assert.equal(C.reserveInvoice(db,'b',v),'04122026002');
 assert.equal(C.reserveInvoice(db,'a',{...v,date:'2026-12-05'}),'05122026001');
 assert.equal(C.reserveInvoice(db,'a',{...v,price:'170000'}),'04122026003');
});
test('validación bloquea fechas falsas, descuento excesivo y montos inválidos',()=>{
 assert.equal(C.validDate('2026-02-30'),false);
 for(const extra of [{price:'NaN'},{discount:'200000'},{receivedAmount:'200000'},{taxRate:'101'},{firstNames:''}])assert(C.validate({...valid(),...extra},'invoice').length);
 assert.deepEqual(C.validate({...valid(),price:''},'route'),[]);
});
test('financiamiento exige inicial, cuota mensual y meses válidos',()=>{
 const v={...valid(),paymentMethod:'Financiado',downPayment:'50000',installment:'6500',financingMonths:'24'};
 assert.deepEqual(C.validate(v,'invoice'),[]);
 assert.deepEqual(C.validate({...v,paymentMethod:'Mixto'},'invoice'),[]);
 for(const extra of [{downPayment:''},{downPayment:'158000'},{downPayment:'-1'},{downPayment:'Infinity'},{installment:'0'},{installment:''},{financingMonths:'0'},{financingMonths:'1.5'},{financingMonths:'121'}]) assert(C.validate({...v,...extra},'invoice').length,JSON.stringify(extra));
 assert.deepEqual(C.validate({...valid(),paymentMethod:'Contado',financingMonths:'',installment:''},'invoice'),[]);
});
test('conserva números anteriores de contado al agregar campos de financiamiento',()=>{
 const legacy=valid();for(const key of C.authorizationFields)delete legacy[key];delete legacy.downPayment;delete legacy.installment;delete legacy.financingMonths;
 const db={invoices:[{draftId:'legacy',fingerprint:JSON.stringify(legacy),number:'04122026001'}]};
 assert.equal(C.reserveInvoice(db,'legacy',{...legacy,downPayment:'',installment:'',financingMonths:''}),'04122026001');
 assert.equal(C.reserveInvoice(db,'legacy',{...legacy,paymentMethod:'Financiado',downPayment:'50000',installment:'6500',financingMonths:'24'}),'04122026002');
});
test('autorización usa solo cliente, fecha y autorizado; no exige vehículo ni venta',()=>{
 const v={...C.defaults('2026-12-05'),firstNames:'Cliente',lastNames:'Prueba',id:'00100000000',address:'La Vega',phone:'8095550100',authorizedParty:'jose'};
 assert.deepEqual(C.validate(v,'authorization'),[]);
 assert.deepEqual(C.validate({...v,authorizedParty:'jarvis'},'authorization'),[]);
 assert(C.validate({...v,authorizedParty:''},'authorization').some(e=>e.includes('Selecciona')));
 assert(C.validate({...v,authorizedAddress:''},'authorization').length);
 assert(C.validate({...v,creditScope:'unknown'},'authorization').length);
 const company={...v,authorizedParty:'company',authorizedCompany:'Empresa Prueba SRL',authorizedRnc:'123456789'};
 assert.deepEqual(C.validate(company,'authorization'),[]);
 assert(C.validate({...company,authorizedCompany:''},'authorization').length);
 assert(C.validate({...company,authorizedRnc:'123'},'authorization').length);
});
test('cambiar el autorizado no renumera facturas existentes',()=>{
 const db={invoices:[]},v=valid();
 assert.equal(C.reserveInvoice(db,'a',v),'04122026001');
 assert.equal(C.reserveInvoice(db,'a',{...v,authorizedParty:'company',authorizedCompany:'Empresa Prueba SRL',authorizedRnc:'123456789',creditScope:'consultation-reporting'}),'04122026001');
});

test('pagaré y checklist no renumeran una factura ya reservada',()=>{
 const v=valid(),db={invoices:[]};const first=C.reserveInvoice(db,'expediente',v);
 assert.equal(C.reserveInvoice(db,'expediente',{...v,notarial:{principal:'100000',variant:'vehicle-double'},checklist:{'document-0':'done'}}),first);
 assert.equal(db.invoices.length,1);
});

test('la frecuencia visible en factura y el capital al término cambian su versión',()=>{
 const db={invoices:[]},v={...valid(),paymentMethod:'Financiado',downPayment:'20000',installment:'10000',financingMonths:'12',creditInitialized:true,creditPeriods:'12',creditFrequency:'weekly',creditMethod:'absolute'};
 const first=C.reserveInvoice(db,'moto',v);const second=C.reserveInvoice(db,'moto',{...v,creditFrequency:'biweekly'});assert.notEqual(first,second);
 assert.notEqual(second,C.reserveInvoice(db,'moto',{...v,creditFrequency:'biweekly',creditMethod:'bullet'}));
});
