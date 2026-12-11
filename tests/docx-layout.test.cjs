const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const format=require('../document-engine/document-format.js');
async function nativeTable(rows,{lineOnly}={}){
 class Element{constructor(options){this.options=options;this.root=[];}}
 const constants=new Proxy({},{get:(_,key)=>String(key)}),d={Document:Element,Paragraph:Element,TextRun:Element,Table:Element,TableRow:Element,TableCell:Element,WpsShapeRun:Element,XmlComponent:Element,Packer:{toBlob:async doc=>doc}};
 for(const key of ['AlignmentType','BorderStyle','TabStopType','FrameAnchorType','FrameWrap','LineRuleType','WidthType','TableAnchorType','TableLayoutType','HeightRule','HorizontalPositionRelativeFrom','VerticalPositionRelativeFrom','TextWrappingType','SectionType'])d[key]=constants;
 const context={window:{},ExportLibraries:{load:async()=>d},DocumentFormat:format};vm.runInNewContext(fs.readFileSync('document-engine/docx-layout.js','utf8'),context);
 const doc=await context.window.DocxLayout.build({metadata:{title:'Prueba'},profile:{width:215.9,height:279.4,left:12.7,right:12.7,top:12.7,bottom:12.7,font:10},pages:[{images:[],blocks:lineOnly?[lineOnly]:[{type:'table',x:0,y:50,width:200,height:80,rows}]}]});
 return doc.options.sections[0].children[1].options;
}
const line=(x,y,text='RD$ 100.00')=>({x,y,runs:[{x,text,width:60,font:'Myriad Pro',size:9,bold:false,italic:false,color:'000000',spacing:0,line:12}]});
const cell=(width,colSpan,lines)=>({width,colSpan,lines,padding:[2,2,2,2],background:'FFFFFF',border:'CCCCCC'});
test('Word conserva alineación y separación vertical medidas dentro de las celdas',async()=>{
 const table=await nativeTable([{height:60,header:false,cells:[cell(200,1,[line(40,0),line(40,40)])]}]);
 const paras=table.rows[0].options.children[0].options.children;
 assert.equal(paras[0].options.indent.left,600);
 assert.equal(paras[0].options.run?.size,18,'la marca de párrafo usa los mismos 9 pt del texto, sin heredar 10 pt');
 assert.equal(paras[1].options.spacing.before,420);
});
test('la cuadrícula Word respeta columnas desiguales bajo un encabezado combinado',async()=>{
 const table=await nativeTable([{height:20,header:true,cells:[cell(200,2,[line(0,0,'Encabezado')])]},{height:20,header:false,cells:[cell(90,1,[line(0,0)]),cell(110,1,[line(0,0)])]}]);
 assert.equal(JSON.stringify(table.columnWidths),JSON.stringify([1350,1650]));
});
test('los párrafos a la izquierda o justificados conservan su alineación',async()=>{
 for(const[css,word]of [['left','LEFT'],['start','LEFT'],['justify','JUSTIFIED'],['right','RIGHT'],['center','CENTER']]){
  const p=await nativeTable([],{lineOnly:{...line(0,0,'Texto de prueba'),type:'line',alignment:css,boxX:0,boxWidth:200}});
  assert.equal(p.alignment,word,css);
 }
});
