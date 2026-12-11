'use strict';
((root) => {
  const documentTypes = { invoice: 'Factura de venta', amortization:'Tabla de amortización', route: 'Carta de ruta', warranty: 'Carta de garantía', received: 'Recibido conforme', authorization: 'Autorización de crédito' };
  const authorizedParties = { jose: 'José Aníbal Moronta Mejía', jarvis: 'Jarvis Miguel Moronta Mejía', company: 'Empresa / razón social' };
  const authorizationFields = ['authorizedParty', 'authorizedCompany', 'authorizedRnc', 'authorizedAddress', 'creditScope'];
  const vehicleTypes = ['Pasola', 'Motor', 'Carro', 'Jeepeta', 'Camioneta', 'Otro'];
  const statuses = ['Pendiente', 'En trámite'];
  const defaults = (date) => ({
    date, city: 'La Vega', firstNames: '', lastNames: '', id: '', address: '', phone: '',
    type: 'Pasola', brand: '', model: '', color: '', year: '', chassis: '',
    plate: 'Pendiente', registration: 'Pendiente', insurance: 'En trámite', condition: 'used',
    price: '', discount: '0', taxRate: '0', other: '0', receivedAmount: '0', paymentMethod: 'Contado',
    saleNotes: '', signer: 'José Aníbal Moronta Mejía', role: 'Administrador', contact: '809-812-6946',
    delivery: '',
    downPayment: '', installment: '', financingMonths: '',
    authorizedParty: '', authorizedCompany: '', authorizedRnc: '',
    authorizedAddress: 'C/ José Cabrera, esq. Joaquín Gómez, frente a Aprezio, Villa Rosa, La Vega', creditScope: 'consultation'
  });
  const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || '') &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  const cents = (value) => Math.round(Number(value) * 100);
  const isFinanced = (values) => ['Financiado', 'Mixto'].includes(values.paymentMethod);
  function fingerprint(values) {
    const normalized = { ...values };
    for (const key of [...authorizationFields, "notarial", "checklist", "creditInitialized", "creditPrincipal", "creditRate", "creditPeriods", "creditFrequency", "creditMethod", "creditFirstDueDate"]) delete normalized[key];
    if(isFinanced(values)&&values.creditInitialized){if(values.creditFrequency&&values.creditFrequency!=='monthly')normalized.creditFrequency=values.creditFrequency;if(values.creditMethod==='bullet')normalized.creditBullet=true;}
    if (!isFinanced(values)) for (const key of ['downPayment', 'installment', 'financingMonths']) delete normalized[key];
    return JSON.stringify(normalized);
  }
  function totals(values) {
    const price = cents(values.price), discount = cents(values.discount), other = cents(values.other);
    const net = price - discount;
    const tax = Math.round(net * Number(values.taxRate) / 100);
    const total = net + tax + other;
    return { price, discount, net, tax, other, total, received: cents(values.receivedAmount), balance: total - cents(values.receivedAmount) };
  }
  function validate(values, kind) {
    const errors = [];
    if (!documentTypes[kind]) return ['Selecciona un documento.'];
    const required = [
      ['date', 'fecha'], ['city', 'ciudad'], ['firstNames', 'nombres'], ['lastNames', 'apellidos'],
      ['id', 'cédula'], ['address', 'dirección'], ['phone', 'teléfono']
    ];
    if (kind !== 'authorization') required.push(['brand', 'marca'],
      ['model', 'modelo'], ['color', 'color'], ['year', 'año'], ['chassis', 'chasis'],
      ['plate', 'placa o estado'], ['registration', 'matrícula o estado'], ['insurance', 'seguro o estado']
    );
    if (kind === 'route') required.push(['signer', 'firmante'], ['role', 'cargo'], ['contact', 'teléfono del firmante']);
    for (const [key, label] of required) if (!String(values[key] || '').trim()) errors.push('Completa ' + label + '.');
    if (!validDate(values.date)) errors.push('Revisa la fecha de emisión.');
    if (kind !== 'authorization') {
      if (!vehicleTypes.includes(values.type)) errors.push('Selecciona un tipo de vehículo.');
      if (!['used', 'new'].includes(values.condition)) errors.push('Selecciona la condición del vehículo.');
      if (!Number.isInteger(Number(values.year)) || Number(values.year) < 1950 || Number(values.year) > 2100) errors.push('El año debe estar entre 1950 y 2100.');
    }
    if (String(values.phone).replace(/\D/g, '').length < 10) errors.push('Revisa el teléfono del cliente.');
    const limits = { firstNames: 70, lastNames: 70, id: 25, address: 220, phone: 30, city: 60,
      ...(kind === 'authorization' ? { authorizedAddress: 180, ...(values.authorizedParty === 'company' ? { authorizedCompany: 120, authorizedRnc: 20 } : {}) } :
      { brand: 50, model: 80, color: 40, chassis: 70, plate: 50, registration: 50, insurance: 70, saleNotes: 300, delivery: 350, signer: 100, role: 50, contact: 30 }) };
    for (const [key, limit] of Object.entries(limits)) if (String(values[key] || '').length > limit) errors.push('El campo ' + key + ' supera ' + limit + ' caracteres.');
    if (kind === 'authorization') {
      if (!Object.hasOwn(authorizedParties, values.authorizedParty)) errors.push('Selecciona a quién autorizas.');
      if (!String(values.authorizedAddress || '').trim()) errors.push('Completa el domicilio para comunicaciones del autorizado.');
      if (!['consultation', 'consultation-reporting'].includes(values.creditScope)) errors.push('Selecciona el alcance de la autorización.');
      if (values.authorizedParty === 'company') {
        if (!String(values.authorizedCompany || '').trim()) errors.push('Completa la razón social de la empresa.');
        if (!/^(?:\d{9}|\d{11})$/.test(String(values.authorizedRnc || '').replace(/[-\s]/g, ''))) errors.push('Indica el RNC de la empresa con 9 u 11 dígitos.');
      }
    }
    if (kind === 'invoice') {
      for (const key of ['price', 'discount', 'taxRate', 'other', 'receivedAmount']) {
        if (values[key] === '' || !Number.isFinite(Number(values[key])) || Number(values[key]) < 0 ||
          !Number.isSafeInteger(cents(values[key]))) errors.push('Revisa los importes de la venta.');
      }
      if (!(Number(values.price) > 0)) errors.push('Indica el precio de venta.');
      if (cents(values.discount) > cents(values.price)) errors.push('El descuento no puede superar el precio.');
      if (Number(values.taxRate) > 100) errors.push('El impuesto debe estar entre 0 y 100 %.');
      const amounts = totals(values);
      if (!Number.isSafeInteger(amounts.total) || amounts.total < 0) errors.push('El total de venta no es válido.');
      if (amounts.received > amounts.total) errors.push('El monto recibido supera el total de venta.');
      if (!['Contado', 'Financiado', 'Mixto'].includes(values.paymentMethod)) errors.push('Selecciona la forma de pago.');
      if (isFinanced(values)) {
        if (String(values.downPayment ?? '').trim() === '' || !Number.isSafeInteger(cents(values.downPayment)) || Number(values.downPayment) < 0 || cents(values.downPayment) >= amounts.total) errors.push('Indica un inicial válido, menor que el total de venta.');
        if ((!(Number(values.installment) > 0) && !(values.creditInitialized && values.creditMethod==='bullet' && Number(values.installment)===0)) || !Number.isSafeInteger(cents(values.installment))) errors.push('Indica el valor de la cuota mensual.');
        if (!Number.isInteger(Number(values.financingMonths)) || Number(values.financingMonths) < 1 || Number(values.financingMonths) > (values.creditInitialized?600:120)) errors.push(values.creditInitialized?'Indica una cantidad de 1 a 600 cuotas.':'Indica un plazo de 1 a 120 meses.');
      }
    }
    return [...new Set(errors)];
  }
  function reserveInvoice(database, draftId, values) {
    const errors = validate(values, 'invoice');
    if (errors.length) throw Error(errors.join(' '));
    const snapshotFingerprint = fingerprint(values);
    const existing = database.invoices.find((invoice) => invoice.draftId === draftId && invoice.fingerprint === snapshotFingerprint);
    if (existing) return existing.number;
    const [year, month, day] = values.date.split('-');
    const prefix = day + month + year;
    const maximum = database.invoices.filter((invoice) => invoice.number.startsWith(prefix))
      .reduce((max, invoice) => Math.max(max, Number(invoice.number.slice(8)) || 0), 0);
    if (maximum >= 999) throw Error('Se alcanzó el límite de 999 facturas para esta fecha.');
    const number = prefix + String(maximum + 1).padStart(3, '0');
    database.invoices.push({ number, draftId, fingerprint: snapshotFingerprint, values: { ...values }, createdAt: new Date().toISOString() });
    return number;
  }
  const api = { documentTypes, vehicleTypes, statuses, defaults, validDate, totals, validate, isFinanced, fingerprint, reserveInvoice, authorizedParties, authorizationFields };
  if (typeof module === 'object') module.exports = api;
  else root.VehicleDocumentsCore = api;
})(globalThis);
