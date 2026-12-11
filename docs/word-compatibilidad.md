# Exportación Word del expediente de motocicletas

Revisión: 11 de diciembre de 2026. La exportación DOCX de los ocho documentos está integrada; no se ha publicado ni hecho push en esta revisión.

## Uso

En el panel habitual de documentos, completar los datos y pulsar **Exportar Word editable**. El sistema valida y abre la composición de impresión. Desde esa misma ventana se puede aplicar el formato y exportar otra copia. La factura conserva su número reservado. Una vista preparada con datos anteriores se bloquea y debe prepararse de nuevo.

Los documentos contienen texto, tablas y filas nativas editables. Logos, bandas, líneas decorativas y marca de agua son imágenes incrustadas. No hay macros, vínculos externos ni conversión del texto completo a una imagen. Los cambios hechos en Word no se sincronizan con el expediente del navegador.

## Evidencia comprobada

- 145 pruebas unitarias, incluyendo regresiones para alineación de celdas y encabezados combinados.
- Descargas de diez casos sintéticos desde botones reales: los ocho documentos, pagaré con uno/dos deudores y amortización larga.
- Word de escritorio 16.0, build 16.0.20625: apertura, paginación y modificación/restauración de texto y celdas en memoria, sin modificar los archivos originales.
- Factura financiada, ruta, garantía, recibido, autorización, checklist y amortización de 12 cuotas: una hoja cada uno. Pagarés: dos hojas. Amortización de 120 cuotas: seis hojas y seis tablas nativas.
- ZIP/XML válidos, filas completas, saldo final cero y ausencia de relaciones externas.
- Recarga sin conexión, exportación local y reexportación de factura sin renumeración. Generación única, rechazo de captura obsoleta y reintento tras error.
- Regresiones de impresión general, formatos, documentos largos, formularios principales, cotización independiente, módulo integrado y pagaré notarial.

Los resultados reproducibles se generan en `test-results/word-final-acceptance/`. Los datos son ficticios. `word-verification.json` registra páginas, edición, tablas y versión de Office.

## Comparación visual realizada — 11 de diciembre de 2026

Se capturaron las 17 páginas de los diez casos directamente desde Word mediante `Page.EnhMetaFileBits`, usando Microsoft Print to PDF como controlador únicamente de la instancia de prueba. Se renderizaron también las 17 páginas PDF del sistema a la misma escala. La galería está en `test-results/word-comparison/comparacion.html`; las cantidades y dimensiones comprobadas están en `comparison.json`.

Los diez casos coinciden en cantidad de páginas y tamaño Carta. Esto no equivale a igualdad visual: **la fidelidad visual no pasa la revisión**. En la factura de Word, FACTURA se parte y su última letra queda fuera del encabezado; la fecha también se divide. En ruta, el subtítulo se superpone con el título. La dirección del timbrado presenta saltos y superposición. En el plan largo, el título de amortización se divide y sale de la franja azul. El fondo degradado del recuadro de totales tampoco se reproduce igual. Las imágenes lado a lado permiten revisar además tablas, firmas y cuerpo de cada documento.

No se certifica tolerancia de 2 mm. Estas capturas representan páginas reales de Word, pero no son PDFs exportados por Word. Para repetir la comparación: `powershell -NoProfile -File tests/render-word-pages.ps1` y `node tests/compare-word-pages.cjs`, con las dependencias Node disponibles.

## Límites pendientes

La conversión automática de Word a PDF no finalizó en este entorno en varios intentos, también con documentos de control. Por tanto, **no se certifica todavía la comparación visual de cada PDF de Word ni la tolerancia de 2 mm**. La paginación y edición anteriores sí se comprobaron directamente con Word. La impresión/PDF del sistema conserva su recorrido probado.

Myriad Pro y las fuentes del pagaré deben estar disponibles en el equipo que abre el archivo. No se redistribuyen fuentes ni se incrustan archivos de fuente en el repositorio. Word puede sustituirlas y cambiar medidas. Editar texto o usar otra versión de Office también puede cambiar la distribución. La vista del navegador muestra la composición del sistema, no un renderizado de Word.

## Decisiones de implementación

El contenido se extrae de la composición validada existente para conservar una sola fuente de cláusulas, cifras y estados. Los textos del documento siguen siendo editables; algunos párrafos se representan por líneas medidas para mantener los saltos del plan. Su edición extensa puede requerir reorganizar el texto en Word.

Las tablas usan elementos nativos de Word, fuera de cuadros de texto. Su altura mínima considera separadamente contenido, márgenes y bordes; esto evita contar el espacio interno dos veces y generar páginas adicionales. No se reducen fuentes ni se fijan alturas exactas que recorten filas.

Los archivos locales previos se conservaron. No se hicieron commits automáticos ni se modificaron documentos personales abiertos en Word.

## Comandos

Con las dependencias Node del entorno disponibles:

```powershell
$env:WORD_OUTPUT='test-results/word-final-acceptance'
node tests/vehicle-documents-word-browser.cjs
node tests/vehicle-word-state-browser.cjs
node tests/offline-export-browser.cjs
python tests/word-document-structure.py test-results/word-final-acceptance
powershell -NoProfile -File tests/render-word-reference.ps1 -Directory test-results/word-final-acceptance -SkipPdf
```

La conversión PDF de Word es opcional mediante `-RenderPdf`; puede quedar bloqueada en este equipo. El modo predeterminado comprueba Word sin iniciar esa conversión. La prueba selecciona el controlador virtual solo en su instancia de Word, sin cambiar la impresora predeterminada de Windows.
