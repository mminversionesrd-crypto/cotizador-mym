'use strict';
(() => {
  const C = VehicleDocumentsCore, T = VehicleDocumentsTemplates;
  const storageKey = 'mym-vehicle-documents-v1';
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santo_Domingo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const workspace = document.createElement('section');
  workspace.id = 'vehicleDocumentsWorkspace';
  workspace.className = 'workspace vehicle-documents';
  workspace.hidden = true;
  document.querySelector('.app-shell').append(workspace);
  const report = document.createElement('section');
  report.id = 'vehicleDocumentsReport';
  report.hidden = true;
  document.body.append(report);
  let values = C.defaults(today()), draftId = crypto.randomUUID(), documentKind = 'invoice', prepared = false;
  let initialized = false, busy = false;
  const escape = T.escape;
  const suiteTypes = {...C.documentTypes, promissory:'Pagaré de motocicleta', checklist:'Checklist del expediente'};
  const creditKeys={creditPrincipal:'principal',creditRate:'rate',creditPeriods:'installments',creditFrequency:'frequency',creditMethod:'calculationMode',creditFirstDueDate:'firstDueDate'};
  function initCredit(){
    if(values.creditInitialized)return;
    const n=values.notarial||{},amounts=C.totals(values),capital=(amounts.total-Math.round(Number(values.downPayment)*100))/100;
    Object.assign(values,{creditPrincipal:(n.principal?String(VehicleCredit.parsePrincipal(n.principal)):'')||(Number.isFinite(capital)&&capital>0?String(capital):''),creditRate:n.rate??'',creditPeriods:n.installments||values.financingMonths||'',creditFrequency:n.frequency||'monthly',creditMethod:n.calculationMode||'absolute',creditFirstDueDate:n.firstDueDate||'',creditInitialized:true});
  }
  let lastCreditKey,lastCreditPlan;
  function creditPlan(){
    const options=VehicleCredit.fromValues(values),key=JSON.stringify(options);
    if(key===lastCreditKey)return lastCreditPlan;
    const plan=VehicleCredit.calculate(options);lastCreditKey=key;lastCreditPlan=plan;return plan;
  }
  function syncCreditResult(){
    try{const plan=creditPlan();values.installment=plan.payment.toFixed(2);values.financingMonths=String(plan.installments);for(const name of ['installment','financingMonths']){const field=workspace.querySelector('#vehicleDocumentsForm')?.elements[name];if(field)field.value=values[name];}return plan;}catch{return null;}
  }
  function updateCreditSummary(){
    const node=workspace.querySelector('[data-vdoc-credit-summary]');if(!node)return;
    const plan=syncCreditResult();node.textContent=plan?'Cuota programada '+T.money(Math.round(plan.payment*100))+' · Intereses '+T.money(Math.round(plan.interest*100))+' · Total '+T.money(Math.round(plan.total*100))+(values.creditMethod==='bullet'?' · Última cuota '+T.money(Math.round(plan.finalPayment*100)):''):'Completa capital, tasa, cuotas y primera fecha para calcular el plan.';
  }
  const embedded = () => ['promissory','checklist'].includes(documentKind);
  function collectEmbedded() {
    if (documentKind === 'promissory' && workspace.querySelector('[data-embedded-host] #notarialPromissoryForm')) {values.notarial = window.NotarialPromissory.snapshot();for(const[key,field]of Object.entries(creditKeys))values[key]=key==='creditPrincipal'&&values.notarial[field]?String(VehicleCredit.parsePrincipal(values.notarial[field])):values.notarial[field];values.creditInitialized=true;syncCreditResult();}
    if (documentKind === 'checklist' && workspace.querySelector('[data-embedded-host] #manualChecklistForm')) values.checklist = {...window.DossierChecklist.snapshot(), _hasCodebtor:values.notarial?.variant==='vehicle-double'?'yes':'no'};
  }
  function releaseEmbedded() { window.NotarialPromissory?.detach(); window.DossierChecklist?.detach(); }
  function mountEmbedded() {
    const host=workspace.querySelector('[data-embedded-host]');
    if (!host || !embedded()) return;
    if (documentKind === 'promissory') {
      if (!window.NotarialPromissory) throw Error('El motor del pagaré no está disponible. Recarga el sistema.');
      if(!['Motor','Pasola'].includes(values.type)){host.textContent='El pagaré disponible utiliza garantía de motocicleta. Revisa el tipo de vehículo en Factura de venta (Motor o Pasola) antes de generarlo.';return;}
      const n=values.notarial || {};
      const hint=document.createElement('p');hint.className='vdoc-help';hint.textContent='El cliente y la motocicleta se toman de la captura compartida. Para corregirlos, vuelve a Factura de venta; los cambios se aplicarán al regresar al pagaré.';host.append(hint);
      const shared={debtorName:T.fullName(values),debtorId:values.id,debtorAddress:values.address,
        vehicleBrand:values.brand,vehicleModel:values.model,vehicleYear:values.year,vehicleColor:values.color,vehiclePlate:values.plate,vehicleChassis:values.chassis};
      if (!values.notarial) Object.assign(shared,{actDate:values.date,actCity:values.city,principal:C.isFinanced(values)?String((C.totals(values).total-Math.round(Number(values.downPayment)*100))/100):'',agreedPayment:values.installment||'',installments:values.financingMonths||'',frequency:'monthly'});
      if(values.creditInitialized){
        for(const[key,field]of Object.entries(creditKeys))if(values[key]!==undefined)shared[field]=values[key];
        const plan=syncCreditResult();if(plan)shared.agreedPayment=plan.payment.toFixed(2);
      }
      window.NotarialPromissory.mount(host,n,shared);
    } else {
      const n={...(values.notarial||{})};if(values.creditInitialized)for(const[key,field]of Object.entries(creditKeys))n[field]=values[key];
      const frequency={monthly:'Mensual',biweekly:'Quincenal',weekly:'Semanal'};
      window.DossierChecklist.mount(host,values.checklist || {},{applicant:T.fullName(values),codebtor:n.variant==='vehicle-double'?n.codebtorName||'':'',date:values.date,
        amount:n.principal||(C.isFinanced(values)?String((C.totals(values).total-Math.round(Number(values.downPayment)*100))/100):''),payment:values.creditInitialized?values.installment||'':n.agreedPayment||values.installment||'',term:n.installments||values.financingMonths||'',frequency:frequency[n.frequency]||'Mensual',rate:n.rate||'',
        guaranteeType:'Mobiliaria',guarantee:'Chasis '+values.chassis,product:[values.type,values.brand,values.model].join(' '),price:values.price,down:values.downPayment});
      if (!values.checklist || values.checklist._hasCodebtor !== (n.variant==='vehicle-double'?'yes':'no')) for(const i of [3,4,5]) host.querySelector(`[name="document-${i}"][value=${n.variant==='vehicle-double'?'pending':'na'}]`).checked=true;
    }
  }
  function readDatabase() {
    const database = JSON.parse(localStorage.getItem(storageKey) || '{"invoices":[]}');
    if (!Array.isArray(database.invoices)) throw Error('No se pudo leer el registro local de facturas.');
    return database;
  }
  function collect() {
    const form = workspace.querySelector('form');
    if (form) values = { ...values, ...Object.fromEntries(new FormData(form)) };
    collectEmbedded();
    return values;
  }
  function input(name, label, type = 'text', limit = 100, required = false) {
    const numeric = type === 'number';
    return '<label><span>' + escape(label) + '</span><input name="' + name + '" type="' + type + '" value="' +
      escape(values[name]) + '" ' + (required ? 'required' : '') +
      (numeric ? ' min="' + (name === 'year' ? '1950' : '0') + '" step="' + (['year', 'financingMonths', 'creditPeriods'].includes(name) ? '1' : '0.01') + '"' :
        ' maxlength="' + limit + '"') + (name === 'year' ? ' max="2100"' : name === 'creditPeriods' ? ' max="600"' : name === 'creditRate' ? ' max="100"' : name === 'financingMonths' ? ' max="600"' : name === 'taxRate' ? ' max="100"' : '') + '></label>';
  }
  function select(name, label, options) {
    return '<label><span>' + escape(label) + '</span><select name="' + name + '">' + options.map((item) => {
      const [value, title] = Array.isArray(item) ? item : [item, item];
      return '<option value="' + escape(value) + '" ' + (values[name] === value ? 'selected' : '') + '>' + escape(title) + '</option>';
    }).join('') + '</select></label>';
  }
  function status(message, error = false) {
    const element = workspace.querySelector('[data-vdoc-status]');
    element.textContent = message;
    element.setAttribute('role', error ? 'alert' : 'status');
    element.classList.toggle('is-error', error);
    const suiteStatus=workspace.querySelector('[data-vdoc-suite-status]');if(suiteStatus){suiteStatus.textContent=message;suiteStatus.classList.toggle('is-error',error);}
  }
  function clearPreview() {
    prepared = false;
    report.replaceChildren();
    workspace.querySelector('[data-vdoc-preview]').replaceChildren();
    workspace.querySelector('[data-vdoc-print]').disabled = true;
    status('Completa los datos y prepara el documento para revisarlo.');
  }
  function updateTotals() {
    const summary = workspace.querySelector('[data-vdoc-totals]');
    const amounts = C.totals(values);
    summary.textContent = Number.isFinite(amounts.total) ? 'Total de venta ' + T.money(amounts.total) + ' · Balance ' + T.money(amounts.balance) : 'Revisa los importes de la venta.';
    const financing = workspace.querySelector('[data-vdoc-financing]');
    financing.hidden = !C.isFinanced(values);
    financing.querySelectorAll('input').forEach((field) => { field.disabled = financing.hidden; });
    const principal = amounts.total - Math.round(Number(values.downPayment) * 100);
    workspace.querySelector('[data-vdoc-principal]').textContent = Number.isSafeInteger(principal) && principal >= 0 ? 'Capital a financiar: ' + T.money(principal) : 'Revisa el inicial y el precio de venta.';
    const companyFields = workspace.querySelector('[data-vdoc-authorized-company]');
    companyFields.hidden = values.authorizedParty !== 'company';
    companyFields.querySelectorAll('input').forEach((field) => { field.disabled = companyFields.hidden; });
  }
  function render() {
    releaseEmbedded();
    const authorization = documentKind === 'authorization', amortization=documentKind==='amortization';
    if(amortization)initCredit();
    workspace.innerHTML = `<header class="gdoc-hero"><div><span>GESTIÓN DOCUMENTAL</span><h2>Documentos de vehículos</h2>
      <p>Un expediente: datos compartidos, documentos de entrega, pagaré notarial y checklist.</p></div>
      <div class="vdoc-actions"><button type="button" data-vdoc-save>Guardar expediente local</button><button type="button" data-vdoc-new>Nuevo expediente</button><button type="button" data-vdoc-package>Paquete financiero</button></div></header>
      <p data-vdoc-suite-status role="status" class="vdoc-help"></p>
      <div class="vdoc-workspace-layout ${embedded()?'is-embedded':''}">
        <section class="vdoc-editor" ${embedded()?'hidden':''}><nav class="vdoc-section-nav" aria-label="Secciones de la captura">
          <a href="#vdocClient">Cliente</a>${authorization ? '<a href="#vdocAuthorization">Autorizado</a>' : '<a href="#vdocVehicle">Vehículo</a>'}<a href="#vdocSale">${authorization ? 'Fecha y lugar' : amortization?'Emisión':'Venta y emisión'}</a>${amortization?'<a href="#vdocCredit">Condiciones del crédito</a>':''}</nav>
          <form id="vehicleDocumentsForm">
            <section class="vdoc-panel" id="vdocClient"><h3>Cliente</h3><div class="vdoc-fields">
              ${input('firstNames', 'Nombres', 'text', 70, true)}${input('lastNames', 'Apellidos', 'text', 70, true)}
              ${input('id', 'Cédula', 'text', 25, true)}${input('phone', 'Teléfono', 'tel', 30, true)}
              ${input('address', 'Dirección', 'text', 220, true)}</div></section>
            <section class="vdoc-panel" id="vdocAuthorization" ${authorization ? '' : 'hidden'}><h3>Autorización de crédito</h3>
              <div class="vdoc-fields">${select('authorizedParty', '¿A quién autoriza el cliente?', [['', 'Selecciona una opción'], ...Object.entries(C.authorizedParties)])}
              ${select('creditScope', 'Alcance de la autorización', [['consultation', 'Consulta y obtención del reporte'], ['consultation-reporting', 'Consulta y suministro de información']])}</div>
              <div class="vdoc-fields vdoc-company-fields" data-vdoc-authorized-company hidden>
                ${input('authorizedCompany', 'Razón social completa', 'text', 120)}${input('authorizedRnc', 'RNC de la empresa', 'text', 20)}</div>
              <div class="vdoc-fields vdoc-company-fields">${input('authorizedAddress', 'Domicilio para comunicaciones del autorizado', 'text', 180)}</div>
              <p class="vdoc-help">El nombre elegido se utilizará en todo el documento. La opción de suministro incluye información de las obligaciones y su comportamiento de pago.</p>
              <p class="vdoc-help">Prepara el documento para la firma del cliente. Generar o guardar el PDF no acredita que ya esté firmado.</p>
            </section>
            <section class="vdoc-panel" id="vdocVehicle" ${authorization ? 'hidden' : ''}><h3>Vehículo</h3><div class="vdoc-fields">
              ${select('type', 'Tipo', C.vehicleTypes)}${input('brand', 'Marca', 'text', 50, true)}
              ${input('model', 'Modelo', 'text', 80, true)}${input('color', 'Color', 'text', 40, true)}
              ${input('year', 'Año', 'number', 0, true)}${input('chassis', 'Chasis', 'text', 70, true)}
              ${input('plate', 'Placa o estado', 'text', 50, true)}${input('registration', 'Matrícula o estado', 'text', 50, true)}
              ${input('insurance', 'Seguro o estado', 'text', 70, true)}
              ${select('condition', 'Condición de la unidad', [['used', 'Importada con kilometraje · 15 días'], ['new', 'Nueva (0 km) · 30 días']])}
            </div><p class="vdoc-help">Placa, matrícula y seguro admiten el número o un estado como Pendiente o En trámite.</p></section>
            <section class="vdoc-panel" id="vdocSale"><h3>${authorization ? 'Fecha y lugar de emisión' : 'Venta y emisión'}</h3><div class="vdoc-fields">
              ${input('date', 'Fecha de emisión', 'date', 0, true)}${input('city', 'Ciudad', 'text', 60, true)}
            </div><div ${authorization||amortization ? 'hidden' : ''}><div class="vdoc-fields">
              ${select('paymentMethod', 'Forma de pago', ['Contado', 'Financiado', 'Mixto'])}
              ${input('price', 'Precio de venta (RD$)', 'number')}${input('discount', 'Descuento (RD$)', 'number')}
              ${input('taxRate', 'Impuesto (%)', 'number')}${input('other', 'Otros cargos (RD$)', 'number')}
              ${input('receivedAmount', 'Monto recibido declarado (RD$)', 'number')}
            </div><p class="vdoc-sale-summary" data-vdoc-totals></p>
            <section class="vdoc-financing-editor" data-vdoc-financing hidden><h4>Condiciones del financiamiento</h4>
              <div class="vdoc-fields">${input('downPayment', 'Inicial acordado (RD$)', 'number')}
              ${input('installment', values.creditInitialized?'Cuota programada (RD$)':'Cuota mensual acordada (RD$)', 'number')}
              ${input('financingMonths', values.creditInitialized?'Cantidad de cuotas':'Meses de financiamiento', 'number')}</div>
              <p data-vdoc-principal class="vdoc-help"></p>
              <p class="vdoc-help">${values.creditInitialized?'Estos valores se calculan en Tabla de amortización. Edita allí las condiciones para actualizar todos los documentos.':'Registra la cuota del acuerdo aprobado. El monto recibido se declara por separado; no se calcula la cuota automáticamente.'}</p>
            </section>
            <label>Comentarios de la factura<textarea name="saleNotes" maxlength="300" rows="3">${escape(values.saleNotes)}</textarea></label>
            <details class="vdoc-extra"><summary>Garantía y firmante de la carta de ruta</summary>
              <div class="vdoc-fields">${input('signer', 'Firmante', 'text', 100)}${input('role', 'Cargo', 'text', 50)}
              ${input('contact', 'Teléfono del firmante', 'tel', 30)}</div>
              <label>Entrega de documentos<textarea name="delivery" maxlength="350" rows="3">${escape(values.delivery)}</textarea></label>
            </details></div></section>
            <section class="vdoc-panel vdoc-credit-panel" id="vdocCredit" ${amortization?'':'hidden'}>
              <h3>Condiciones del crédito</h3><p class="vdoc-help">La tasa corresponde a cada período seleccionado. El plazo es la cantidad de cuotas; quincenal equivale a cada 15 días.</p>
              <div class="vdoc-fields">
                ${input('creditPrincipal','Monto del crédito (RD$)','number',0,true)}
                ${input('creditRate','Tasa por período (%)','number',0,true)}
                ${input('creditPeriods','Cantidad de cuotas','number',0,true)}
                ${select('creditFrequency','Periodicidad',Object.entries(VehicleCredit.frequencies))}
                ${select('creditMethod','Método de cálculo',Object.entries(VehicleCredit.methods))}
                ${input('creditFirstDueDate','Fecha de la primera cuota','date',0,true)}
              </div><p class="vdoc-sale-summary" data-vdoc-credit-summary></p>
              <p class="vdoc-help">La cuota se calcula automáticamente. La última puede ajustar centavos para cerrar el saldo. Estas condiciones también se usarán en el pagaré y el checklist.</p>
            </section>
          </form>
        </section>
        <section class="vdoc-panel vdoc-embedded-context" ${embedded()?'':'hidden'}>
          <h3>${escape(suiteTypes[documentKind])}</h3>
          <p class="vdoc-help">Los documentos del expediente están juntos en el panel de la derecha. Puedes cambiar de documento conservando la captura.</p>
          <p><b>Cliente:</b> ${escape(T.fullName(values).trim()||'Por completar')}</p>
          <p><b>Motocicleta:</b> ${escape([values.brand,values.model,values.chassis].filter(Boolean).join(' · ')||'Por completar')}</p>
        </section>
        <aside class="vdoc-review"><section class="vdoc-panel"><h3>Documentos del expediente</h3>
          <nav class="vdoc-document-tabs" aria-label="Documentos del expediente">${Object.entries(suiteTypes).map(([id,label])=>`<button type="button" data-vdoc-kind="${id}" aria-pressed="${documentKind===id}">${label}</button>`).join('')}</nav>
          <div class="vdoc-document-actions" ${embedded()?'hidden':''}><h4>${escape(suiteTypes[documentKind])}</h4>
          <p class="vdoc-help">${amortization?'Revisa las condiciones del crédito, calcula el plan y después abre la impresión para revisar sus páginas Carta.':authorization ? 'Solo necesitas los datos del cliente, el autorizado, la fecha y la ciudad. La autorización no requiere vehículo ni importes.' : 'La factura recibe un número DDMMAAAA + consecutivo, controlado en este navegador. Cambiar una factura ya preparada genera un número nuevo al volver a prepararla.'}</p>
          <div class="vdoc-actions"><button type="button" data-vdoc-prepare class="primary-btn">${amortization?'Generar tabla':'Preparar documento'}</button>
            <button type="button" data-vdoc-print disabled>Imprimir / guardar PDF</button></div>
          <p data-vdoc-status role="status"></p></div>
          <button type="button" data-vdoc-word>Exportar Word editable</button><p class="vdoc-help">Texto y tablas editables. Los cambios hechos en Word no actualizan el expediente.</p></section>
          <div class="vdoc-screen-preview" ${embedded()?'hidden':''} data-vdoc-preview aria-label="Vista previa del documento"></div>
        </aside>
      </div><section data-embedded-host ${embedded()?'':'hidden'}></section>`;
    for(const name of ['installment','financingMonths'])workspace.querySelector('#vehicleDocumentsForm').elements[name].readOnly=Boolean(values.creditInitialized);
    workspace.querySelectorAll('#vdocCredit input,#vdocCredit select').forEach(field=>field.disabled=!amortization);
    updateTotals();
    updateCreditSummary();
    clearPreview();
    mountEmbedded();
  }
  async function exclusive(action) {
    if (navigator.locks?.request) return navigator.locks.request(storageKey, action);
    return action();
  }
  function currentInvoiceNumber() {
    const record = readDatabase().invoices.find((invoice) => invoice.draftId === draftId && invoice.fingerprint === C.fingerprint(values));
    return record?.number || '';
  }
  async function prepare() {
    if (busy) return;
    collect();
    const errors = C.validate(values, documentKind);
    if(documentKind==='amortization'||(documentKind==='invoice'&&C.isFinanced(values)&&values.creditInitialized)){
      const problem=VehicleCredit.validate(VehicleCredit.fromValues(values));if(problem)errors.push(problem.message);
      if(!errors.length){try{const plan=syncCreditResult()||creditPlan();if(documentKind==='invoice'&&Math.round(plan.principal*100)!==C.totals(values).total-Math.round(Number(values.downPayment)*100))errors.push('El capital del plan no coincide con el total de venta menos el inicial. Revisa las condiciones del crédito.');}catch(error){errors.push(error.message);}}
    }
    if (errors.length) {
      clearPreview(); status(errors.join(' '), true);
      workspace.querySelector('[data-vdoc-status]').scrollIntoView({ block: 'nearest' });
      return;
    }
    const capturedValues = JSON.stringify(values), capturedKind = documentKind;
    busy = true;
    workspace.querySelector('[data-vdoc-prepare]').disabled = true;
    try {
      let number = '';
      if (documentKind === 'invoice') {
        const snapshot = { ...values }, activeDraft = draftId;
        number = await exclusive(() => {
          const database = readDatabase();
          const reserved = C.reserveInvoice(database, activeDraft, snapshot);
          database.draft = { id: activeDraft, values: snapshot };
          localStorage.setItem(storageKey, JSON.stringify(database));
          return reserved;
        });
      }
      if (capturedValues !== JSON.stringify(values) || capturedKind !== documentKind) {
        clearPreview();
        status('Los datos cambiaron durante la preparación. Prepara el documento actualizado.');
        return;
      }
      report.innerHTML = T.render(values, documentKind, number,documentKind==='amortization'?creditPlan():null);
      const preview = workspace.querySelector('[data-vdoc-preview]');
      preview.classList.toggle('is-amortization',documentKind==='amortization');
      preview.innerHTML = '<div class="vdoc-preview-page">' + report.innerHTML + '</div>';
      fitPreview();
      prepared = true;
      workspace.querySelector('[data-vdoc-print]').disabled = false;
      status('Documento preparado' + (number ? ' · Factura ' + number : '') + '. Revisa los datos antes de imprimir.');
    } catch (error) { status(error.message, true); }
    finally {
      busy = false;
      workspace.querySelector('[data-vdoc-prepare]').disabled = false;
    }
  }
  function fitPreview() {
    const preview = workspace.querySelector('[data-vdoc-preview]');
    const page = preview?.querySelector('.vdoc-sheet');
    if (!page || !preview.clientWidth) return;
    const scale = Math.min(1, preview.clientWidth / page.offsetWidth);
    const wrapper = page.parentElement;
    page.style.transform = 'scale(' + scale + ')';
    wrapper.style.height = page.offsetHeight * scale + 'px';
  }
  workspace.addEventListener('submit', (event) => {if(event.target.id==='vehicleDocumentsForm')event.preventDefault();});
  workspace.addEventListener('input', event => { if(event.target.closest('[data-embedded-host]')){collectEmbedded();return;} collect(); clearPreview(); updateTotals(); updateCreditSummary(); });
  workspace.addEventListener('change', (event) => {
    if (event.target.closest('[data-embedded-host]')) { collectEmbedded(); return; }
    if (event.target.tagName === 'SELECT') { collect(); clearPreview(); updateTotals(); updateCreditSummary(); }
  });
  workspace.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    try {
      if (button.dataset.vdocKind) {
        collect(); documentKind = button.dataset.vdocKind; render();
      }
      if (button.hasAttribute('data-vdoc-prepare')) await prepare();
      if (button.hasAttribute('data-vdoc-word')) {
        if(documentKind==='promissory'){workspace.querySelector('[data-notarial-print]')?.click();if(window.NotarialPromissory?.validate())return;}
        else if(documentKind==='checklist'){const form=workspace.querySelector('#manualChecklistForm');form?.requestSubmit();if(!form?.checkValidity())return;}
        else {if(!prepared)await prepare();if(!prepared)return;workspace.querySelector('[data-vdoc-print]').click();}
        await VehicleDocumentsWord.fromPreview();
      }
      if (button.hasAttribute('data-vdoc-print') && prepared) {
        const number = documentKind === 'invoice' ? currentInvoiceNumber() : '';
        if (documentKind === 'invoice' && !number) throw Error('Vuelve a preparar la factura antes de imprimir.');
        collect();
        report.innerHTML = T.render(values, documentKind, number,documentKind==='amortization'?creditPlan():null);
        document.body.dataset.printTarget = documentKind==='amortization'?'vehicle-amortization':documentKind === 'authorization' ? 'credit-authorization' : 'vehicle-documents';
        window.print();
      }
      if (button.hasAttribute('data-vdoc-save')) {
        collect();
        await exclusive(() => {
          const database = readDatabase();
          database.draft = { id: draftId, values: { ...values } };
          localStorage.setItem(storageKey, JSON.stringify(database));
        });
        status('Captura guardada en este navegador.');
      }
      if (button.hasAttribute('data-vdoc-new') && confirm('¿Empezar una captura nueva? Guarda la actual si deseas conservarla.')) {
        values = C.defaults(today()); draftId = crypto.randomUUID(); documentKind = 'invoice'; render();
      }
      if (button.hasAttribute('data-vdoc-package')) { collect(); DocumentManagement.open('motorcycle', { package: true }); }
    } catch (error) { status(error.message, true); }
  });
  new MutationObserver(() => {
    if(workspace.hidden && workspace.querySelector('[data-embedded-host] .workspace')) { collectEmbedded(); releaseEmbedded(); }
  }).observe(workspace,{attributes:true,attributeFilter:['hidden']});
  const observer = new ResizeObserver(fitPreview);
  observer.observe(workspace);
  window.VehicleDocuments = {
    exportContext(){collect();return {kind:documentKind,title:suiteTypes[documentKind],client:documentKind==='checklist'?(values.checklist?.applicant||T.fullName(values)):T.fullName(values),reference:documentKind==='invoice'?currentInvoiceNumber():'',revision:JSON.stringify({kind:documentKind,values,draftId})};},
    releaseEmbedded() { collectEmbedded(); releaseEmbedded(); },
    open(kind = 'invoice') {
      if (!initialized) {
        try {
          const stored = readDatabase().draft;
          if (stored?.values) { values = { ...values, ...stored.values }; draftId = stored.id || draftId; }
        } catch (error) { window.FinancingCRM?.toast(error.message); }
        initialized = true;
      }
      collect();
      if (suiteTypes[kind]) documentKind = kind;
      render();
      document.querySelectorAll('.workspace').forEach((section) => { section.hidden = section !== workspace && !workspace.contains(section); });
      document.querySelector('#systemHome').hidden = true;
      document.querySelector('#workspaceMenu').hidden = true;
      document.body.dataset.workspace = 'document-management';
      document.querySelector('.app-header h1').textContent = 'Documentos de vehículos';
    }
  };
})();
