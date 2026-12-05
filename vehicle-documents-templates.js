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
  function render(values, kind, invoiceNumber = '') {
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
          ['Cuota mensual', money(Math.round(Number(values.installment) * 100))],
          ['Plazo', values.financingMonths + ' meses']
        ].map(([label, value]) => '<div><dt>' + escape(label) + '</dt><dd>' + escape(value) + '</dd></div>').join('') + '</dl></section>' : '') +
        (values.saleNotes.trim() ? '<p><b>Comentarios:</b> ' + text(values.saleNotes) + '</p>' : '') +
        '<p class="vdoc-small">Haga los cheques pagaderos a VEGAMOTORS M&M. Para consultas sobre esta factura: 809-832-0442.</p>';
    }
    if (kind === 'route') {
      content = '<p>Señores:<br><b>DIRECCIÓN GENERAL DE SEGURIDAD DE TRÁNSITO Y TRANSPORTE TERRESTRE (DIGESETT)<br>POLICÍA NACIONAL DOMINICANA<br>OTRAS ENTIDADES</b></p>' +
        '<p>Por medio de la presente hacemos constar que ' + text(fullName(values)) + ', titular de la cédula de identidad y electoral No. ' +
        text(values.id) + ', adquirió un vehículo con nosotros, descrito a continuación:</p>' +
        vehicle(values) + '<p>Le pedimos que permita transitar mientras se emiten la placa y matrícula original.</p><p>Se despide atentamente.</p>';
      closing = [[values.signer, 'VegaMotors M&M · ' + values.role + ' · ' + values.contact]];
    }
    if (kind === 'warranty') {
      content = '<p>Por este medio le informamos que no aceptamos cambios ni devoluciones de nuestras mercancías. La garantía de las motocicletas importadas con kilometraje es de <b>15 días</b>, y para las que son 0 km (nuevas), de <b>30 días</b>. La garantía solo aplica en máquina, en piezas originales. No damos garantía en la parte eléctrica ni estética de la motocicleta. Antes de llevarla, verifique bien su motocicleta.</p>' +
        '<p><b>Condición de la unidad:</b> ' + (values.condition === 'new' ? 'Nueva (0 km) · 30 días' : 'Importada con kilometraje · 15 días') + '.</p>' +
        (values.delivery.trim() ? '<p>' + text(values.delivery) + '</p>' : '') +
        '<h2>Descripción del artículo adquirido</h2>' + vehicle(values) +
        '<p>Hecho y firmado en ' + text(values.city) + ', República Dominicana, el ' + escape(date(values.date)) + '.</p>';
    }
    if (kind === 'received') {
      content = '<p>Acepto haber recibido conforme de <b>José Aníbal Moronta Mejía y/o VegaMotors M&M</b> el vehículo descrito a continuación:</p>' +
        vehicle(values) + '<p>Acepto haber recibido el vehículo descrito en óptimas condiciones y totalmente funcional, el cual ha sido probado a mi entera satisfacción.</p>' +
        '<p>Luego de recibido no podrá realizarse devolución de dinero y/o vehículo por parte del comprador, ya que fue recibido y probado a su entera satisfacción. <b>Solamente garantía de máquina.</b></p>' +
        client(values) + '<p>En ' + text(values.city) + ', República Dominicana, el ' + escape(date(values.date)) + '.</p>';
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
    const category = { invoice: 'DOCUMENTO DE VENTA', route: 'CONSTANCIA DE TRÁNSITO', warranty: 'CONDICIONES DE GARANTÍA', received: 'CONSTANCIA DE ENTREGA', authorization: 'VERIFICACIÓN Y REPORTE DE CRÉDITO' };
    return '<article class="vdoc-sheet' + (kind === 'authorization' ? ' vdoc-authorization-sheet' : '') + '" data-document="' + kind + '"><header class="vdoc-letterhead vdoc-branded-letterhead' + (invoice ? ' vdoc-invoice-letterhead' : '') + '">' +
      '<div class="vdoc-brand"><div class="vdoc-logos">' + (kind === 'authorization' ? '<img class="vdoc-mm-logo" src="LOGO%20M%26M.png" alt="M&M Inversiones">' : '') + '<img src="LOGO%20VEGAMOTORS.png" alt="VegaMotors"></div>' +
      '<div class="vdoc-company"><b>VEGAMOTORS M&M</b><small>C/ José Cabrera, esq. Joaquín Gómez<br>Frente a Aprezio · Villa Rosa, La Vega<br>Tel. 809-832-0442</small></div></div>' +
      '<div class="vdoc-branded-heading' + (invoice ? ' vdoc-invoice-heading' : '') + '"><img class="vdoc-branded-watermark" src="LOGO%20VEGAMOTORS.png" alt="" aria-hidden="true"><div><span>' + escape(category[kind]) + '</span><h1>' + (invoice ? 'FACTURA' : escape(C.documentTypes[kind])) + '</h1></div><div class="vdoc-branded-reference">' +
      (invoice ? '<strong>N.º ' + escape(invoiceNumber) + '</strong>' : '') + '<span>Emitido el ' + escape(date(values.date)) + '</span></div></div></header>' +
      content + signatures(closing) + '<footer class="vdoc-page-footer vdoc-branded-footer"><strong>VEGAMOTORS MM · Tel. 809-832-0442</strong><span>C/ José Cabrera, esq. Joaquín Gómez, frente a Aprezio · Villa Rosa, La Vega</span></footer></article>';
  }
  root.VehicleDocumentsTemplates = { render, escape, money, fullName };
})(globalThis);
