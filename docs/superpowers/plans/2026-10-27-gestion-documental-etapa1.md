# Gestión documental — primera etapa Implementation Plan

> **For agentic workers:** Use executing-plans to implement this plan task-by-task.

**Goal:** Generar paquetes de préstamos y motocicletas desde un formulario compartido.
**Architecture:** Núcleo puro de validación y reglas, adaptador al cálculo existente, plantillas escapadas y pantalla independiente integrada a SystemHome.
**Tech Stack:** HTML, CSS y JavaScript sin dependencias nuevas. Node test y Playwright.
**Spec:** Acuerdos confirmados en esta conversación el 27 de octubre de 2026.

## Global Constraints
- Autorización a favor de VegaMotors y/o M&M Inversiones, calle José Cabrera, esquina Joaquín Gómez, Villa Rosa, La Vega; tres años; una por persona.
- Préstamos: autorización, amortización y checklist. Motocicletas: además factura, recibido conforme, garantía y ruta; estos cuatro exclusivamente para el principal.
- No generar pagarés. Sí permitir marcarlos en checklist.
- Garantía: 15 días usadas importadas; 30 días nuevas; máquina, excluye electricidad/estética, sin cambios/devoluciones según modelo confirmado.
- Condiciones de placa, matrícula, seguro y entrega editables y opcionales. Checklist Pendiente/Realizado/No aplica.
- Reutilizar calculatePlan y paymentDate existentes; no modificar cotización activa al generar documentos.
- Mantener borradores separados por producto. Ningún dato de modelos reales se instala ni publica.

## Review Focus
- Desactivar codeudor elimina su presencia en documentos y vuelve sus requisitos No aplica.
- Descuento/inicial nunca duplicados: venta neta - inicial = financiado.
- Cuotas redondeadas suman exactamente capital e intereses; última cuota ajusta centavos.
- Nombres y texto largo o HTML no desbordan ni se interpretan como marcado.
- Impresión muestra únicamente documentos seleccionados y conserva todas las páginas.

### Task 1 — Reglas y cálculo
Files: document-management-core.js, document-management-finance.js, tests/document-management-core.test.cjs.
- [x] Pruebas fallidas de validación, checklist, principales y totales.
- [x] Implementar núcleo y adaptador al motor existente; verificar pruebas.

### Task 2 — Formulario y plantillas
Files: document-management.js, document-management-templates.js, document-management.css.
- [x] Formulario por producto, revisión, borradores y checklist editable.
- [x] Plantillas completas y paginadas con vista previa e impresión individual/conjunta.

### Task 3 — Integración y verificación
Files: index.html, system-navigation.js, system-home.js, service-worker.js, tests/document-management-browser.cjs.
- [x] Menú Gestión documental con Préstamos y Motocicletas.
- [x] Verificar ambos productos, codeudor, cambios de datos, cálculos, impresión Carta y móvil.
- [x] Revisión independiente; corregir hallazgos; respaldo y copia al proyecto autorizado.

Ruling: el texto de modelos se conserva y se adaptan las personas autorizadas y la vigencia según acuerdo; no se declara validación jurídica.
Ruling: las gestiones son borradores independientes del CRM; cargar expediente activo exige acción explícita.

## Resultado de revisión
- Corregidos descuento mayor al precio, aislamiento al traer otro expediente y vencimiento de cuota única.
- Verificadas garantías 15/30 días y escape HTML de datos.
- El control de impresión detecta desborde antes de habilitar la salida.
- Los modelos reales se consultaron como referencia; no se copiaron datos de clientes al proyecto.
