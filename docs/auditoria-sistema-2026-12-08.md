# Auditoría y optimización — Centro de Financiamiento

Fecha: 8 de diciembre de 2026. Proyecto: Centro de Financiamiento, rama main. Se conservaron las modificaciones locales existentes. No se publicó ni se hizo push.

## Hallazgos corregidos

1. **Avance incorrecto de formularios.** El cálculo inicial excluía todos los campos de una pantalla oculta y presentaba 100 %. El indicador ahora evalúa los requisitos aplicables independientemente de la apertura de la pantalla, incluye los pasos del asistente de solicitud y revisa la validez de los valores. Los cambios de campos, restricciones y condiciones actualizan el estado mediante una observación limitada y agrupada por cuadro de animación.
2. **Importes inválidos.** Los controles monetarios genéricos aceptaban texto arbitrario y negativos; su normalización podía convertir una entrada incorrecta en cero. Se conserva el formato monetario existente, se exige sintaxis válida no negativa y se bloquea la impresión de controles inválidos. La normalización ya no transforma entradas que no pasan la validación.
3. **Código obsoleto confirmado.** Se retiraron aproximadamente 21 KB: la primera definición de exportación Word, reemplazada en el mismo ámbito por la versión DOCX; el generador Excel posterior a un `return`; y los auxiliares utilizados exclusivamente por esos bloques. Se conserva el cálculo de fechas y la exportación real, verificada con descargas y revisión ZIP/XML.
4. **Inicio innecesariamente pesado.** Los dos generadores locales Word/Excel se ejecutan bajo demanda. El cargador deduplica solicitudes simultáneas, reutiliza la biblioteca disponible, permite reintentar fallos y admite únicamente dos recursos locales definidos. El botón se protege contra exportaciones simultáneas y comunica errores.
5. **Dependencia del CDN de iconos.** El estilo externo de iconos ya no bloquea el inicio. La prueba retiene la respuesta del CDN y verifica que el sistema está disponible antes de liberarla, y que el estilo se activa al terminar.
6. **Modo sin conexión incompleto.** Se completó la precarga con las dependencias locales de ambas páginas y los exportadores diferidos. Se eliminaron entradas duplicadas por versión. Las búsquedas se limitan a la caché activa y la limpieza no borra cachés de otras aplicaciones del mismo dominio. Una escritura fallida de caché no provoca una promesa rechazada sin tratar ni anula una respuesta de red válida.
7. **Nombre de instalación incorrecto.** El manifiesto todavía identificaba la aplicación como FinanPro. Ahora utiliza Centro de Financiamiento / Centro M&M.
8. **Pruebas desactualizadas.** Se migraron recorridos que pulsaban menús ocultos, omitían la confirmación de impresión o reemplazaban el motor con un simulador después de cargarlo. Se conservan los escenarios: cotización, pagarés, código de responsables del equipo, gestión documental y progreso.

## Verificación

- 29 herramientas revisadas a 1440 y 390 px: 58 estados de pantalla sin errores de JavaScript, identificadores duplicados ni desbordamiento horizontal en esas muestras.
- 53 archivos JavaScript compilados para revisar sintaxis.
- 127 pruebas unitarias aprobadas.
- Navegación, buscador Ctrl+K, formularios y progreso; cotización y sus formularios; CRM, aislamiento de expedientes, mesa de operaciones; autorizaciones y entrega; documentos de motocicletas, pagaré de uno/dos deudores y checklist.
- Impresión compartida: formatos generales, documentos largos, 144 cuotas, firmas al final, formularios principales y cotización independiente. Pagarés conservan su motor propio.
- Recarga real con el navegador sin conexión; exportación Word y Excel bajo demanda; archivos descargados con estructura ZIP íntegra y XML válido.
- Pruebas adicionales comprueban cobertura de precarga y preservación de cachés ajenas, así como reintento y deduplicación del cargador de exportación.

La evidencia generada se encuentra en `test-results/system-audit/` (carpeta local ignorada por Git).

## Limpieza conservadora

No se eliminaron archivos del usuario por aparecer sin referencias. En particular, `print-signature-standard.js/css` continúan fuera de los enlaces activos y se consideran una alternativa sustituida; no se reintrodujeron. `vendor-xlsx.js` no se carga en el inicio actual. No se borraron borradores, respaldos ni datos de almacenamiento local. No se hizo una eliminación masiva de CSS: las reglas de impresión y los estados condicionales necesitan verificación antes de retirarlas.

## Límites

Auditoría local de las pantallas, reglas y recorridos indicados, no certificación de ausencia de todo defecto posible. No se probó una impresora física, un servidor multiusuario, una base de datos externa ni tráfico de producción. La persistencia continúa siendo la del sistema existente; guardar en el navegador no equivale a almacenamiento en servidor.
