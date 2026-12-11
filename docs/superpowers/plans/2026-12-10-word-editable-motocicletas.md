# Word editable con formato del expediente de motocicletas — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir exportación DOCX editable a los ocho tipos de documentos del apartado de motocicletas, conservando contenido, identidad visual y paginación de referencia.

**Architecture:** Una captura congelada produce un modelo documental semántico y un perfil físico por documento. El motor HTML/PDF existente y el generador DOCX consumen ese modelo mediante adaptadores; Word recibe párrafos, tablas, imágenes y secciones nativas. Los pagarés conservan su composición propia y aportan sus cláusulas y mapa de páginas al adaptador Word.

**Tech Stack:** JavaScript del navegador, biblioteca local `vendor-docx.js` mediante `ExportLibraries.load('word')`, OOXML, Playwright, pruebas Node y comprobación con Word de escritorio. No se añade servidor ni base de datos.

**Spec:** [Especificación de formato y aceptación](../../word-editable-motocicletas-especificacion.md).

**Avance de ejecución:** los ocho documentos están integrados, con diez casos sintéticos de descarga, edición y paginación en Word de escritorio. Se reutiliza el contenido de la composición validada mediante un adaptador de bloques/líneas y tablas nativas; no se duplicaron las cláusulas ni el cálculo financiero. La comparación visual del PDF de Word y la tolerancia de 2 mm permanecen pendientes. Evidencia y límites: [compatibilidad Word](../../word-compatibilidad.md). Las casillas originales se conservan como alcance de aceptación; no representan una certificación completa de los casos avanzados pendientes.

**Ejecución propuesta:** secuencial en el repositorio actual, respetando las restricciones activas de colaboración y preservando cambios locales. Este plan no autoriza por sí solo publicación, push ni despliegue.

## Global Constraints

- Los ocho documentos definidos en la especificación quedan dentro del mismo panel de selección actual.
- Texto, importes, cláusulas y tablas nativos editables; imágenes únicamente para identidad y decoración.
- Carta por defecto: 215.9 × 279.4 mm; conservar el perfil aplicado y los márgenes propios del pagaré.
- Los importes provienen de `VehicleCredit`; las cláusulas conservan su fuente vigente, sin reescritura jurídica.
- No duplicar la reserva de factura, ni cambiar actos/folios por exportar una copia.
- No recortar contenido, reducir automáticamente fuentes ni fijar cantidades arbitrarias de filas por página.
- No subir datos del cliente a servicios de conversión ni depender de Word Online para visualizar archivos.
- No redistribuir Myriad Pro sin licencia; verificar la fuente en el entorno de referencia y definir explícitamente cualquier sustitución aprobada.
- Guardar o editar DOCX fuera del sistema no actualiza el expediente local.

## Review Focus

1. Nombre/dirección extensos: deben crecer los bloques sin tapar logo, importes o firma. Casos en tareas 1, 3 y 6.
2. Perfil aplicado a otro documento: Word debe resolver el perfil del tipo exportado. Casos en tareas 2 y 5.
3. Plan largo y última cuota ajustada: todas las filas y centavos deben conservarse. Casos en tareas 2, 4 y 6.
4. Pagaré con codeudor y cambio de margen: cláusulas, folios y firmas completos, sin tercera hoja inesperada en los casos de dos páginas aprobados. Casos en tareas 1, 4 y 6.
5. Fuente ausente o edición durante generación: no afirmar fidelidad no comprobada ni descargar una generación obsoleta. Casos en tareas 3, 5 y 6.

## Punto de partida comprobado

- `vehicle-documents.js` mantiene la captura y el selector; monta pagaré y checklist conservando sus formularios.
- `vehicle-documents-templates.js` genera las seis salidas comerciales; `vehicle-legal-clauses.js` centraliza las cartas.
- `vehicle-credit.js` reconcilia cuotas y alimenta amortización, pagaré y datos financieros relacionados.
- `document-engine/optimal-print.js` pagina la impresión general; `pagare-notarial.js` usa su motor propio.
- `export-libraries.js` ya carga DOCX bajo demanda y se usa en la solicitud de crédito. Esto no equivale a tener plantillas Word del módulo de motocicletas.
- Hay Word de escritorio instalado: ejecutable Office16, build `16.0.20625.20174`. Solo se comprobó su presencia; todavía no se han validado estos futuros DOCX en él.

## Archivos y límites de responsabilidad

| Archivo propuesto | Responsabilidad |
|---|---|
| `document-engine/document-format.js` | Medidas, colores, tipografía y conversión de unidades por documento. |
| `document-engine/document-model.js` | Contrato de bloques, estilos, tablas, firmas y metadatos. |
| `vehicle-document-model.js` | Construir el contenido de factura, cartas, autorización y amortización desde una captura. |
| `notarial-document-model.js` | Extraer el contenido notarial común sin cambiar sus cláusulas o reglas. |
| `document-engine/docx-layout.js` | Construir elementos Word nativos y aplicar el plan físico de páginas. |
| `vehicle-documents-word.js` | Generación de los ocho tipos y nombre del archivo. |
| `document-engine/document-export-controller.js` | Generación única, revisión, invalidación y errores de exportación. |
| `document-assets/vegamotors-band.png` | Banda decorativa sin texto documental, preparada para Word y validada visualmente. |
| `tests/word-fixtures/` | Datos sintéticos y referencias de cada documento/perfil. |
| `tests/render-word-reference.ps1` | Abrir copias de prueba en Word y exportarlas a PDF para comparación. |

Modificar únicamente los puntos necesarios en `vehicle-documents.js`, `vehicle-documents-templates.js`, `vehicle-legal-clauses.js`, `dossier-checklist.js`, `pagare-notarial.js`, los perfiles/impresión, entradas HTML y caché. No concentrar todas las plantillas en `app.js` ni reemplazar su exportación existente.

## Task 1: Congelar las referencias de contenido y formato

**Files:** crear `tests/word-fixtures/cases.json`, `tests/word-reference-browser.cjs` y `docs/word-reference-matrix.md`.

**Interfaces:** produce `ReferenceCase {id, kind, values, profile, expectedText, expectedRows, expectedPages}` y PDF de referencia generados desde los botones actuales.

- [ ] Crear casos sintéticos de los ocho documentos: contado/financiado, tres alcances de autorización existentes, estados del checklist y pagaré de uno/dos deudores.
- [ ] Agregar amortizaciones de 12 y 120 cuotas, los tres métodos, periodicidad mensual/quincenal/semanal, tasa cero y capital al término de un período.
- [ ] Agregar nombres/direcciones largos aceptados por la validación actual y casos que deban bloquearse antes de generar.
- [ ] Capturar texto semántico, importes, secuencia de filas, dimensiones y regiones del PDF. La muestra actual de 12 cuotas ocupa una hoja; la de 120, seis; confirmar esas referencias al comenzar la implementación.
- [ ] Ejecutar `node tests/word-reference-browser.cjs`. Resultado: referencias reproducibles, sin datos reales de clientes y sin alterar producción.

## Task 2: Compartir el contenido y el perfil, sin compartir el HTML paginado

**Files:** crear `document-model.js`, `document-format.js`, `vehicle-document-model.js` y `notarial-document-model.js`; adaptar los generadores actuales y `vehicle-legal-clauses.js`.

**Interfaces:**

- `VehicleDocumentModel.build({kind, values, invoiceNumber, creditPlan, checklist, notarial}) -> DocumentModel`.
- `DocumentFormat.resolve({kind, appliedProfile, notarialSettings}) -> FormatProfile`.
- `DocumentModel`: `kind`, `revision`, `metadata`, `profile`, `header`, `blocks`, `closing`, `footerPolicy`. Bloques de párrafos con runs, datos etiquetados y tablas con filas identificables.
- `PagePlan`: páginas con rangos de bloques/runs y filas, encabezado y presencia de cierre; offsets sobre contenido canónico, sin guiones decorativos.
- `OptimalPrint.resolveProfile(target)` y un adaptador de su composición a `PagePlan`; resolución por destino, sin cambiar el destino global ni reutilizar por accidente el último perfil de otro tipo.
- `NotarialPromissory.buildExportModel()` obtiene captura validada, cláusulas, firmas y mapa de páginas de su motor propio.

- [ ] Escribir pruebas de igualdad del contenido visible entre el modelo y los documentos actuales de cada caso; comprobar cifras, fechas, roles y cláusulas completas.
- [ ] Convertir las cartas comunes a bloques semánticos como fuente única, manteniendo adaptadores HTML compatibles. No crear copias independientes de las mismas cláusulas dentro del exportador.
- [ ] Añadir identificadores de bloques/filas a la composición para obtener un mapa de páginas medido, sin imponer 15 o 20 filas fijas.
- [ ] Conservar el cálculo de `VehicleCredit`, la reserva/fingerprint de factura y la validación notarial. El modelo transporta importes calculados, no vuelve a calcular el préstamo.
- [ ] Probar cambio entre autorización 1.5, amortización 1.25 y pagaré con Courier; cada documento debe conservar su propio perfil.
- [ ] Ejecutar pruebas unitarias y `vehicle-documents-browser.cjs`, `vehicle-amortization-browser.cjs`, `vehicle-suite-browser.cjs` y `notarial-vehicle-browser.cjs`. Resultado: PDF previo preservado antes de añadir Word.

## Task 3: Probar los componentes Word de alta fidelidad

**Files:** crear `document-engine/docx-layout.js`, banda decorativa y `tests/docx-layout.test.cjs`; ampliar el generador de recursos locales solo donde sea necesario.

**Interfaces:** `DocxLayout.build({model, pagePlan, assets}) -> Promise<Blob>`; `assets` contiene bytes incrustables de logos, escudo y fondo sin texto.

- [ ] Hacer una prueba técnica con la biblioteca local real: páginas Carta, secciones, tablas, encabezados/pies independientes, imagen decorativa detrás de texto y control de filas indivisibles. No suponer soporte por conocer otra versión de la biblioteca.
- [ ] Fijar conversiones únicas: mm a twips (`1440 / 25.4`), puntos a medios puntos y medidas de imagen a EMU. Carta equivale a `12240 × 15840` twips. No encadenar conversiones redondeadas.
- [ ] Usar tablas de ancho fijo para datos y distribución, celdas con ancho explícito y texto con altura automática. Los párrafos llevan interlineado, espaciado y alineación definidos, sin espacios usados como separadores.
- [ ] Conservar gradiente/marca de agua con la banda decorativa incrustada; título, fecha, número y todo el contenido siguen siendo texto nativo. Verificar recorte del blanco del logo sin cortar el emblema ni el nombre.
- [ ] Implementar estilos con nombres propios, encabezados repetibles de tabla, filas sin división y bloque completo de firmas indivisible. No utilizar alturas exactas que oculten texto.
- [ ] Aplicar secciones de página según `PagePlan` cuando la fidelidad lo requiera; configurar pies y numeración explícitos por sección, sin reiniciar PAGE en cada hoja. Mantener la política de pie/cierre de la referencia.
- [ ] Verificar tamaños compatibles con Word. Un perfil que no pueda representarse sin alterar su formato debe producir un diagnóstico; no modificar silenciosamente el perfil PDF guardado.
- [ ] Crear una carta de ruta y una autorización de dos logos; abrir sus copias en Word y medirlas contra los PDF de referencia antes de extender la solución a las demás plantillas.

## Task 4: Completar las ocho plantillas nativas

**Files:** crear `vehicle-documents-word.js` y `tests/vehicle-documents-word.test.cjs`; ampliar casos y adaptadores del checklist y del pagaré.

**Interfaces:** `VehicleDocumentsWord.generate({model, pagePlan}) -> Promise<{blob, filename, revision}>`. No asigna números de factura ni escribe datos del expediente.

- [ ] Entregar primero ruta, garantía y recibido conforme, reutilizando bloques y firmas; deben abrir editables y conservar una hoja en las referencias aprobadas.
- [ ] Añadir la factura premium: número existente, detalle de venta, descuentos, impuestos, inicial, crédito, cuota, plazo y tratamiento de capital al término. Todos los importes deben coincidir exactamente con el modelo.
- [ ] Añadir autorización: autorizado y alcance seleccionados, ambos logos e interlineado 1.5.
- [ ] Añadir checklist: tabla editable, estados fieles con símbolos de fuente definida y ejecutivo una sola vez. No agregar macros para manejar casillas.
- [ ] Añadir amortización: tablas nativas con encabezado repetido, todas las filas en orden y cierre únicamente al final; probar 12/120 cuotas y última cuota ajustada.
- [ ] Añadir pagaré uno/dos deudores: respetar actos, folios, generales, ordinales, garantía y firmas. Los saltos se vinculan al contenido canónico; no exportar como texto legal los guiones o cortes de palabra introducidos por la vista previa.
- [ ] Comparar texto e importes extraídos del DOCX con `DocumentModel`; fallar por pérdida, duplicación o diferencia de un centavo. Validar ZIP/XML y ausencia de relaciones externas.

## Task 5: Integrar la exportación en el panel habitual

**Files:** adaptar `vehicle-documents.js`, `dossier-checklist.js` y `pagare-notarial.js`; crear `document-export-controller.js` y `tests/vehicle-documents-word-browser.cjs`.

**Interfaces:** `DocumentExportController.exportActive({getPreparedModel, getPagePlan, getRevision}) -> Promise<void>`; contador de revisión por captura y bloqueo de generación concurrente.

- [ ] Añadir **Exportar Word editable** junto a las acciones actuales del documento; conservar los ocho documentos en la lista del panel derecho.
- [ ] Pasar por la misma validación y preparación del documento activo. Reutilizar el número de factura ya reservado y las condiciones compartidas.
- [ ] Congelar captura/perfil al iniciar, cargar `ExportLibraries.load('word')`, bloquear doble clic y comprobar la revisión antes de descargar. Si el usuario cambió datos, cancelar esa salida y solicitar preparar la versión actualizada.
- [ ] Descargar DOCX con nombre seguro: tipo, cliente y referencia. Liberar URL de descarga y restaurar el botón también si falla la biblioteca o el empaquetado.
- [ ] Mostrar un estado breve que distinga Word editable de PDF y aclare que los cambios externos no actualizan el expediente. La vista HTML no se etiqueta como una renderización Word real.
- [ ] Probar guardado/reapertura, factura reexportada sin renumeración, cambio de documento, generación obsoleta, carga fallida/reintento y funcionamiento sin conexión.
- [ ] Registrar nuevos recursos en HTML y caché; actualizar versiones y regenerar el paquete de estilos si cambian fuentes CSS.

## Task 6: Validación real en Word y cierre de la entrega

**Files:** crear `tests/render-word-reference.ps1`, `tests/compare-word-reference.cjs` y `docs/word-compatibilidad.md`.

**Interfaces:** entradas: directorio de DOCX sintéticos y referencias; salidas: PDF de Word, texto, métricas y reporte por documento/versión de Office.

- [ ] Abrir únicamente copias de prueba, de solo lectura, sin añadir a recientes y sin macros. Usar una instancia de automatización propia e invisible; cerrar solo los documentos de prueba y esa instancia, sin intervenir documentos del usuario.
- [ ] Confirmar Word y fuentes del entorno de referencia. Convertir los DOCX de prueba a PDF con Word; LibreOffice puede ser una segunda comprobación, pero no sustituye la evidencia de Word.
- [ ] Comparar texto, importes, número de páginas, filas, encabezados, folios y presencia/posición de las firmas. Renderizar páginas y revisar regiones de logo, título, datos, tabla y pie; aplicar los 2 mm máximos de diferencia de la especificación.
- [ ] Probar ediciones reales de nombres, cláusulas, importes y celdas para comprobar que son editables. Documentar el reflujo esperado tras aumentar texto; no prometer mantener las páginas después de cualquier edición.
- [ ] Si una plantilla no cumple, corregir su composición; no recortar contenido ni bajar la letra. No marcarla como validada con solo una comprobación ZIP/XML o una captura HTML.
- [ ] Ejecutar todas las pruebas nuevas y los recorridos existentes: `optimal-print-browser.cjs`, `optimal-print-formats.cjs`, `optimal-print-long.cjs`, `optimal-print-primary.cjs`, `optimal-print-standalone.cjs`, modalidades notariales y módulo integrado.
- [ ] Registrar exactamente los documentos, perfiles y versión de Office probados, con las limitaciones pendientes. La aplicación del navegador no puede certificar por sí sola la paginación real de cada archivo en todos los Word de destino.

## Orden de entrega

1. Carta de ruta y autorización de dos logos como prueba de fidelidad en Word.
2. Cartas restantes y factura premium.
3. Checklist y amortización.
4. Pagarés de uno/dos deudores.
5. Acciones definitivas, comprobación completa y documentación.

El paquete de entrega posterior conservará un archivo por documento y reutilizará la misma captura congelada. Su descarga agrupada se incorpora después de validar las exportaciones individuales; no es requisito para demostrar la fidelidad del primer DOCX.

## Autorrevisión del plan

- Los ocho tipos, fuentes, logos y excepciones de interlineado tienen tareas y casos definidos.
- El número de factura se reserva en el recorrido existente y no dentro del generador Word.
- Las filas, centavos, firmas y folios tienen comparaciones de contenido además de las visuales.
- La validación real de Word está separada de la comprobación estructural de OOXML.
- No se modificó código de la aplicación al preparar este plan.
