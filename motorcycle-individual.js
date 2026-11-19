'use strict';
(() => {
 const C=DocumentManagementCore,T=DocumentManagementTemplates;
 const types={warranty:'Carta de garantía',route:'Carta de ruta',received:'Recibido conforme'};
 const workspace=document.createElement('section');workspace.className='workspace gdoc-workspace';workspace.hidden=true;document.querySelector('.app-shell').append(workspace);
 const report=document.createElement('section');report.id='motorcycleIndividualReport';report.hidden=true;document.body.append(report);
 const drafts={};let kind;
 const field=(name,label,value='',type='text')=>`<label><span>${label}</span><input name="${name}" type="${type}" value="${T.esc(value)}" ${type==='number'?'min="1950" max="2100" step="1"':'maxlength="300"'}></label>`;
 function collect(){
  const form=workspace.querySelector('form');
  if(form)drafts[kind]=Object.fromEntries(new FormData(form));
 }
 function render(){
  const data=drafts[kind]||{};
  workspace.innerHTML=`<header class="gdoc-hero"><div><span>DOCUMENTOS INDIVIDUALES · MOTOCICLETAS</span><h2>${types[kind]}</h2></div><button type="button" data-individual-back>Volver a motocicletas</button></header>
   <nav class="gdoc-toolbar" aria-label="Documentos individuales">${Object.entries(types).map(([id,label])=>`<button type="button" data-individual-kind="${id}" aria-pressed="${id===kind}">${label}</button>`).join('')}</nav>
   <form><section class="gdoc-panel"><div class="gdoc-fields">
   ${field('date','Fecha',data.date||PerformanceCore.day(),'date')}${field('city','Ciudad',data.city||'La Vega')}
   ${field('name','Nombre completo del comprador',data.name)}${field('id','Cédula o pasaporte',data.id)}
   ${field('phone','Teléfono del comprador',data.phone)}
   ${[['type','Tipo de motocicleta'],['brand','Marca'],['model','Modelo'],['color','Color'],['year','Año'],['chassis','Chasis'],['plate','Placa / estado'],['registration','Matrícula / estado'],['insurance','Seguro / estado']].map(([id,label])=>field(id,label,data[id],id==='year'?'number':'text')).join('')}
   ${kind==='warranty'?`<label>Condición<select name="condition"><option value="used" ${data.condition!=='new'?'selected':''}>Importada con kilometraje · 15 días</option><option value="new" ${data.condition==='new'?'selected':''}>Nueva, 0 km · 30 días</option></select></label>
    <label class="gdoc-wide">Entrega de documentos<textarea name="delivery" rows="2" maxlength="500">${T.esc(data.delivery??'Los documentos de la motocicleta serán entregados en un término de 6 a 12 meses, dependiendo de la gestión de la DGII.')}</textarea></label>`:''}
   ${kind==='route'?field('signer','Firmante',data.signer||'José Aníbal Moronta Mejía')+field('role','Cargo',data.role||'Administrador')+field('contact','Teléfono de contacto',data.contact):''}
   </div><div class="gdoc-actions"><button type="submit" class="primary-btn">Preparar vista previa</button><button type="button" data-individual-print disabled>Imprimir / guardar PDF</button></div>
   <p role="status" data-individual-status></p></section></form><div class="gdoc-preview" data-individual-preview></div>`;
 }
 function prepare(){
  collect();const values=drafts[kind];
  const required=['date','city','name','id','brand','model','color','year','chassis',...(kind==='route'?['signer','role','contact']:[])];
  const missing=required.filter(id=>!String(values[id]||'').trim());
  if(missing.length)throw Error('Completa los datos de fecha, comprador y motocicleta'+(kind==='route'?', firmante y teléfono de contacto.':'.'));
  if(!C.isDate(values.date))throw Error('Revisa la fecha de emisión.');
  const d=C.create('motorcycle',values.date);
  d.reference='IND-'+values.date.replaceAll('-','');d.city=values.city;
  d.debtor={...d.debtor,name:values.name,firstNames:values.name,lastNames:'',id:values.id,phone:values.phone};
  for(const id of ['type','brand','model','color','year','chassis','plate','registration','insurance'])d.vehicle[id]=values[id]||'';
  d.vehicle.condition=values.condition||'used';d.extras.delivery=kind==='warranty'&&!!values.delivery?.trim();d.extras.deliveryText=values.delivery||'';
  d.routeSigner=values.signer;d.routeRole=values.role;d.routePhone=values.contact;
  report.innerHTML=T.render(d,{},[kind]);
  return report.innerHTML;
 }
 workspace.addEventListener('input',()=>{
  workspace.querySelector('[data-individual-print]').disabled=true;
  workspace.querySelector('[data-individual-preview]').replaceChildren();
  report.replaceChildren();
 });
 workspace.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const content=prepare();
   workspace.querySelector('[data-individual-preview]').innerHTML=content;
   workspace.querySelector('[data-individual-preview]').style.overflow='auto';
   workspace.querySelector('[data-individual-print]').disabled=false;
   workspace.querySelector('[data-individual-status]').textContent='Revisa los datos y el texto antes de imprimir.';
  }catch(error){workspace.querySelector('[data-individual-status]').textContent=error.message;}
 });
 workspace.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.hasAttribute('data-individual-back')){collect();DocumentManagement.open('motorcycle');}
  if(button.dataset.individualKind){collect();kind=button.dataset.individualKind;render();}
  if(button.hasAttribute('data-individual-print')){
   try{prepare();document.body.dataset.printTarget='motorcycle-individual';window.print();}
   catch(error){workspace.querySelector('[data-individual-status]').textContent=error.message;}
  }
 });
 window.MotorcycleIndividual={open(id='warranty'){
  if(!types[id])return;
  kind=id;render();
  document.querySelectorAll('.workspace').forEach(item=>item.hidden=item!==workspace);
  document.body.dataset.workspace='document-management';
 }};
})();
