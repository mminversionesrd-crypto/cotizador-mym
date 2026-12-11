'use strict';
(() => {
  const documents = ['Solicitud del solicitante','Autorización de crédito del solicitante','Cédula del solicitante',
    'Solicitud del codeudor','Autorización de crédito del codeudor','Cédula del codeudor',
    'Pagaré de crédito','Tabla de amortización','Factura de motocicleta o equipo','Recibido conforme de motocicleta o equipo',
    'Carta de garantía de motocicleta o equipo','Carta de ruta de motocicleta','Acto de venta de motocicleta','Matrícula del vehículo'];
  const fields = [
    ['applicant','Solicitante','text'],['codebtor','Codeudor','text'],['amount','Monto del crédito (RD$)','number'],
    ['term','Plazo (cantidad de cuotas)','number'],['frequency','Periodicidad','select'],['rate','Tasa por período (%)','number'],
    ['payment','Monto de cuota (RD$)','number'],['guaranteeType','Tipo de garantía','guarantee'],['guarantee','Garantía','text'],
    ['product','Producto / descripción','text'],['price','Valor del artículo (RD$)','number'],['down','Inicial (RD$)','number']
  ];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = (value) => value === '' || value === undefined ? '—' :
    'RD$ ' + new Intl.NumberFormat('en-US', {minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(value));
  const guarantees = ['Personal','Prendaria','Hipotecaria','Mobiliaria'];
  const section=document.createElement('section');
  section.className='workspace dossier-checklist';section.hidden=true;document.querySelector('.app-shell').append(section);
  const report=document.createElement('div');report.id='checklistPrintReport';report.hidden=true;document.body.append(report);
  const statuses=[['pending','Pendiente'],['na','No aplica'],['done','Realizado']];
  let initialized=false;
  function initialize() {
    section.innerHTML=`<header><h2>Checklist de expedientes</h2><p>Completa los datos y marca un estado por documento.</p></header>
      <form id="manualChecklistForm">
        <div class="checklist-meta"><label>Fecha del crédito<input type="date" name="date"></label>
        <fieldset class="checklist-kind"><legend>Tipo de crédito</legend><label><input type="radio" name="kind" value="Nuevo" checked> Nuevo</label><label><input type="radio" name="kind" value="Reenganche"> Reenganche</label></fieldset></div>
        <div class="checklist-manual-fields">${fields.map(([name,label,type])=>`<label>${label}${type==='guarantee' ? '<select name="guaranteeType"><option value="">Selecciona</option>' + guarantees.map(value=>'<option>'+value+'</option>').join('') + '</select>' : type==='select'?
          '<select name="frequency"><option value="">Selecciona</option><option>Mensual</option><option>Quincenal</option><option>Semanal</option></select>':
          `<input name="${name}" type="${type}" ${type==='number'?'min="0" step="'+(name==='term'?'1':'0.01')+'"':'maxlength="300"'}>`}</label>`).join('')}</div>
        <p data-checklist-progress aria-live="polite"></p>
        <div class="checklist-table-wrap"><table class="checklist-table"><thead><tr><th>Documentación</th>${statuses.map(([,label])=>`<th>${label}</th>`).join('')}</tr></thead>
        <tbody>${documents.map((label,index)=>`<tr><th scope="row">${label}</th>${statuses.map(([value,title])=>
          `<td><input type="radio" name="document-${index}" value="${value}" aria-label="${label}: ${title}" ${value==='pending'?'checked':''}></td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <label>Observaciones<textarea name="notes" rows="2" maxlength="1500"></textarea></label>
        <label class="checklist-executive">Ejecutivo<input name="executive" maxlength="120" placeholder="Nombre de quien preparó el expediente"></label><div class="checklist-actions"><button type="button" data-checklist-clear>Limpiar formulario</button><button type="submit">Revisar e imprimir · Carta</button></div>
      </form>`;
    section.querySelector('[name=date]').value=window.PerformanceCore?.day()||new Date().toISOString().slice(0,10);
    initialized=true;progress();
  }
  function progress() {
    const values=[...section.querySelectorAll('[name^="document-"]:checked')].map(input=>input.value);
    section.querySelector('[data-checklist-progress]').textContent=statuses.map(([value,title])=>values.filter(v=>v===value).length+' '+title.toLowerCase()).join(' · ');
  }
  section.addEventListener('change',progress);
  section.addEventListener('click',event=>{
    if(!event.target.closest('[data-checklist-clear]'))return;
    if(confirm('¿Limpiar los datos de este checklist?'))initialize();
  });
  section.addEventListener('submit',event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.target));
    const value=(name)=>esc(data[name]||'—');
    const formatted=(name)=>['amount','payment','price','down'].includes(name) ? esc(money(data[name])) :
      name==='rate' && data[name]!=='' ? esc(data[name]) + ' %' : value(name);
    report.innerHTML=`<article class="checklist-print-sheet"><header class="checklist-print-brand">
      <img src="LOGO%20M%26M.png" alt="M&M Inversiones"><div><h1>Checklist de expediente</h1><p>Formalización y entrega</p></div><img src="LOGO%20VEGAMOTORS.png" alt="VegaMotors"></header>
      <div class="checklist-print-meta"><b>Fecha del crédito: ${value('date')}</b><b>Tipo: ${value('kind')}</b></div>
      <h2>Datos del préstamo</h2><dl class="checklist-print-fields">${fields.map(([name,label])=>`<div><dt>${label}</dt><dd>${formatted(name)}</dd></div>`).join('')}</dl>
      <h2>Documentación</h2><table class="checklist-print-table"><thead><tr><th>Documentación</th>${statuses.map(([,label])=>`<th>${label}</th>`).join('')}</tr></thead>
      <tbody>${documents.map((label,index)=>`<tr><th scope="row">${label}</th>${statuses.map(([status])=>`<td>${data['document-'+index]===status?'☒':'☐'}</td>`).join('')}</tr>`).join('')}</tbody></table>
      ${data.notes?`<section class="checklist-print-notes"><h2>Observaciones</h2><p>${value('notes')}</p></section>`:''}<section class="checklist-print-executive"><div><b>Ejecutivo</b><span>${value('executive')}</span></div></section></article>`;
    document.body.dataset.printTarget='dossier-checklist';
    window.print();
  });
  window.DossierChecklist={
    snapshot(){return initialized ? Object.fromEntries(new FormData(section.querySelector('form'))) : {};},
    mount(host,snapshot={},shared={}){
      initialize();
      const form=section.querySelector('form');
      for(const[name,value]of Object.entries({...snapshot,...shared})){
        const field=form.elements[name];if(!field)continue;
        field.value=value;
      }
      host.append(section);section.hidden=false;section.dataset.embedded='vehicle';progress();
    },
    detach(){if(section.dataset.embedded){document.querySelector('.app-shell').append(section);section.hidden=true;delete section.dataset.embedded;}},
    open(){
    this.detach();
    if(!initialized)initialize();
    document.querySelectorAll('.workspace').forEach(item=>item.hidden=item!==section);
    document.querySelector('#systemHome').hidden=true;document.querySelector('#workspaceMenu').hidden=true;
    document.body.dataset.workspace='dossier-checklist';
    document.querySelector('.app-header h1').textContent='Checklist de expedientes';
  }};
})();
