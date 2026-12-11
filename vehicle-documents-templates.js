'use strict';
((root) => {
  const C = root.VehicleDocumentsCore;
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (character) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const money = (value) => 'RD$ ' + new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value / 100);
  const fullName = (values) => [values.firstNames, values.lastNames].map((value) => String(value).trim()).join(' ');
  const text = (value) => escape(String(value || '').trim());
  const date = (value) => new Intl.DateTimeFormat('es-DO', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value + 'T12:00:00Z'));
  const details = (entries, className = '') => '<dl class="vdoc-details ' + escape(className) + '">' + entries.map(([label, value]) =>
    '<div><dt>' + escape(label) + '</dt><dd>' + text(value) + '</dd></div>').join('') + '</dl>';
  const vehicle = (values) => details([
    ['Tipo', values.type], ['Marca', values.brand], ['Modelo', values.model], ['Color', values.color],
    ['Año', values.year], ['Chasis', values.chassis], ['Placa', values.plate], ['Matrícula', values.registration], ['Seguro', values.insurance]
  ], 'vdoc-vehicle-details');
  const client = (values) => details([
    ['Cliente', fullName(values)], ['Cédula', values.id], ['Dirección', values.address], ['Teléfono', values.phone]
  ]);
  const signatures = (entries) => '<div class="vdoc-signatures">' + entries.map(([name, description]) =>
    '<div><span></span><strong>' + text(name) + '</strong><small>' + text(description) + '</small></div>').join('') + '</div>';
  function render(values, kind, invoiceNumber = '', plan = null) {
    const company = ['VegaMotors M&M', 'Firma y sello de la empresa'];
    const customer = [fullName(values), values.id + ' · Firma del cliente'];
    let content = '', closing = [customer, company];
    if (kind === 'invoice') {
      const amounts = C.totals(values);
      content = '<section class="vdoc-invoice-client"><h2>Facturado a</h2>' + client(values) + '</section>' +
        '<section class="vdoc-invoice-vehicle"><h2>Vehículo adquirido</h2>' + vehicle(values) + '</section>' +
        '<section class="vdoc-invoice-settlement"><div><h2>Detalle de la venta</h2><dl class="vdoc-invoice-breakdown">' + [
          ['Precio de venta', money(amounts.price)], ['Descuento', '− ' + money(amounts.discount)],
          ['Subtotal', money(amounts.net)], ['Impuesto (' + values.taxRate + ' %)', money(amounts.tax)],
          ['Otros cargos', money(amounts.other)]
        ].map(([label, value]) => '<div><dt>' + escape(label) + '</dt><dd>' + escape(value) + '</dd></div>').join('') +
        '</dl></div><div class="vdoc-invoice-total"><span>TOTAL DE VENTA</span><strong>' + escape(money(amounts.total)) +
        '</strong><dl><div><dt>Monto recibido declarado</dt><dd>' + escape(money(amounts.received)) + '</dd></div>' +
        '<div><dt>Balance de venta</dt><dd>' + escape(money(amounts.balance)) + '</dd></div></dl>' +
        '<small>Forma de pago · ' + text(values.paymentMethod) + '</small></div></section>' +
        (C.isFinanced(values) ? '<section class="vdoc-invoice-financing"><h2>Condiciones del financiamiento</h2><dl>' + [
          ['Inicial acordado', money(Math.round(Number(values.downPayment) * 100))],
          ['Capital a financiar', money(amounts.total - Math.round(Number(values.downPayment) * 100))],
          [values.creditInitialized?'Cuota programada':'Cuota mensual', money(Math.round(Number(values.installment) * 100))],
          ['Plazo', values.creditInitialized?values.creditPeriods+' cuotas · '+root.VehicleCredit.frequencies[values.creditFrequency]:values.financingMonths + ' meses']
        ].map(([label, value]) => '<div><dt>' + escape(label) + '</dt><dd>' + escape(value) + '</dd></div>').join('') + '</dl>'+ (values.creditInitialized&&values.creditMethod==='bullet'?'<p class="vdoc-small">La cuota periódica corresponde a intereses; la última incluye el capital financiado.</p>':'')+'</section>' : '') +
        (values.saleNotes.trim() ? '<p><b>Comentarios:</b> ' + text(values.saleNotes) + '</p>' : '') +
        '<p class="vdoc-small">Haga los cheques pagaderos a VEGAMOTORS M&M. Para consultas sobre esta factura: 809-832-0442.</p>';
    }
    if(kind==='amortization'){
      if(!plan)throw Error('Calcula el crédito antes de preparar la tabla.');
      const amount=value=>money(Math.round(value*100));
      content=client(values)+'<p><b>Motocicleta:</b> '+text([values.brand,values.model,values.year].join(' · '))+' · <b>Chasis:</b> '+text(values.chassis)+'</p>'+details([
        ['Capital financiado',amount(plan.principal)],['Tasa por período',values.creditRate+' %'],['Periodicidad',root.VehicleCredit.frequencies[values.creditFrequency]],
        ['Cantidad de cuotas',String(plan.installments)],['Método',root.VehicleCredit.methods[values.creditMethod]],['Primera cuota',date(values.creditFirstDueDate)]
      ])+'<table class="vdoc-amortization-table"><thead><tr><th>N.º</th><th>Vencimiento</th><th>Cuota</th><th>Capital</th><th>Interés</th><th>Saldo</th></tr></thead><tbody>'+plan.rows.map(row=>
        '<tr><td>'+row.index+'</td><td>'+text(row.dueDate.split('-').reverse().join('/'))+'</td><td>'+amount(row.payment)+'</td><td>'+amount(row.principal)+'</td><td>'+amount(row.interest)+'</td><td>'+amount(row.balance)+'</td></tr>'
      ).join('')+'</tbody></table>'+details([['Capital total',amount(plan.principal)],['Intereses programados',amount(plan.interest)],['Total a pagar',amount(plan.total)]])+
      '<p class="vdoc-small">Plan programado; no acredita desembolso ni pagos recibidos. La última cuota puede ajustar centavos para cerrar el saldo. '+(values.creditMethod==='bullet'?'El capital se paga en la última cuota.':'')+'</p>';
    }
    if (kind === 'route') {
      content = client(values) + vehicle(values) + root.VehicleLegalClauses.route() +
        '<p>Emitida en ' + text(values.city) + ', República Dominicana, el ' + escape(date(values.date)) + '.</p>';
      closing = [[values.signer, 'VegaMotors M&M · ' + values.role + ' · ' + values.contact]];
    }
    if (kind === 'warranty') {
      content = client(values) + '<p><b>Condición declarada:</b> ' + (values.condition === 'new' ? 'Nueva (0 km)' : 'Importada con kilometraje') + '.</p>' + vehicle(values) +
        root.VehicleLegalClauses.warranty(values.condition === 'new' ? 30 : 15) +
        (values.delivery.trim() ? '<p><b>Entrega documental acordada:</b> ' + text(values.delivery) + '</p>' : '') +
        '<p>Leído y firmado en ' + text(values.city) + ', el ' + escape(date(values.date)) + '. Cada parte recibe un ejemplar.</p>';
    }
    if (kind === 'received') {
      content = client(values) + vehicle(values) + root.VehicleLegalClauses.received() +
        '<p>Entrega efectuada en ' + text(values.city) + ', República Dominicana, el ' + escape(date(values.date)) + '.</p>';
    }
    if (kind === 'authorization') {
      const authorized = values.authorizedParty === 'company' ? values.authorizedCompany + ' · RNC ' + values.authorizedRnc : C.authorizedParties[values.authorizedParty];
      const reporting = values.creditScope === 'consultation-reporting';
      content = '<section class="vdoc-authorization-party"><h2>Persona o entidad autorizada</h2><strong>' + text(authorized) +
        '</strong><p><b>Domicilio para comunicaciones:</b> ' + text(values.authorizedAddress) + '</p></section>' +
        '<p>Yo, <b>' + text(fullName(values)) + '</b>, titular de la cédula de identidad y electoral o pasaporte No. <b>' + text(values.id) +
        '</b>, autorizo expresamente a la persona o entidad identificada arriba a consultar y obtener mi reporte e historial crediticio en <b>TransUnion y/o DataCrédito de República Dominicana</b>, para evaluar mi solicitud de crédito y dar seguimiento a la relación crediticia que llegue a formalizarse.</p>' +
        (reporting ? '<p><b>Alcance adicional expresamente seleccionado:</b> autorizo al mismo responsable a suministrar a las sociedades de información crediticia los datos relativos a mis obligaciones crediticias y su comportamiento de pago, conforme a la Ley No. 172-13 y para los fines descritos en este documento.</p>' :
          '<p><b>Alcance seleccionado:</b> consulta y obtención del reporte crediticio. Este documento no incluye una autorización adicional para suministrar información sobre mis obligaciones a las sociedades de información crediticia.</p>') +
        '<p>Conozco la finalidad de la consulta y el uso de la información. Conforme al artículo 51 de la <b>Ley No. 172-13</b>, esta autorización tiene una vigencia de <b>dos (2) años</b> desde su otorgamiento. Si se formaliza una relación jurídica, podrán realizarse consultas periódicas mientras dicha relación permanezca vigente.</p>' +
        '<p>El documento firmado quedará bajo custodia del autorizado para acreditar mi consentimiento. Podré ejercer mis derechos de acceso, rectificación y supresión de datos ante el responsable, en el domicilio indicado, conforme a la normativa aplicable.</p>' +
        client(values) + '<p>Hecho y firmado en ' + text(values.city) + ', República Dominicana, el ' + escape(date(values.date)) + '.</p>';
      closing = [[fullName(values), values.id + ' · Firma del autorizante']];
    }
    const invoice = kind === 'invoice';
    const category = { amortization:'PLAN DE PAGOS DEL CLIENTE', invoice: 'DOCUMENTO DE VENTA', route: 'CONSTANCIA PRIVADA DE ADQUISICIÓN', warranty: 'CONDICIONES DE GARANTÍA', received: 'CONSTANCIA DE ENTREGA', authorization: 'VERIFICACIÓN Y REPORTE DE CRÉDITO' };
    return '<article class="vdoc-sheet' + (kind === 'authorization' ? ' vdoc-authorization-sheet' : kind==='amortization'?' vdoc-amortization-sheet':'') + '" data-document="' + kind + '"><header class="vdoc-letterhead vdoc-branded-letterhead' + (invoice ? ' vdoc-invoice-letterhead' : '') + '">' +
      '<div class="vdoc-brand"><div class="vdoc-logos">' + (kind === 'authorization' ? '<img class="vdoc-mm-logo" src="LOGO%20M%26M.png" alt="M&M Inversiones">' : '') + '<img src="LOGO%20VEGAMOTORS.png" alt="VegaMotors"></div>' +
      '<div class="vdoc-company"><b>VEGAMOTORS M&M</b><small>C/ José Cabrera, esq. Joaquín Gómez<br>Frente a Aprezio · Villa Rosa, La Vega<br>Tel. 809-832-0442</small></div></div>' +
      '<div class="vdoc-branded-heading' + (invoice ? ' vdoc-invoice-heading' : '') + '"><img class="vdoc-branded-watermark" src="LOGO%20VEGAMOTORS.png" alt="" aria-hidden="true"><div><span>' + escape(category[kind]) + '</span><h1>' + (invoice ? 'FACTURA' : escape(C.documentTypes[kind])) + '</h1></div><div class="vdoc-branded-reference">' +
      (invoice ? '<strong>N.º ' + escape(invoiceNumber) + '</strong>' : '') + '<span>Emitido el ' + escape(date(values.date)) + '</span></div></div></header>' +
      content + signatures(closing) + '<footer class="vdoc-page-footer vdoc-branded-footer"><strong>VEGAMOTORS MM · Tel. 809-832-0442</strong><span>C/ José Cabrera, esq. Joaquín Gómez, frente a Aprezio · Villa Rosa, La Vega</span></footer></article>';
  }
  root.VehicleDocumentsTemplates = { render, escape, money, fullName };
})(globalThis);
