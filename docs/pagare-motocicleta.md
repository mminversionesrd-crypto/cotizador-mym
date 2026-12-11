# Pagaré con garantía de motocicleta

Se habilitan cuatro modalidades en Pagaré notarial: un deudor, deudor con codeudor, un deudor con motocicleta y deudor con codeudor y motocicleta. El segundo compareciente figura como codeudor o codeudora, sin cláusula automática de solidaridad. Se conservaron los datos notariales y de testigos previamente configurados; el nuevo modelo no sustituye ni precarga datos de clientes o motocicletas.

Las variantes de motocicleta requieren marca, modelo, año de fabricación, color, registro, placa y chasis. Registro y placa admiten su estado real escrito expresamente. Se valida el año, la longitud y la presencia de datos, sin exigir un VIN de 17 caracteres a motocicletas antiguas. Al cambiar a una modalidad sin garantía se conservan los valores en la sesión, pero no se incorporan al pagaré.

La tercera cláusula identifica la motocicleta. Los intereses pasan a cuarto; incumplimiento, quinto; bienes, sexto; otorgamiento público, séptimo; ejecución extrajudicial, octavo; domicilio y cierre, noveno. Las modalidades sin vehículo conservan sus siete cláusulas. Se mantienen los cálculos del sistema: el modelo aportado decía 18 cuotas mensuales y 12 meses, contradicción que no se trasladó a la plantilla. La tasa de mora decimal se expresa coherentemente en letras y números.

La octava cláusula reproduce el alcance solicitado conforme a los artículos 83 y siguientes de la Ley 45-20. El artículo 83 inicia el régimen de ejecución; la ejecución extrajudicial tiene disposiciones específicas, incluyendo el artículo 119. La generación de este pagaré no inscribe una garantía ni inicia una ejecución. Fuente de revisión: https://www.sb.gob.do/regulacion/leyes/ley-no-45-20-garantias-mobiliarias/ . El formato no certifica la suficiencia jurídica del acto ni sustituye su revisión notarial.

El motor notarial continúa separado del compositor de cartas y facturas. Las firmas se reservan juntas y solo aparecen al final; se conserva un cierre con texto antes de ellas. Se comprueba el margen inferior de seguridad de las firmas. Si es necesario trasladar el cierre a otra página, la comprobación de blancos admite únicamente el espacio medido del bloque trasladado en la hoja inmediatamente anterior. Los demás controles de integridad, folios y márgenes siguen activos.

Pruebas: tests/notarial-vehicle.test.cjs, tests/notarial-debtors.test.cjs, tests/notarial-print-regression.cjs y tests/notarial-vehicle-browser.cjs. Se revisaron cuatro modalidades, singular/plural, codeudor, nueve ordinales, ausencia de solidaridad, cédulas distintas, datos de la garantía, mora decimal, folios, firmas, vista móvil y PDF Carta. En las muestras, motocicleta con un deudor usa dos hojas; con codeudor usa tres en Courier y dos en Arial. Myriad Pro también se verificó. Las muestras contienen clientes de prueba y están en test-results/notarial-vehicle.

No se realizó una impresión en papel ni se modificó el documento Word original.


## Revisión de impresión del 7 de diciembre de 2026
- Sin número de registro, concepto de financiamiento ni confirmación de desembolso.
- Paso Revisión: márgenes superior, inferior, izquierdo y derecho editables en mm (8–25), aplicados a medición y papel Carta.
- Motocicletas: interlineado 1.25 a 11 pt, sin escalado ni recortes.
- Seis combinaciones de modalidad y fuente verificadas en PDF: dos hojas Carta con firmas completas. Datos extensos o márgenes mayores pueden requerir más páginas; no se elimina contenido para forzar dos.

El botón de impresión abre ahora un diálogo propio de revisión con márgenes y tipografía. Aplicar recompone el pagaré con su motor notarial, invalida la impresión mientras hay cambios y muestra exactamente el texto paginado. Los extremos libres de los renglones de continuación se completan con guiones medidos, sin añadir una línea ni alterar el texto legal.
