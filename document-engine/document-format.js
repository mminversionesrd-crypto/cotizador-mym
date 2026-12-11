/* Physical units shared by the native Word adapter. No locale-dependent dates or money. */
(function(root){
 'use strict';
 const api=Object.freeze({mmToTwips:mm=>Math.round(mm*1440/25.4),pxToTwips:px=>Math.round(px*15),pxToPoints:px=>px*.75,
  filename(kind,client,reference=''){return [kind,client,reference].filter(Boolean).join(' - ').normalize('NFKC').replace(/[<>:"/\\|?*\x00-\x1f]/g,'').replace(/[. ]+$/,'').slice(0,160)+'.docx';}});
 if(typeof module!=='undefined')module.exports=api;else root.DocumentFormat=api;
})(typeof window==='undefined'?globalThis:window);
