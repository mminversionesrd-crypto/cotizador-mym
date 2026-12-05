# Gestión documental — primera etapa

## Esquema

Gestión documental → Préstamos o Motocicletas → Operación → Personas → Condiciones → Revisión → Vista previa → Impresión / PDF.

## Datos compartidos
- Referencia, fecha de emisión y entrega, ciudad y colaborador.
- Deudor: nombres, apellidos, cédula o pasaporte, estado civil, ocupación, dirección, sector, provincia y teléfono.
- Codeudor opcional: los mismos datos, con autorización individual.
- Capital, tasa, método de interés, plazo, frecuencia y primera cuota; tipo y descripción de garantía.
- Motocicleta: tipo, marca, modelo, color, año, chasis, motor, placa, matrícula, seguro y condición.
- Venta: precio, descuento, inicial, impuesto, otros cargos y número real de factura.
- Condiciones elegibles/editables de placa, matrícula, seguro y entrega; firmante y teléfono de carta de ruta.

## Documentos
| Documento | Préstamos | Motocicletas | A nombre de |
|---|---|---|---|
| Autorización de crédito/datos | Sí | Sí | Una individual por deudor y codeudor activo |
| Amortización | Sí | Sí | Operación y obligados identificados |
| Checklist | Sí | Sí | Expediente |
| Factura | No | Sí | Principal |
| Recibido conforme | No | Sí | Principal |
| Carta de garantía | No | Sí | Principal |
| Carta de ruta | No | Sí | Principal |

El pagaré y el acto de venta se preparan aparte y solo figuran como requisitos del checklist.

## Reglas acordadas
- Autorización a favor de VegaMotors y/o M&M Inversiones, calle José Cabrera, esquina Joaquín Gómez, Villa Rosa, La Vega, por tres años.
- Garantía de máquina: 30 días nueva, 15 días importada con kilometraje; sin electricidad/estética ni cambios/devoluciones según modelo confirmado.
- Checklist inicia Pendiente; el colaborador marca Realizado o No aplica. Sin codeudor sus requisitos quedan No aplica.
- Fórmula y calendario reutilizados del cotizador. Última cuota ajusta centavos. Cuota única vence al final del plazo.
- La inicial es acordada: no se presume pago ni desembolso; la factura no sustituye el recibo.
- Borradores separados por producto. Guardar/recuperar en el navegador y descargar/cargar ficha JSON.
- Traer expediente activo comienza una captura limpia para evitar mezclar cliente, chasis o factura.
- Vista previa e impresión comparten las mismas hojas Carta; se pueden seleccionar documentos o imprimirlos individualmente.
- Si los textos exceden la hoja se bloquea la impresión y se solicita reducirlos; no se oculta contenido.

## Verificación
Pruebas automáticas del núcleo y cálculo, recorrido de ambos productos en navegador, codeudor, recuperación de borrador, aislamiento, impresión seleccionada y pantallas de 390/768/1440 px. PDFs de prueba: préstamo con codeudor 4 hojas; motocicleta con codeudor 8; factura individual 1; amortización 144 cuotas 10.

## Acabado documental
Formato Carta vertical con márgenes laterales de 0.60 pulgadas y superior de 0.50 e inferior de 0.40 pulgadas. Dos logos visibles en cada hoja, cuerpo de 10.5 puntos, títulos de 15 puntos y columnas sin cuadrículas. Las tablas extensas se reparten en más hojas para conservar legibilidad. Efectos de profundidad únicamente en la vista previa.

## Composición uniforme
Títulos centrados, narrativa justificada y bloque de firmas al pie de la última hoja. Líneas de firma centradas, por encima del nombre e identificación. Vista previa ajustada al ancho disponible. El esquema detallado está en esquema-formato-documental.md.

El cierre documental se ancla mediante un área de página independiente; los logos son mayores y todo texto destacado en negrita se imprime en mayúsculas.
