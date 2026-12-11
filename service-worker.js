"use strict";

const CACHE_NAME = "mym-financiamiento-single-window-v80";
const APP_SHELL = ["./document-engine/document-format.js","./document-engine/document-model.js","./document-engine/docx-layout.js","./vehicle-documents-word.js",
  "./cotizacion-motocicletas.html",
  "./cotizacion-motocicletas.css",
  "./cotizacion-motocicletas.js",
  "./document-engine/print-profiles.js",
  "./document-engine/optimal-print.js",
  "./document-engine/print-style-bundle.js",
  "./document-engine/optimal-print.css",
  "./document-management-core.js",
  "./document-management-finance.js",
  "./document-management-templates.js",
  "./document-management.js",
  "./vehicle-documents.js",
  "./vehicle-credit.js",
  "./vehicle-documents-core.js",
  "./vehicle-documents-templates.js",
  "./vehicle-legal-clauses.js",
  "./vehicle-documents.css",
  "./motorcycle-individual.js",
  "./document-management.css",
  "./financing-crm.js",
  "./financing-crm-core.js",
  "./financing-crm.css",
  "./financing-form-bridge.js",
  "./bank-dashboard.js",
  "./bank-dashboard.css",
  "./system-home.css",
  "./crm-design.css",
  "./color-actions.css",
  "./system-home.js",
  "./dossier-checklist.js",
  "./transfer-checklist.js",
  "./transfer-checklist.css",
  "./performance-core.js",
  "./performance.js",
  "./performance.css",
  "./system-navigation.js",
  "./",
  "./index.html",
  "./styles.css",
  "./ultimate-ui.css",
  "./ultimate-ui.js",
  "./operation-workbench.css",
  "./operation-workbench.js",
  "./operation-core.js",
  "./operation-repository.js",
  "./product-rules.js",
  "./product-policies.json",
  "./product-flows.js",
  "./operation-calculators.js",
  "./collateral-evaluation.js",
  "./document-center.js",
  "./app.js",
  "./contact-authorization.js",
  "./contact-authorization.css",
  "./delivery-letterhead.css",
  "./pagare-notarial.css",
  "./pagare-notarial.js",
  "./document-engine/page-geometry.js",
  "./document-engine/document-blocks.js",
  "./document-engine/pagination-engine.js",
  "./document-engine/line-finisher.js",
  "./document-engine/document-layout-contract.js",
  "./document-engine/notarial-fonts.js",
  "./document-engine/notarial-debtors.js",
  "./document-engine/notarial-vehicle.js",
  "./escudo-notarial.png",
  "./LOGO%20M%26M.png",
  "./LOGO%20VEGAMOTORS.png",
  "./app.webmanifest",
  "./menu-empresarial.css",
  "./calculadora-express.css",
  "./quote-reference.css",
  "./pagare-privado.css",
  "./export-libraries.js",
  "./preapplication-core.js",
  "./pagare-privado.js",
  "./calculadora-express.js",
  "./menu-acordeon.js",
  "./vendor-docx.js",
  "./vendor-xlsx-style.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("mym-financiamiento-") && key !== CACHE_NAME).map((key) => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(fetch(event.request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {}));
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request, { ignoreSearch: true });
    if (cached) return cached;
    if (event.request.mode === "navigate") return (await cache.match("./index.html")) || Response.error();
    return Response.error();
  }));
});
