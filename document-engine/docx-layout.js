/* Native OOXML adapter for the measured, immutable document model. */
(()=>{
 'use strict';
 async function build(model){
  const d=await ExportLibraries.load('word'),F=DocumentFormat,p=model.profile,tw=F.pxToTwips;
  const noBorder={style:d.BorderStyle.NONE,size:0,color:'FFFFFF'},borders={top:noBorder,bottom:noBorder,left:noBorder,right:noBorder,insideHorizontal:noBorder,insideVertical:noBorder};
  function line(item,{before=0,indent=true,keep=false,positioned=false,alignment}={}){
   const frameX=item.boxX??item.x;
   if(positioned&&item.alignment)alignment=item.alignment==='center'?d.AlignmentType.CENTER:['right','end'].includes(item.alignment)?d.AlignmentType.RIGHT:item.alignment==='justify'?d.AlignmentType.JUSTIFIED:d.AlignmentType.LEFT;
   let edge=item.x,pending=null;const children=[],tabs=[];
   const flush=()=>{if(pending){children.push(new d.TextRun(pending));pending=null;}};
   for(const r of item.runs){
    if(r.x-edge>3){flush();const right=['right','end'].includes(r.align)&&Number.isFinite(r.boxRight),center=r.align==='center'&&Number.isFinite(r.boxLeft),x=right?r.boxRight:center?(r.boxLeft+r.boxRight)/2:r.x,position=tw(x-(positioned?frameX:!indent?item.x:0));tabs.push({type:right?d.TabStopType.RIGHT:center?d.TabStopType.CENTER:d.TabStopType.LEFT,position});children.push(new d.TextRun('\t'));}
    const options={font:r.font,size:Math.round(r.size*2),bold:r.bold,italics:r.italic,color:r.color,characterSpacing:Math.round(r.spacing*15)};
    if(pending&&Object.entries(options).every(([k,v])=>pending[k]===v))pending.text+=r.text;
    else{flush();pending={...options,text:r.text};}edge=r.x+r.width;
   }
   flush();
   const height=Math.max(...item.runs.map(r=>r.line),1);
   const mark=item.runs.reduce((a,b)=>b.size>a.size?b:a);
   const frame=positioned?{type:'absolute',position:{x:F.mmToTwips(p.left)+tw(frameX),y:F.mmToTwips(p.top)+tw(item.y)},width:item.boxWidth?tw(item.boxWidth):F.mmToTwips(p.width-p.left-p.right)-tw(frameX),height:tw(height),anchor:{horizontal:d.FrameAnchorType.PAGE,vertical:d.FrameAnchorType.PAGE},rule:'atLeast',wrap:d.FrameWrap.NONE,space:{horizontal:0,vertical:0}}:undefined;
   return new d.Paragraph({children,frame,alignment,run:{font:mark.font,size:Math.round(mark.size*2),bold:mark.bold,italics:mark.italic,color:mark.color},spacing:{before:tw(Math.max(0,before)),after:0,line:tw(height),lineRule:d.LineRuleType.EXACT},indent:{left:indent&&!positioned?tw(Math.max(0,item.x)):0,right:0},tabStops:tabs,keepNext:keep,keepLines:true,widowControl:false});
  }
  function table(block){
   const count=Math.max(...block.rows.map(row=>row.cells.reduce((n,c)=>n+c.colSpan,0)));
   const complete=block.rows.find(row=>row.cells.length===count&&row.cells.every(c=>c.colSpan===1));
   const widths=complete?complete.cells.map(c=>tw(c.width)):block.rows[0].cells.flatMap(c=>Array.from({length:c.colSpan},()=>tw(c.width/c.colSpan)));
   if(widths.length!==count)throw Error('No se pudo representar la cuadrícula de la tabla sin alterar sus columnas.');
   const buildCell=cell=>{
    let cursor=0;
    const aligned=['right','end','center'].includes(cell.align),alignment=aligned?(cell.align==='center'?d.AlignmentType.CENTER:d.AlignmentType.RIGHT):undefined;
    const firstY=cell.lines[0]?.y||0;
    const paragraphs=cell.lines.map(l=>{const y=l.y-firstY,paragraph=line(l,{before:Math.max(0,y-cursor),indent:!aligned,alignment});cursor=Math.max(cursor,y)+Math.max(...l.runs.map(r=>r.line));return paragraph;});
    const borderWidth=cell.borderWidth??.333;
    const result=new d.TableCell({width:{size:tw(cell.width),type:d.WidthType.DXA},columnSpan:cell.colSpan,margins:{top:tw(cell.padding[0]),right:tw(cell.padding[1]),bottom:tw(cell.padding[2]),left:tw(cell.padding[3])},shading:cell.background!=='000000'?{fill:cell.background}:undefined,borders:{...borders,bottom:{style:borderWidth?d.BorderStyle.SINGLE:d.BorderStyle.NONE,size:Math.round(borderWidth*6),color:cell.border}},children:paragraphs.length?paragraphs:[new d.Paragraph({spacing:{after:0,before:0},children:[]})]});
    return result;
   };
   return new d.Table({width:{size:tw(block.width),type:d.WidthType.DXA},columnWidths:widths,layout:d.TableLayoutType.FIXED,float:{horizontalAnchor:d.TableAnchorType.PAGE,verticalAnchor:d.TableAnchorType.PAGE,absoluteHorizontalPosition:F.mmToTwips(p.left)+tw(block.x),absoluteVerticalPosition:F.mmToTwips(p.top)+tw(block.y),topFromText:0,bottomFromText:0,leftFromText:0,rightFromText:0},borders,
    rows:block.rows.map(row=>{const padding=Math.max(...row.cells.map(c=>c.padding[0]+c.padding[2]+(c.borderWidth||0)));return new d.TableRow({cantSplit:true,tableHeader:row.header,height:{value:tw(Math.max(0,row.height-padding)),rule:d.HeightRule.ATLEAST},children:row.cells.map(buildCell)});})});
  }
  const pageSections=model.pages.map((page,pageIndex)=>{
   const children=[];
   // Decorations are anchored to the physical page; text remains fully editable.
   const anchors=page.images.map(img=>new d.ImageRun({type:'png',data:Uint8Array.from(atob(img.data.split(',')[1]),c=>c.charCodeAt(0)),transformation:{width:img.width,height:img.height},floating:{horizontalPosition:{relative:d.HorizontalPositionRelativeFrom.PAGE,offset:Math.round((p.left*96/25.4+img.x)*9525)},verticalPosition:{relative:d.VerticalPositionRelativeFrom.PAGE,offset:Math.round((p.top*96/25.4+img.y)*9525)},behindDocument:Boolean(img.behind),allowOverlap:true,layoutInCell:false,wrap:{type:d.TextWrappingType.NONE}}}));
   for(const block of page.blocks){
    if(block.type==='table'){
     children.push(table(block));
     children.push(new d.Paragraph({run:{size:2},spacing:{before:0,after:0,line:1,lineRule:d.LineRuleType.EXACT},children:[]}));
    }else{
     children.push(line(block,{positioned:true}));
    }
   }
   children.unshift(new d.Paragraph({children:anchors,pageBreakBefore:pageIndex>0,spacing:{before:0,after:0,line:1,lineRule:d.LineRuleType.EXACT},widowControl:false}));
   return {properties:{type:d.SectionType.NEXT_PAGE,page:{size:{width:F.mmToTwips(p.width),height:F.mmToTwips(p.height)},margin:{top:F.mmToTwips(p.top),right:F.mmToTwips(p.right),bottom:F.mmToTwips(p.bottom),left:F.mmToTwips(p.left),header:0,footer:0}}},children};
  });
  // One physical profile: explicit page anchors avoid Word inserting blank
  // section pages after a floating amortization table.
  const sections=[{properties:pageSections[0].properties,children:pageSections.flatMap(s=>s.children)}];
  const doc=new d.Document({creator:'Centro de Financiamiento',title:model.metadata.title,description:'Documento editable generado desde la composición validada del expediente.',styles:{default:{document:{run:{font:p.fontFamily||'Myriad Pro',size:(p.font||10)*2},paragraph:{spacing:{before:0,after:0},widowControl:false}}}},sections});
  return d.Packer.toBlob(doc);
 }
 window.DocxLayout=Object.freeze({build});
})();
