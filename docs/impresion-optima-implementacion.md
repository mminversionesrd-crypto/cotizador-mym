# Impresión óptima — implementación

## Ventanas auxiliares — 11 de diciembre de 2026

Se reprodujo que dos clics rápidos en Imprimir / guardar PDF abrían dos ventanas y que las ventanas permanecían abiertas al finalizar. El motor ahora conserva una sola ventana activa: los clics posteriores la enfocan, sin crear copias. El evento `afterprint` cierra esa ventana al imprimir o cancelar. Un cierre manual o un error permite volver a intentar. No se cierran ventanas personales del usuario.

`tests/print-window-lifecycle.cjs` comprueba concurrencia, cierre, reintento y ventanas bloqueadas, además del botón original de exportación Word: una descarga DOCX y cero ventanas nuevas. La inspección de PDF en `optimal-print-native.cjs` usa una copia exacta de la composición de la ventana, en el mismo origen; la captura automática PDF también emite `afterprint`, por lo que no debe usar una ventana destinada a cerrarse en ese evento. Se mantienen las comprobaciones de geometría y tipografía de la ventana original antes de copiarla.

Proyecto: C:\Users\PC\Documents\Centro de Financiamiento. Fecha: 4 de noviembre de 2026.

## Uso

El botón Imprimir abre «Impresión · revisar antes de imprimir». Ajustar el perfil, pulsar Aplicar y revisar y después Imprimir / guardar PDF. El perfil se guarda por tipo de documento. Elegir papel coincidente y escala 100 % en el diálogo del navegador y desactivar sus encabezados y pies. Los pagarés conservan su recorrido propio.

La vista previa y la impresión utilizan las mismas páginas aisladas con medidas físicas, cuerpo flexible y cierre reservado. Solo la última hoja muestra las firmas. Una combinación inválida de medidas o un bloque indivisible demasiado grande bloquea la impresión con un mensaje.

## Responsabilidades

- document-engine/print-profiles.js: papel, medidas, límites y perfiles por documento.
- document-engine/optimal-print.js: datos congelados, recursos, composición por altura real, configuración, vista previa e impresión.
- document-engine/optimal-print.css: panel de configuración.
- document-engine/print-style-bundle.js: estilos locales preparados para impresión y apertura directa de index.html.
- tests/build-print-styles.cjs: regenerar el paquete al cambiar estilos fuente.
- index.html y cotizacion-motocicletas.html: cargan el motor al final.
- service-worker.js: caché versionada, incluidos nuevos recursos y cotización independiente.
- .agents/skills/optimal-document-printing/SKILL.md: mantenimiento y verificaciones.

print-signature-standard.js/css son archivos anteriores sin enlaces activos. No deben cargarse junto al nuevo motor.

## Inventario

| Familia | Entrada | Recorrido |
|---|---|---|
| Cotización y amortización | confirmPrintBtn | Motor nuevo |
| Solicitud | printApplicationBtn | Motor nuevo |
| Evaluación | printEvaluationBtn | Motor nuevo |
| Entrega de documentos | printDeliveryBtn | Motor nuevo |
| Visita de cobro y promesa | printCollectionBtn | Motor nuevo; ambos bloques de firma al cierre |
| Presolicitud | printPreApplicationBtn | Motor nuevo; perfil horizontal inicial |
| Recibo, acuerdo, entrega de motocicleta, expediente, autorización, desembolso, saldo, cierre de caja y comunicación | data-print de su formulario | Motor nuevo |
| Gestión Documental: autorizaciones, amortización, checklist, factura, recibido, garantía y ruta | data-gdoc-action=print / data-gdoc-print | Motor nuevo; reúne amortizaciones anteriores para volver a paginar por altura |
| Cotización independiente de motocicletas | printQuote | Motor nuevo |
| Pagarés privados y notariales | Botones originales | Motor propio preservado |

Las exportaciones Word/Excel mantienen sus recorridos propios y no se regeneraron con el motor HTML/PDF.

## Verificación

Pruebas nuevas: optimal-print-browser.cjs (botón real, PDF, perfiles, tipografía, invalidación de generación, multitablas y excepción de pagaré); optimal-print-formats.cjs (nueve formatos); optimal-print-primary.cjs (solicitud, evaluación, entrega, cobro y presolicitud); optimal-print-long.cjs (144 cuotas reales, importes y paquete con codeudor); optimal-print-standalone.cjs y print-profiles.test.cjs.

Muestras en test-results/optimal-print. render-optimal-pdf.cjs renderiza últimas páginas para inspección. No usar capturas HTML como sustituto del PDF.

La revisión independiente detectó y permitió corregir: generaciones antiguas tras editar, firmas de promesa omitidas, prioridad tipográfica y duplicación de contenido con tablas múltiples o anidadas. Se añadieron casos específicos.

Las pruebas unitarias del contrato notarial y de recursos sin conexión se mantienen. Las pruebas antiguas de navegador del pagaré privado y notarial encontraron, respectivamente, navegación anterior oculta y una aserción de ancho de vista previa. No se presentan como aprobadas ni se modificó el motor notarial para ocultar esos resultados.

## Límites y decisiones

Se verifica Chrome de escritorio con datos de prueba. Falta una impresión física representativa en la impresora del usuario. No se promete compatibilidad sin pruebas en otros navegadores. La entrada validada son los botones de la aplicación; Ctrl+P dirige al botón del formulario activo cuando existe.

Se conservaron cambios previos. No se hizo commit, push ni publicación. El paquete de estilos permite apertura file:// porque el navegador impide leer hojas locales mediante CSSOM. Se reserva cierre en cada página y solo se muestra en la última; esta reserva evita hojas solo de firmas.

## Resultado final
Versión 20261104-optimal-3. Pasaron las cinco suites nuevas de navegador, el paquete de ocho documentos con codeudor, la comparación exacta de 144 filas e importes y 28 pruebas unitarias. El validador Python de skills no estaba disponible por falta de PyYAML; se comprobaron estructura, referencias y ausencia de campos pendientes con una validación local alternativa. Se renderizaron los PDF con logos cargados y firmas al pie. Queda pendiente únicamente la comprobación física en el dispositivo del usuario dentro de los límites descritos.


## Mejora puntual: salida PDF, Myriad Pro y unidades
Versión 20261104-optimal-4. Los estilos de la composición excluyen consultas adaptativas de pantalla para conservar la distribución al imprimir. Se añade Myriad Pro mediante la fuente local instalada, con carga explícita antes de medir. Las medidas se presentan en milímetros o pulgadas con conversión 25.4 y almacenamiento interno en milímetros; al aplicar se sincronizan las medidas del papel. La prueba del botón real comprueba dimensiones y tipografía idénticas entre vista previa y modo impresión, conversión de unidades y fuente Myriad Pro.


## Corrección del envío final a impresión
Versión 20261104-optimal-6. El botón final y el atajo del diálogo imprimen una ventana independiente con una copia del documento revisado. Los márgenes se declaran en @page y la caja impresa ocupa únicamente el área útil; las regiones medidas se conservan sin que la paginación flexible traslade el cierre. Se reserva un píxel de seguridad para redondeo físico y la numeración tiene altura suficiente para no generar una hoja vacía. Los logos viajan integrados en el paquete de estilos y en la salida, sin depender de URLs locales al abrir la ventana.
Prueba nueva obligatoria para el paso final: node tests/optimal-print-native.cjs. Sigue el clic real a Imprimir / guardar PDF, verifica la ventana utilizada, compara geometría y fuente con la vista previa y analiza el PDF. Casos aprobados: A4 con márgenes superior 20 mm, derecho 10 mm, inferior 15 mm e izquierdo 25 mm; Carta con préstamo personal de ocho cuotas, Myriad Pro y márgenes de media pulgada. Se verifican una sola página, tamaño físico y coordenada del margen en PDF. Las pruebas de la vista previa no sustituyen esta comprobación.
