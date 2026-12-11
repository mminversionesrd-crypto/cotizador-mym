# Word editable para el expediente de motocicletas

Fecha: 10 de diciembre de 2026. Estado: exportación integrada y verificada funcionalmente, con apertura, edición y paginación comprobadas en Word. La certificación visual de 2 mm sigue pendiente; véase [compatibilidad y evidencia](word-compatibilidad.md).

## Objetivo

Exportar documentos DOCX editables que conserven la composición de los PDF actuales: identidad visual, contenido, medidas, tablas, firmas y distribución de páginas en el entorno Word de referencia.

El texto, los importes, los datos personales, las cláusulas y las celdas deben ser elementos nativos editables. Logos, escudo y fondos decorativos pueden ser imágenes. La validación de fidelidad se realiza al generar el documento; una edición posterior en Word puede modificar su paginación.

## Alcance

| Documento | Identidad y tratamiento |
|---|---|
| Factura | Diseño premium actual, logo VegaMotors, número reservado existente, venta, inicial y condiciones del crédito. |
| Carta de ruta | Timbrado VegaMotors, texto vigente y firma del representante. |
| Carta de garantía | Timbrado VegaMotors, condición de la unidad y cláusulas vigentes. |
| Recibido conforme | Timbrado VegaMotors, entrega, observaciones y firmas actuales. |
| Autorización de crédito | Dos logos, autorizado y alcance elegidos, interlineado 1.5. |
| Amortización | Logo VegaMotors, todas las cuotas, mismas fechas e importes y cierre en la última hoja. |
| Checklist del expediente | Dos logos, estados elegidos y ejecutivo una sola vez. |
| Pagaré de motocicleta | Variantes de uno y dos deudores; identidad notarial, cláusulas, actos, folios y fuente elegida. Conserva su motor propio. |

Las cartas, factura y checklist deben conservar una hoja cuando el mismo caso de referencia cabe en una hoja del sistema. Los pagarés de referencia actuales ocupan dos hojas; los documentos extensos siguen el número de páginas del plan validado, sin truncar para imponer un límite.

## Formato que debe viajar con el documento

- Carta por defecto: 215.9 × 279.4 mm; respetar papel, orientación y márgenes válidos elegidos para el documento. El pagaré mantiene Carta y sus márgenes propios.
- Resolver el perfil del documento que se exporta, incluyendo su última configuración aplicada; nunca tomar el perfil global de otro documento abierto anteriormente.
- Myriad Pro donde la salida vigente la utiliza; cuerpo, tablas y notas conservan sus tamaños. Autorización: 1.5; documentos con perfil 1.25: 1.25. El pagaré conserva la fuente seleccionada y su tratamiento propio.
- Azul principal `#006AB2`, transición hacia `#0084C8` y borde `#004B82` del timbrado vigente. La factura mantiene su jerarquía diferenciada.
- Logos completos, proporcionales e incrustados. El emblema notarial no se sustituye por el timbrado comercial.
- Dirección, teléfono, textos de pie, numeración y firmas siguen la política del documento actual: algunas partes aparecen únicamente en la última página.
- Los importes se toman del cálculo existente; no se recalculan con fórmulas nuevas en Word. Las fechas usan la misma presentación española del sistema, independientemente de la configuración regional de Office.

## Fidelidad y límites

No se aceptan conversiones de toda la página a imagen, HTML disfrazado de DOCX, tablas con contenido recortado ni reducción automática de letra para forzar una hoja. Los saltos se derivan de bloques y filas medidos, no de un número fijo de renglones.

Se pretende igualdad de contenido y correspondencia visual medible en Word de escritorio de referencia. No se promete identidad píxel a píxel en todas las versiones de Office, fuentes sustituidas, aplicaciones móviles o después de editar el contenido. El PDF sigue siendo la salida visual definitiva.

La vista previa del navegador continúa siendo la del sistema. No se presentará como una renderización real de Word. Las ediciones realizadas fuera del sistema no modifican el expediente automáticamente.

## Aceptación

1. DOCX abre en Word sin reparación, con texto y tablas editables e imágenes incrustadas; no contiene macros ni dependencias externas.
2. Identidad, cláusulas, números de factura, actos, folios, cifras y estados coinciden con el modelo congelado de generación.
3. En las muestras de referencia, número de páginas igual al PDF, sin páginas vacías, filas repetidas/perdidas, firmas separadas o logos tapados.
4. Posición de regiones principales con diferencia máxima de 2 mm respecto a la referencia aprobada; ninguna superposición ni salida del área útil.
5. Amortización: se conservan todas las filas y centavos; capital más interés coincide con pagos y el saldo final es cero.
6. Se prueban nombres y direcciones largos dentro de los límites del formulario, tasa cero, capital al término, uno/dos deudores, tres periodicidades, cambios de margen y fuente ausente.
7. Exportar de nuevo la misma factura conserva su número. Cambiar el contenido sujeto a numeración utiliza las reglas existentes.
8. Exportación funciona sin conexión después de instalar la caché del sistema; editar los datos durante la generación invalida esa generación.
