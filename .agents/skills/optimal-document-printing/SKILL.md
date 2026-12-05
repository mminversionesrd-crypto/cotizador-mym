---
name: optimal-document-printing
description: Mantener y verificar impresión HTML y PDF del Centro de Financiamiento, con papel y márgenes editables, tablas y firmas al pie. Usar al modificar formatos o resolver defectos de impresión; los pagarés conservan su motor propio.
---

# Impresión del Centro de Financiamiento

Proyecto principal: C:\Users\PC\Documents\Centro de Financiamiento. No modificar copias antiguas como sustituto.

Consultar docs/impresion-optima-implementacion.md desde la raíz. Usar document-engine/optimal-print.js para componer las mismas páginas de vista previa e impresión y print-profiles.js para validar medidas y guardar perfiles por documento. El botón original valida datos antes de abrir el diálogo. Mantener pagarés en su recorrido original.

Reservar el cierre antes de paginar y mostrar las firmas solo en la última página del documento. No usar cantidades fijas de filas ni espaciadores sobre flujos continuos. No recortar ni reducir escala para hacer caber contenido. Bloquear impresión con una incidencia si un bloque indivisible no cabe. Conservar todas las filas, importes y párrafos, incluso en tablas anidadas o múltiples.

Revalidar y recomponer al editar papel, orientación, márgenes, tipografía, tamaños, interlineado, espacio para firma, logos, encabezado o numeración. Una generación anterior no puede habilitar Imprimir tras una edición posterior.

Tras cambiar estilos fuente ejecutar node tests/build-print-styles.cjs desde la raíz. Al publicar una revisión actualizar versiones de recursos en ambas páginas HTML, PrintProfiles.version y la caché y recursos de service-worker.js. No volver a enlazar print-signature-standard.js/css: pertenecen al recorrido reemplazado.

Verificar botones reales con tests/optimal-print-browser.cjs, optimal-print-formats.cjs, optimal-print-long.cjs, optimal-print-primary.cjs y optimal-print-standalone.cjs. Ejecutar también node --test tests/print-profiles.test.cjs tests/document-composition.test.cjs tests/service-worker-fetch.test.cjs. Localizar las bibliotecas del entorno; no asumir Playwright instalado en el repositorio.

Inspeccionar geometría, texto, logos, firmas y numeración en PDF renderizado. Al copiar el iframe para exportar muestras con Playwright, conservar el origen file://; about:blank no puede cargar esas imágenes locales. Comparar filas e importes, documentos largos, cierre único, tablas anidadas y edición del perfil durante generación.

Registrar formatos y dispositivos pendientes sin afirmar comprobaciones físicas no realizadas. Conservar borradores y cambios locales del usuario. No publicar ni hacer push sin autorización.
