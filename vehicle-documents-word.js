/* The exporter never reserves invoice numbers, calculates credit, or edits the record. */
(()=>{
 'use strict';
 let busy=false;
 const delay=()=>new Promise(resolve=>setTimeout(resolve,80));
 function source(kind){
  if(kind==='promissory'){
   const dialog=document.querySelector('#notarialPrintDialog');if(!dialog?.open||dialog.dataset.ready!=='true')return null;
   if(dialog.wordSourceRevision!==VehicleDocuments.exportContext().revision)throw Error('La vista previa contiene datos anteriores. Prepara el documento actualizado antes de exportar.');
   const form=document.querySelector('#notarialPromissoryForm'),n=name=>Number(form.elements[name].value);
   return {dialog,pages:[...dialog.querySelectorAll('.notarial-modal-preview .notarial-print-page')],profile:{width:215.9,height:279.4,top:n('marginTop'),bottom:n('marginBottom'),left:n('marginLeft'),right:n('marginRight'),font:11,fontFamily:form.elements.printFont.value},settings:JSON.stringify([...form.elements].filter(x=>x.name).map(x=>[x.name,x.value,x.checked]))};
  }
  const dialog=document.querySelector('#optimalPrintDialog');if(!dialog?.open||dialog.dataset.ready!=='true')return null;
  const expected=kind==='checklist'?'dossier-checklist':kind==='amortization'?'vehicle-amortization':kind==='authorization'?'credit-authorization':'vehicle-documents';
  if(OptimalPrint.target!==expected)return null;
  if(OptimalPrint.sourceRevision!==VehicleDocuments.exportContext().revision)throw Error('La vista previa contiene datos anteriores. Prepara el documento actualizado antes de exportar.');
  const doc=dialog.querySelector('iframe')?.contentDocument;
  return {dialog,pages:[...doc.querySelectorAll('.op-page')],profile:{...OptimalPrint.profile},settings:JSON.stringify(Object.fromEntries(new FormData(dialog.querySelector('form'))))};
 }
 async function fromPreview(){
  if(busy)return;busy=true;
  let button;try{
   const initial=VehicleDocuments.exportContext();button=document.querySelector('[data-vdoc-word]');if(button)button.disabled=true;
   let src;const deadline=Date.now()+20000;
   while(!(src=source(initial.kind))){if(Date.now()>deadline)throw Error('Revisa los datos requeridos y prepara una impresión válida antes de exportar Word.');if(VehicleDocuments.exportContext().kind!==initial.kind)throw Error('Cambió el documento seleccionado. Vuelve a exportarlo.');await delay();}
   const context=VehicleDocuments.exportContext(),revision=context.revision,settings=src.settings;
   const previewButton=src.dialog.querySelector('[data-word-export-preview]');if(previewButton)previewButton.disabled=true;
   let status=src.dialog.querySelector('[data-word-status]');if(!status){status=document.createElement('p');status.dataset.wordStatus='';status.setAttribute('role','status');src.dialog.append(status);}status.textContent='Generando Word editable…';
   if(!src.pages.length)throw Error('No hay páginas válidas para exportar.');
   const model=await DocumentModel.capture(src.pages,src.profile,context),blob=await DocxLayout.build(model);
   const current=source(context.kind);
   if(VehicleDocuments.exportContext().revision!==revision||!current||current.settings!==settings)throw Error('Los datos o el formato cambiaron. Revisa y exporta la versión actualizada.');
   const filename=DocumentFormat.filename(context.title,context.client,context.reference),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
   status.textContent='Word descargado. Texto y tablas editables. Word necesita las fuentes del documento; una sustitución de fuente o edición puede cambiar su distribución.';
   return {filename,pages:model.pages.length};
  }catch(error){const dialog=document.querySelector('#notarialPrintDialog[open],#optimalPrintDialog[open]');if(dialog){let p=dialog.querySelector('[data-word-status]');if(!p){p=document.createElement('p');p.dataset.wordStatus='';dialog.append(p);}p.setAttribute('role','alert');p.textContent=error.message;}throw error;}
  finally{busy=false;if(button?.isConnected)button.disabled=false;for(const d of document.querySelectorAll('dialog')){const b=d.querySelector('[data-word-export-preview]');if(b)b.disabled=d.dataset.ready!=='true';}}
 }
 window.VehicleDocumentsWord=Object.freeze({fromPreview});
 // Allow a new copy after changing and applying margins, without leaving the preview.
 document.addEventListener('click',event=>{if(!event.target.closest('[data-word-export-preview]'))return;fromPreview().catch(error=>{const d=event.target.closest('dialog');let s=d.querySelector('[data-word-status]');if(!s){s=document.createElement('p');s.dataset.wordStatus='';d.append(s);}s.textContent=error.message;});});
 new MutationObserver(()=>{for(const dialog of document.querySelectorAll('#optimalPrintDialog[open],#notarialPrintDialog[open]')){
  const existing=dialog.querySelector('[data-word-export-preview]'),visible=document.querySelector('#vehicleDocumentsWorkspace')?.hidden===false;
  if(existing){if(existing.hidden===visible)existing.hidden=!visible;existing.disabled=busy||dialog.dataset.ready!=='true';continue;}
  if(!visible)continue;
  const button=document.createElement('button');button.type='button';button.dataset.wordExportPreview='';button.textContent='Exportar Word editable';button.disabled=busy||dialog.dataset.ready!=='true';dialog.querySelector('.op-actions,header')?.append(button);
 }}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden','data-ready']});
})();
