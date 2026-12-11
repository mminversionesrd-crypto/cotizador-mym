# Expediente de motocicletas integrado

## Uso
Gestión documental → Documentos de motocicletas: una barra ofrece factura, ruta, garantía, recibido conforme, autorización de crédito, pagaré de motocicleta y checklist del expediente. Los datos de cliente y unidad se capturan en el formulario compartido. Guardar expediente local conserva también los datos del pagaré y los estados del checklist en este navegador. No hay persistencia en servidor ni firma electrónica.

## Pagaré
Se utiliza el mismo motor notarial existente, sin duplicar plantillas. Sus dos modalidades habilitadas dentro del módulo son un deudor con motocicleta y deudor principal más codeudor con motocicleta. Pide acto, folio inicial, fecha, capital, cuota acordada, cantidad de cuotas, periodicidad mensual/quincenal/semanal, tasa por período, método y mora pactada. El folio final se calcula desde las páginas medidas. Solicita las generales personales que falten. La cuota manual se contrasta con el cálculo del método/tasa/plazo (tolerancia de dos centavos); si discrepa se bloquea la impresión para corregir el acuerdo.

Cliente y vehículo se leen del formulario compartido; se mantienen de solo lectura dentro del pagaré para evitar versiones contradictorias de la identidad. El capital inicial se propone desde venta menos inicial cuando la venta es financiada; el usuario revisa las condiciones. La cantidad de cuotas corresponde a períodos: no se convierten semanas a meses automáticamente. El modelo disponible solo permite Motor/Pasola, para no describir un carro como motocicleta.

La vista previa, el diálogo de márgenes, el PDF y la impresión conservan su motor notarial. Los accesos independientes continúan funcionando. Los formularios se montan y desmontan al navegar; las sesiones de cada expediente se conservan en su captura, no se copian informes ya paginados como datos.

## Checklist
Se prellenan cliente, codeudor, capital, cuota, plazo, periodicidad, tasa, producto, precio, inicial y chasis. Si no hay codeudor, sus documentos comienzan en No aplica; si se agrega posteriormente, vuelven a Pendiente. Los demás estados los marca el usuario: generar un documento no acredita su firma ni expediente completo. El ejecutivo aparece una sola vez al final. La impresión usa tres columnas para los datos y casillas legibles; el perfil inicial reserva 15 mm para firma. Textos extraordinariamente largos o perfiles personalizados pueden producir más hojas y deben revisarse.

## Validación
`tests/vehicle-suite-browser.cjs`: flujo compartido; cuota discordante bloqueada; pagarés uno/dos deudores; dos páginas Carta por muestra; checklist de una página; preservación de estados; guardado/reapertura; navegación al pagaré independiente; expediente nuevo vacío.
`tests/vehicle-documents-core.test.cjs`: cambios en el pagaré/checklist no renumeran una factura existente.
También se ejecutaron las pruebas del módulo de vehículos, modalidades notariales, composición documental y recorridos de impresión general.
Se inspeccionaron los PDF renderizados de las muestras. No se probó una impresora física ni se publicó en GitHub.
