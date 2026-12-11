((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ContactAuthorization = api;
})(globalThis, () => {
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const address = 'C/ José Cabrera, esq. Joaquín Gómez, frente a Aprezio · Villa Rosa, La Vega';
  const channels = ['Llamadas','Mensajes','Correo electrónico','Contacto a referencias','Visita domiciliaria','Gestión de cobro'];
  const hasCodebtor = d => ['coDebtor','coDebtorId','coDebtorPhone'].some(k=>String(d[k]||'').trim());
  function validate(d, checks) {
    const fail=(field,message)=>({field,message});
    if(!checks.some(c=>c.checked))return fail('check_0','Selecciona al menos un medio o gestión que autorice el cliente.');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(d.date||'')||!Number.isFinite(Date.parse(d.date))||new Date(d.date).toISOString().slice(0,10)!==d.date)return fail('date','Revisa la fecha de la autorización.');
    for(const [field,label]of [['clientName','nombre del titular'],['clientId','cédula del titular'],['address','dirección del titular'],['staff','responsable'],['loanNumber','número de préstamo o expediente']])if(!String(d[field]||'').trim())return fail(field,'Completa '+label+'.');
    if(!/^\d{11}$/.test(String(d.clientId).replace(/[-\s]/g,'')))return fail('clientId','La cédula del titular debe tener 11 dígitos.');
    if(!['VegaMotors','M&M Inversiones','Otra'].includes(d.branch))return fail('branch','Selecciona la sucursal o entidad responsable.');
    if(d.branch==='Otra'&&!String(d.entityName||'').trim())return fail('entityName','Escribe el nombre de la entidad responsable.');
    if(checks.some((c,i)=>c.checked&&[0,1].includes(i))&&String(d.phone||'').replace(/\D/g,'').length<10)return fail('phone','Indica un teléfono válido para las llamadas o mensajes autorizados.');
    if(checks[2]?.checked&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email||''))return fail('email','Indica el correo electrónico que autoriza el cliente.');
    if(hasCodebtor(d)){
      for(const [field,label]of [['coDebtor','nombre'],['coDebtorId','cédula'],['coDebtorPhone','teléfono']])if(!String(d[field]||'').trim())return fail(field,'Completa '+label+' del codeudor o deja sus tres campos vacíos.');
      if(!/^\d{11}$/.test(String(d.coDebtorId).replace(/[-\s]/g,'')))return fail('coDebtorId','La cédula del codeudor debe tener 11 dígitos.');
      if(String(d.coDebtorId).replace(/\D/g,'')===String(d.clientId).replace(/\D/g,''))return fail('coDebtorId','El titular y el codeudor deben ser personas distintas.');
      if(String(d.coDebtorPhone).replace(/\D/g,'').length<10)return fail('coDebtorPhone','Revisa el teléfono del codeudor.');
    }
    for(const [field,max]of Object.entries({clientName:120,clientId:25,address:220,phone:30,email:120,staff:100,loanNumber:60,reference:100,entityName:120,coDebtor:120,coDebtorId:25,coDebtorPhone:30}))if(String(d[field]||'').length>max)return fail(field,'El dato '+field+' excede la longitud permitida.');
    return null;
  }
  const displayId = value => String(value||'').replace(/[-\s]/g,'').replace(/^(\d{3})(\d{7})(\d)$/,'$1-$2-$3');
  const displayPhone = value => /^\d{10}$/.test(String(value||'')) ? String(value).replace(/^(\d{3})(\d{3})(\d{4})$/,'$1-$2-$3') : value;
  const rows = entries => '<dl class="ca-data">'+entries.map(([label,value])=>'<div><dt>'+escape(label)+'</dt><dd>'+escape(value||'No indicado')+'</dd></div>').join('')+'</dl>';
  function render(d, checks) {
    const company=d.branch==='Otra'?d.entityName:d.branch==='M&M Inversiones'?'M&M Inversiones':'VegaMotors MM';
    const date=new Intl.DateTimeFormat('es-DO',{dateStyle:'long',timeZone:'UTC'}).format(new Date(d.date+'T12:00:00Z'));
    const co=hasCodebtor(d), selected=checks.filter(c=>c.checked).map(c=>c.item).join(' · ');
    const signatures=[[d.clientName,'Titular / deudor',displayId(d.clientId)],...(co?[[d.coDebtor,'Codeudor',displayId(d.coDebtorId)]]:[]),[d.staff,'Recibido por la empresa','']];
    return '<header class="ca-letterhead"><div class="ca-brand"><img src="LOGO%20M%26M.png" alt="M&M Inversiones"><img src="LOGO%20VEGAMOTORS.png" alt="VegaMotors"><div><b>M&M INVERSIONES / VEGAMOTORS</b><small>'+escape(address)+'<br>Tel. 809-832-0442</small></div></div><div class="ca-title"><div><span>CONSENTIMIENTO EXPRESO</span><h1>Autorización de cobro<br>y contacto</h1></div><div class="ca-reference"><b>'+escape(d.reference)+'</b><small>'+escape(date)+'</small></div></div></header>'+
      '<section class="ca-section"><h2>Titular y operación</h2>'+rows([['Titular',d.clientName],['Cédula',displayId(d.clientId)],['Teléfono',displayPhone(d.phone)],['Correo electrónico',d.email],['Dirección',d.address],['Préstamo / referencia',d.loanNumber||'Obligación vinculada a esta autorización'],['Entidad responsable',company],['Colaborador',d.staff]])+'</section>'+
      (co?'<section class="ca-section"><h2>Codeudor que interviene</h2>'+rows([['Nombre',d.coDebtor],['Cédula',displayId(d.coDebtorId)],['Teléfono',displayPhone(d.coDebtorPhone)]])+'</section>':'')+
      '<section class="ca-section"><h2>Medios y gestiones autorizados</h2><div class="ca-channels">'+channels.map((label,i)=>'<div class="'+(checks[i]?.checked?'is-selected':'')+'"><span class="ca-check">'+(checks[i]?.checked?'✓':'')+'</span><span>'+escape(label)+'</span></div>').join('')+'</div></section>'+
      '<section class="ca-consent"><p>Yo, <b>'+escape(d.clientName)+'</b>, autorizo a <b>'+escape(company)+'</b> y a su personal encargado de la gestión a contactarme exclusivamente por los medios y para las actuaciones seleccionadas en este documento: <b>'+escape(selected)+'</b>. La finalidad es comunicar vencimientos, verificar pagos, atender consultas y coordinar la regularización de la obligación identificada.</p>'+
      '<p>La gestión deberá ser respetuosa y confidencial, utilizando los datos proporcionados para esta finalidad. Si autoricé contacto con referencias, se limitará a mi localización, sin divulgar la existencia, monto o estado de la deuda ni atribuirles obligación de pago. Las visitas, si están seleccionadas, se realizarán en el domicilio indicado.</p>'+
      '<p>Esta autorización <b>no permite débitos automáticos, descuentos de nómina, retiros de cuentas ni cargos adicionales</b>, y no modifica las condiciones del contrato. No autoriza divulgaciones públicas ni sustituye una autorización para consultar o reportar información a burós de crédito.</p>'+
      '<p>Podré solicitar la actualización de mis datos y canales o comunicar el retiro de este consentimiento en la dirección y teléfono de la empresa indicados, conforme a la normativa aplicable. Esto no extingue la obligación ni impide las comunicaciones legalmente exigibles.'+(co?' El codeudor que firma autoriza únicamente el uso de sus propios datos dentro de este mismo alcance.':'')+' Declaro haber leído y comprendido el documento y aceptarlo libremente mediante mi firma.</p></section>'+
      '<section class="document-print-signatures ca-signatures">'+signatures.map(([name,role,id])=>'<div><span></span><strong>'+escape(name)+'</strong><small>'+escape(role)+(id?' · '+escape(id):'')+'</small></div>').join('')+'</section>'+
      '<footer class="ca-footer"><strong>VEGAMOTORS MM / M&M INVERSIONES · Tel. 809-832-0442</strong><span>'+escape(address)+'</span></footer>';
  }
  return {validate,render,hasCodebtor,channels};
});
