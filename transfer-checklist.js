'use strict';
(() => {
  const requirements = [
    'Matrícula original',
    'Plan Piloto',
    'Acto de venta notarizado y legalizado',
    'Cédula de identidad del vendedor',
    'Cédula de identidad del comprador',
    'Credenciales del apoderado'
  ];
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (character) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const workspace = document.createElement('section');
  workspace.id = 'transferChecklistWorkspace';
  workspace.className = 'workspace transfer-checklist';
  workspace.hidden = true;
  document.querySelector('.app-shell').append(workspace);
  const report = document.createElement('section');
  report.id = 'transferChecklistReport';
  report.hidden = true;
  document.body.append(report);
  workspace.innerHTML = `<header><div><h2>Checklist de traspaso de vehículo de motor</h2>
    <p>Marca los documentos recibidos para preparar el expediente.</p></div></header>
    <form id="transferChecklistForm">
      <label>Nombre completo del cliente<input name="customer" required maxlength="160" autocomplete="name" placeholder="Nombre y apellidos"></label>
      <p data-transfer-progress role="status">0 de 6 documentos recibidos</p>
      <fieldset><legend>Documentación</legend>
        ${requirements.map((label, index) => `<label class="transfer-requirement"><input type="checkbox" name="requirement-${index}"><span>${label}</span></label>`).join('')}
      </fieldset>
      <div class="transfer-additional">
        <label>Observaciones (opcional)<textarea name="notes" maxlength="400" rows="3"></textarea></label>
        <label>Preparado por (opcional)<input name="officer" maxlength="120"></label>
      </div>
      <div class="transfer-actions"><button type="button" data-transfer-clear>Limpiar</button>
        <button type="submit" class="primary-btn">Revisar e imprimir · Carta</button></div>
    </form>`;
  const form = workspace.querySelector('form');
  form.addEventListener('input', () => {
    const count = form.querySelectorAll('[type="checkbox"]:checked').length;
    workspace.querySelector('[data-transfer-progress]').textContent = count + ' de 6 documentos recibidos';
    report.replaceChildren();
  });
  workspace.querySelector('[data-transfer-clear]').addEventListener('click', () => {
    if (!confirm('¿Limpiar el checklist de traspaso?')) return;
    form.reset();
    form.dispatchEvent(new Event('input'));
    form.elements.customer.focus();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.customer.trim()) {
      form.elements.customer.setCustomValidity('Escribe el nombre completo del cliente.');
      form.elements.customer.reportValidity();
      form.elements.customer.setCustomValidity('');
      return;
    }
    report.innerHTML = `<article class="transfer-print-sheet">
      <header class="transfer-print-header"><img src="LOGO%20VEGAMOTORS.png" alt="VegaMotors">
        <h1>Checklist de expediente<br>Traspaso de vehículo de motor</h1></header>
      <section class="transfer-print-customer"><span>Cliente</span><strong>${escape(data.customer.trim())}</strong></section>
      <ul class="transfer-print-list">${requirements.map((label, index) => `<li><span class="transfer-print-box" aria-label="${data['requirement-' + index] ? 'Recibido' : 'Pendiente'}">${data['requirement-' + index] ? '✓' : ''}</span><span>${label}</span></li>`).join('')}</ul>
      ${data.notes.trim() ? `<section class="transfer-print-notes"><h2>Observaciones</h2><p>${escape(data.notes.trim().replace(/\s+/g, ' '))}</p></section>` : ''}
      <footer class="transfer-print-footer"><span>Preparado por</span><strong>${escape(data.officer.trim()) || '________________________________'}</strong></footer>
    </article>`;
    document.body.dataset.printTarget = 'transfer-checklist';
    window.print();
  });
  window.TransferChecklist = {
    open() {
      document.querySelectorAll('.workspace').forEach((section) => { section.hidden = section !== workspace; });
      document.querySelector('#systemHome').hidden = true;
      document.querySelector('#workspaceMenu').hidden = true;
      document.body.dataset.workspace = 'transfer-checklist';
      document.querySelector('.app-header h1').textContent = 'Checklist de traspaso';
    }
  };
})();
