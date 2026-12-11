/* Carga local bajo demanda; los generadores no bloquean el inicio del CRM. */
(() => {
 'use strict';
 const libraries = Object.freeze({word:{file:'vendor-docx.js',global:'docx'},excel:{file:'vendor-xlsx-style.js',global:'XLSX'}});
 const pending = new Map();
 function load(kind) {
  if (!Object.hasOwn(libraries,kind)) return Promise.reject(new Error('Generador de exportación desconocido.'));
  const item=libraries[kind];
  if(window[item.global])return Promise.resolve(window[item.global]);
  if(pending.has(kind))return pending.get(kind);
  const promise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src=new URL(item.file,document.baseURI).href;script.async=true;
   const finish=(error)=>{script.onload=null;script.onerror=null;if(error){script.remove();reject(error);}else resolve(window[item.global]);};
   script.onload=()=>finish(window[item.global]?null:new Error('No se pudo inicializar el generador de '+kind+'.'));
   script.onerror=()=>finish(new Error('No se pudo cargar el generador local. Recarga el sistema e inténtalo nuevamente.'));
   document.head.append(script);
  });
  pending.set(kind,promise);
  promise.then(()=>pending.delete(kind),()=>pending.delete(kind));
  return promise;
 }
 window.ExportLibraries=Object.freeze({load});
})();
