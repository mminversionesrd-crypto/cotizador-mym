/* Cálculo compartido entre el pagaré y el plan del expediente de motocicletas. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.VehicleCredit=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 'use strict';
 const frequencies={monthly:'Mensual',biweekly:'Quincenal (cada 15 días)',weekly:'Semanal'};
 const methods={absolute:'Saldo absoluto',declining:'Saldo insoluto · cuota fija',bullet:'Interés periódico y capital al término'};
 const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&Number.isFinite(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
 const parsePrincipal=v=>Number(String(v??'').trim().replace(/^RD\$\s*/i,'').replaceAll(',',''));
 const cents=v=>Math.round(parsePrincipal(v)*100);
 const precise=v=>Math.abs(v*100-Math.round(v*100))<.000001;
 function validate(o){
  if(String(o.principal??'').trim()===''||!Number.isFinite(parsePrincipal(o.principal))||parsePrincipal(o.principal)<=0||!precise(parsePrincipal(o.principal))||!Number.isSafeInteger(cents(o.principal)))return{field:'principal',message:'Indica un capital válido mayor que cero, con hasta dos decimales.'};
  if(String(o.rate??'').trim()===''||!Number.isFinite(Number(o.rate))||Number(o.rate)<0||Number(o.rate)>100||!precise(Number(o.rate)))return{field:'rate',message:'Indica una tasa por período entre 0 y 100 %, con hasta dos decimales.'};
  if(!Number.isInteger(Number(o.installments))||Number(o.installments)<1||Number(o.installments)>600)return{field:'installments',message:'Indica una cantidad entera de 1 a 600 cuotas.'};
  if(cents(o.principal)<Number(o.installments))return{field:'installments',message:'El capital es insuficiente para distribuir esa cantidad de cuotas en centavos.'};
  if(!Object.hasOwn(frequencies,o.frequency))return{field:'frequency',message:'Selecciona periodicidad mensual, quincenal o semanal.'};
  if(!Object.hasOwn(methods,o.mode))return{field:'mode',message:'Selecciona el método de cálculo del crédito.'};
  if(!validDate(o.firstDueDate))return{field:'firstDueDate',message:'Indica una fecha válida para la primera cuota.'};
  return null;
 }
 function dueDate(first,index,frequency){
  const d=new Date(first+'T12:00:00Z');
  if(frequency==='monthly'){
   const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+index);
   const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));
  }else d.setUTCDate(d.getUTCDate()+index*(frequency==='weekly'?7:15));
  return d.toISOString().slice(0,10);
 }
 function calculate(o){
  const problem=validate(o);if(problem)throw Object.assign(new Error(problem.message),{field:problem.field});
  const p=cents(o.principal),n=Number(o.installments),r=Number(o.rate)/100,mode=o.mode;
  const flatInterest=Math.round(p*r*n);
  const regular=mode==='absolute'?Math.round((p+flatInterest)/n):mode==='bullet'?Math.round(p*r):Math.round(r?p*r/(1-Math.pow(1+r,-n)):p/n);
  if(!Number.isSafeInteger(regular)||!Number.isSafeInteger(flatInterest))throw Error('Los importes exceden el límite de cálculo. Revisa monto, tasa y plazo.');
  if(mode==='declining'&&n>1&&regular<=Math.round(p*r))throw Error('La cuota no amortiza capital en centavos. Revisa la tasa o el plazo.');
  let balance=p,interestSum=0,total=0;const rows=[];
  for(let i=0;i<n;i++){
   const last=i===n-1;
   const interest=mode==='absolute'?Math.round(flatInterest*(i+1)/n)-Math.round(flatInterest*i/n):Math.round((mode==='bullet'?p:balance)*r);
   const capital=last?balance:mode==='bullet'?0:Math.min(balance,Math.max(0,regular-interest));
   const payment=capital+interest;balance-=capital;interestSum+=interest;total+=payment;
   if(!Number.isSafeInteger(total)||!Number.isSafeInteger(interestSum))throw Error('El total del crédito excede el límite de cálculo.');
   rows.push({index:i+1,dueDate:dueDate(o.firstDueDate,i,o.frequency),payment:payment/100,principal:capital/100,interest:interest/100,balance:balance/100});
  }
  return{principal:p/100,rate:r,installments:n,mode,payment:mode==='bullet'?Math.round(p*r)/100:rows[0].payment,finalPayment:rows.at(-1).payment,interest:interestSum/100,total:total/100,dueDate:rows.at(-1).dueDate,rows};
 }
 function fromValues(v){return{principal:v.creditPrincipal,rate:v.creditRate,installments:v.creditPeriods,frequency:v.creditFrequency,mode:v.creditMethod,firstDueDate:v.creditFirstDueDate};}
 return{validate,calculate,parsePrincipal,dueDate,validDate,fromValues,frequencies,methods};
});
