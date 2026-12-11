/* Compares actual Word page captures with system PDF pages. */
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {createCanvas} = require('@napi-rs/canvas');
async function main(){
 const dir=path.resolve('test-results/word-comparison');
 const pages=JSON.parse(fs.readFileSync(path.join(dir,'word-pages.json'),'utf8').replace(/^\uFEFF/,''));
 const pdfjs=await import(pathToFileURL(require.resolve('pdfjs-dist/legacy/build/pdf.mjs')));
 const names={invoice:'Factura',route:'Carta de ruta',warranty:'Carta de garantía',received:'Recibido conforme',authorization:'Autorización',checklist:'Checklist',amortization:'Plan de 12 cuotas','amortization-long':'Plan de 120 cuotas','promissory-single':'Pagaré: un deudor','promissory-double':'Pagaré: dos deudores'};
 const report=[];const cards=[];
 for(const name of [...new Set(pages.map(p=>p.document))]){
  const word=pages.filter(p=>p.document===name);
  const pdf=await pdfjs.getDocument({data:new Uint8Array(fs.readFileSync(path.resolve('test-results/word-final-acceptance',name+'-reference.pdf'))),useSystemFonts:true}).promise;
  const row={document:name,wordPages:word.length,pdfPages:pdf.numPages,pageCountMatches:word.length===pdf.numPages,letter:true};
  for(let n=1;n<=pdf.numPages;n++){
   const pg=await pdf.getPage(n),vp=pg.getViewport({scale:2});
   const canvas=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height));
   await pg.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
   fs.writeFileSync(path.join(dir,name+'-pdf-'+n+'.png'),canvas.toBuffer('image/png'));
   row.letter &&= Math.abs(vp.width/2-612)<1 && Math.abs(vp.height/2-792)<1;
   fs.writeFileSync(path.join(dir,name+'-pdf-'+n+'-text.json'),JSON.stringify((await pg.getTextContent()).items.map(i=>({text:i.str,transform:i.transform,width:i.width,height:i.height})),null,2));
   if(word.some(p=>p.page===n))cards.push(`<section><h2>${names[name]||name} · página ${n}</h2><div class="pair"><figure><figcaption>PDF del sistema</figcaption><img loading="lazy" src="${name}-pdf-${n}.png"></figure><figure><figcaption>Word: página real renderizada</figcaption><img loading="lazy" src="${name}-${n}.png"></figure></div></section>`);
  }
  report.push(row);await pdf.destroy();
 }
 fs.writeFileSync(path.join(dir,'comparison.json'),JSON.stringify(report,null,2));
 fs.writeFileSync(path.join(dir,'comparacion.html'),`<!doctype html><html lang="es"><meta charset="utf-8"><title>Comparación Word / PDF</title><style>body{font:16px system-ui;background:#edf3f8;color:#17324b;margin:24px}header,section{background:white;padding:24px;border-radius:16px;margin-bottom:24px}h1{margin-top:0}p{max-width:1000px;line-height:1.6}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px}figure{margin:0;min-width:0}img{width:100%;border:1px solid #c6d5e3}figcaption{font-weight:bold;margin-bottom:12px}table{border-collapse:collapse}td,th{padding:8px 18px;border-bottom:1px solid #ddd;text-align:left}@media(max-width:700px){.pair{grid-template-columns:1fr}}</style><header><h1>Comparación real de Word y PDF del sistema</h1><p>Datos ficticios. Word se capturó mediante su representación nativa de cada página (Enhanced Metafile), usando Microsoft Print to PDF como controlador. La columna izquierda se renderizó desde el PDF del sistema. Estas imágenes no son una exportación PDF realizada por Word.</p><p><strong>La coincidencia en cantidad de páginas no certifica igualdad visual.</strong> Revisar especialmente textos pequeños del encabezado, dirección, saltos de línea, tablas y firmas. La conversión directa Word → PDF continúa sin certificarse.</p><table><tr><th>Documento</th><th>Word</th><th>PDF</th><th>Carta</th></tr>${report.map(r=>`<tr><td>${names[r.document]}</td><td>${r.wordPages}</td><td>${r.pdfPages}</td><td>${r.letter?'Sí':'No'}</td></tr>`).join('')}</table></header>${cards.join('')}</html>`);
 console.log(JSON.stringify(report));
}
main().catch(e=>{console.error(e);process.exitCode=1});
