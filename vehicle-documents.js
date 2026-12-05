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
  function readDatabase() {
    const database = JSON.parse(localStorage.getItem(storageKey) || '{"invoices":[]}');
    if (!Array.isArray(database.invoices)) throw Error('No se pudo leer el registro local de facturas.');
    return database;
  }
  function collect() {
    const form = workspace.querySelector('form');
    if (form) values = { ...values, ...Object.fromEntries(new FormData(form)) };
    return values;
  }
  function input(name, label, type = 'text', limit = 100, required = false) {
    const numeric = type === 'number';
    return '<label><span>' + escape(label) + '</span><input name="' + name + '" type="' + type + '" value="' +
      escape(values[name]) + '" ' + (required ? 'required' : '') +
      (numeric ? ' min="' + (name === 'year' ? '1950' : '0') + '" step="' + (['year', 'financingMonths'].includes(name) ? '1' : '0.01') + '"' :
        ' maxlength="' + limit + '"') + (name === 'year' ? ' max="2100"' : name === 'financingMonths' ? ' max="120"' : name === 'taxRate' ? ' max="100"' : '') + '></label>';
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
    const authorization = documentKind === 'authorization';
    workspace.innerHTML = `<header class="gdoc-hero"><div><span>GESTIÓN DOCUMENTAL</span><h2>Documentos de vehículos</h2>
      <p>Una captura para la factura, los documentos de entrega y la autorización de crédito.</p></div>
      <button type="button" data-vdoc-package>Paquete financiero</button></header>
      <div class="vdoc-workspace-layout">
        <section class="vdoc-editor"><nav class="vdoc-section-nav" aria-label="Secciones de la captura">
          <a href="#vdocClient">Cliente</a>${authorization ? '<a href="#vdocAuthorization">Autorizado</a>' : '<a href="#vdocVehicle">Vehículo</a>'}<a href="#vdocSale">${authorization ? 'Fecha y lugar' : 'Venta y emisión'}</a></nav>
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
            </div><div ${authorization ? 'hidden' : ''}><div class="vdoc-fields">
              ${select('paymentMethod', 'Forma de pago', ['Contado', 'Financiado', 'Mixto'])}
              ${input('price', 'Precio de venta (RD$)', 'number')}${input('discount', 'Descuento (RD$)', 'number')}
              ${input('taxRate', 'Impuesto (%)', 'number')}${input('other', 'Otros cargos (RD$)', 'number')}
              ${input('receivedAmount', 'Monto recibido declarado (RD$)', 'number')}
            </div><p class="vdoc-sale-summary" data-vdoc-totals></p>
            <section class="vdoc-financing-editor" data-vdoc-financing hidden><h4>Condiciones del financiamiento</h4>
              <div class="vdoc-fields">${input('downPayment', 'Inicial acordado (RD$)', 'number')}
              ${input('installment', 'Cuota mensual acordada (RD$)', 'number')}
              ${input('financingMonths', 'Meses de financiamiento', 'number')}</div>
              <p data-vdoc-principal class="vdoc-help"></p>
              <p class="vdoc-help">Registra la cuota del acuerdo aprobado. El monto recibido se declara por separado; no se calcula la cuota automáticamente.</p>
            </section>
            <label>Comentarios de la factura<textarea name="saleNotes" maxlength="300" rows="3">${escape(values.saleNotes)}</textarea></label>
            <details class="vdoc-extra"><summary>Garantía y firmante de la carta de ruta</summary>
              <div class="vdoc-fields">${input('signer', 'Firmante', 'text', 100)}${input('role', 'Cargo', 'text', 50)}
              ${input('contact', 'Teléfono del firmante', 'tel', 30)}</div>
              <label>Entrega de documentos<textarea name="delivery" maxlength="350" rows="3">${escape(values.delivery)}</textarea></label>
            </details></div></section>
            <div class="vdoc-actions"><button type="button" data-vdoc-save>Guardar captura</button>
              <button type="button" data-vdoc-new>Nueva captura</button></div>
          </form>
        </section>
        <aside class="vdoc-review"><section class="vdoc-panel"><h3>Documento a preparar</h3>
          <nav class="vdoc-document-tabs" aria-label="Documento">${Object.entries(C.documentTypes).map(([id, label]) =>
            `<button type="button" data-vdoc-kind="${id}" aria-pressed="${documentKind === id}">${label}</button>`).join('')}</nav>
          <p class="vdoc-help">${authorization ? 'Solo necesitas los datos del cliente, el autorizado, la fecha y la ciudad. La autorización no requiere vehículo ni importes.' : 'La factura recibe un número DDMMAAAA + consecutivo, controlado en este navegador. Cambiar una factura ya preparada genera un número nuevo al volver a prepararla.'}</p>
          <div class="vdoc-actions"><button type="button" data-vdoc-prepare class="primary-btn">Preparar documento</button>
            <button type="button" data-vdoc-print disabled>Imprimir / guardar PDF</button></div>
          <p data-vdoc-status role="status"></p></section>
          <div class="vdoc-screen-preview" data-vdoc-preview aria-label="Vista previa del documento"></div>
        </aside>
      </div>`;
    updateTotals();
    clearPreview();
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
      report.innerHTML = T.render(values, documentKind, number);
      const preview = workspace.querySelector('[data-vdoc-preview]');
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
  workspace.addEventListener('submit', (event) => event.preventDefault());
  workspace.addEventListener('input', () => { collect(); clearPreview(); updateTotals(); });
  workspace.addEventListener('change', (event) => {
    if (event.target.tagName === 'SELECT') { collect(); clearPreview(); updateTotals(); }
  });
  workspace.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    try {
      if (button.dataset.vdocKind) {
        collect(); documentKind = button.dataset.vdocKind; render();
      }
      if (button.hasAttribute('data-vdoc-prepare')) await prepare();
      if (button.hasAttribute('data-vdoc-print') && prepared) {
        const number = documentKind === 'invoice' ? currentInvoiceNumber() : '';
        if (documentKind === 'invoice' && !number) throw Error('Vuelve a preparar la factura antes de imprimir.');
        report.innerHTML = T.render(values, documentKind, number);
        document.body.dataset.printTarget = documentKind === 'authorization' ? 'credit-authorization' : 'vehicle-documents';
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
  const observer = new ResizeObserver(fitPreview);
  observer.observe(workspace);
  window.VehicleDocuments = {
    open(kind = 'invoice') {
      if (!initialized) {
        try {
          const stored = readDatabase().draft;
          if (stored?.values) { values = { ...values, ...stored.values }; draftId = stored.id || draftId; }
        } catch (error) { window.FinancingCRM?.toast(error.message); }
        initialized = true;
      }
      if (C.documentTypes[kind]) documentKind = kind;
      render();
      document.querySelectorAll('.workspace').forEach((section) => { section.hidden = section !== workspace; });
      document.querySelector('#systemHome').hidden = true;
      document.querySelector('#workspaceMenu').hidden = true;
      document.body.dataset.workspace = 'document-management';
      document.querySelector('.app-header h1').textContent = 'Documentos de vehículos';
    }
  };
})();
