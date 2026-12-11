/* Read the validated page plan into editable text runs and native table rows.
 * The HTML generators remain the single source of clauses, amounts and page splits.
 * Decorations are images; documentary content is never rasterized.
 */
(()=>{
 'use strict';
 const skip='.notarial-line-fill,.notarial-page-break-hyphen,.notarial-continued,[aria-hidden="true"]';
 const measure=document.createElement('canvas').getContext('2d'),spaceWidths=new Map();
 function spaceWidth(s){const key=[s.font,s.size,s.bold,s.italic].join('|');if(!spaceWidths.has(key)){measure.font=`${s.italic?'italic ':''}${s.bold?'bold ':''}${s.size*4/3}px "${s.font}"`;spaceWidths.set(key,measure.measureText(' ').width);}return spaceWidths.get(key);}
 function visible(el){const s=el.ownerDocument.defaultView.getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0';}
 function style(el){const view=el.ownerDocument.defaultView,s=view.getComputedStyle(el);let box=el;while(box.parentElement&&view.getComputedStyle(box).display==='inline')box=box.parentElement;const rect=box.getBoundingClientRect();return {font:s.fontFamily.split(',')[0].replace(/["']/g,''),size:parseFloat(s.fontSize)*.75,bold:Number(s.fontWeight)>=600,italic:s.fontStyle==='italic',color:color(s.color),transform:s.textTransform,spacing:parseFloat(s.letterSpacing)||0,line:parseFloat(s.lineHeight)||parseFloat(s.fontSize)*1.25,align:s.textAlign,boxLeft:rect.left,boxRight:rect.right};}
 function color(v){const n=v.match(/[\d.]+/g);return n&&n.length>=3?n.slice(0,3).map(x=>Math.round(+x).toString(16).padStart(2,'0')).join(''): '172C39';}
 function lines(element,origin,excludeTables=true){
  const doc=element.ownerDocument,walker=doc.createTreeWalker(element,4),groups=[];let node;
  while((node=walker.nextNode())){
   const parent=node.parentElement;if(parent.closest(skip)||!visible(parent)||(excludeTables&&parent.closest('table')))continue;
   const s=style(parent),text=node.textContent;
   for(const match of text.matchAll(/\S+|\s+/g)){
    const range=doc.createRange();range.setStart(node,match.index);range.setEnd(node,match.index+match[0].length);
    const rects=[...range.getClientRects()];
    // A word may be wrapped by overflow-wrap. Preserve every fragment, without duplicates.
    if(rects.length>1&&/\S/.test(match[0])){
     for(let i=match.index;i<match.index+match[0].length;i++){const r=doc.createRange();r.setStart(node,i);r.setEnd(node,i+1);add(r.getBoundingClientRect(),text[i],s);}
    }else if(rects[0])add(rects[0],match[0],s);
   }
  }
  function add(r,text,s){if(!r.width||!r.height)return;const y=r.top-origin.top,bottom=r.bottom-origin.top;let line=groups.find(l=>Math.max(l.runs[0].size,s.size)/Math.min(l.runs[0].size,s.size)<1.4&&Math.min(l.bottom,bottom)-Math.max(l.y,y)>=Math.min(l.bottom-l.y,r.height)*.6);if(!line){line={type:'line',x:r.left-origin.left,y,bottom,runs:[]};groups.push(line);}let spacing=s.spacing;if(/^\s+$/.test(text)){text=' ';spacing=Math.max(spacing,r.width-spaceWidth(s)-.04);}line.runs.push({text:s.transform==='uppercase'?text.toLocaleUpperCase('es-DO'):text,x:r.left-origin.left,width:r.width,...s,boxLeft:s.boxLeft-origin.left,boxRight:s.boxRight-origin.left,spacing});line.x=Math.min(line.x,r.left-origin.left);line.y=Math.min(line.y,y);line.bottom=Math.max(line.bottom,bottom);}
  return groups.sort((a,b)=>a.y-b.y||a.x-b.x).map(l=>{const runs=l.runs.sort((a,b)=>a.x-b.x),first=runs[0],single=runs.every(r=>r.align===first.align&&Math.abs(r.boxLeft-first.boxLeft)<1&&Math.abs(r.boxRight-first.boxRight)<1);return {...l,runs,...(single?{boxX:first.boxLeft,boxWidth:first.boxRight-first.boxLeft,alignment:first.align}:{})};});
 }
 async function image(node,origin){
  if(!visible(node)||!node.naturalWidth)return null;
  const rect=node.getBoundingClientRect(),s=node.ownerDocument.defaultView.getComputedStyle(node);
  if(rect.width<1||rect.height<1)return null;
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(rect.width*2);canvas.height=Math.ceil(rect.height*2);const ctx=canvas.getContext('2d');ctx.scale(2,2);
  let source=node;
  if(!node.src.startsWith('data:')){const name=decodeURIComponent(new URL(node.src).pathname.split('/').pop()),data=window.PrintImageBundle?.[name];if(!data)throw Error('No se encontró la imagen local incrustada: '+name);source=new Image();source.src=data;await source.decode();}
  const fit=s.objectFit,scale=fit==='cover'?Math.max(rect.width/node.naturalWidth,rect.height/node.naturalHeight):Math.min(rect.width/node.naturalWidth,rect.height/node.naturalHeight);
  const w=node.naturalWidth*scale,h=node.naturalHeight*scale,position=s.objectPosition.split(' ').map(parseFloat);
  ctx.drawImage(source,(rect.width-w)*(position[0]||50)/100,(rect.height-h)*(position[1]||50)/100,w,h);
  return {x:rect.left-origin.left,y:rect.top-origin.top,width:rect.width,height:rect.height,data:canvas.toDataURL('image/png')};
 }
 async function capture(pages,profile,metadata){
  const result=[];
  for(const page of pages){
   const rect=page.getBoundingClientRect(),s=page.ownerDocument.defaultView.getComputedStyle(page),isNotary=page.matches('.notarial-print-page');
   const origin={left:rect.left+(isNotary?0:parseFloat(s.paddingLeft)),top:rect.top+(isNotary?0:parseFloat(s.paddingTop))};
   const blocks=lines(page,origin);
   for(const table of page.querySelectorAll('table')){
    if(!visible(table)||table.parentElement.closest('table'))continue;
    const r=table.getBoundingClientRect(),rows=[];
    for(const row of table.rows){const rr=row.getBoundingClientRect();rows.push({height:rr.height,header:row.parentElement.tagName==='THEAD',cells:[...row.cells].map(cell=>{const cr=cell.getBoundingClientRect(),cs=cell.ownerDocument.defaultView.getComputedStyle(cell);return {width:cr.width,colSpan:cell.colSpan,align:cs.textAlign,lines:lines(cell,{left:cr.left+parseFloat(cs.paddingLeft),top:cr.top+parseFloat(cs.paddingTop)},false),padding:[cs.paddingTop,cs.paddingRight,cs.paddingBottom,cs.paddingLeft].map(parseFloat),background:color(cs.backgroundColor=== 'rgba(0, 0, 0, 0)'?cell.ownerDocument.defaultView.getComputedStyle(row).backgroundColor:cs.backgroundColor),border:color(cs.borderBottomColor),borderWidth:parseFloat(cs.borderBottomWidth)};})});}
    blocks.push({type:'table',x:r.left-origin.left,y:r.top-origin.top,width:r.width,height:r.height,rows});
   }
   const images=[];
   const decoration=document.createElement('canvas');decoration.width=Math.ceil(profile.width*96/25.4*2);decoration.height=Math.ceil(profile.height*96/25.4*2);const brush=decoration.getContext('2d');brush.scale(2,2);
   for(const element of page.querySelectorAll('*')){
    if(!visible(element)||element.matches('img')||element.closest('table,.vdoc-branded-heading'))continue;
    const r=element.getBoundingClientRect(),cs=element.ownerDocument.defaultView.getComputedStyle(element),x=r.left-origin.left,y=r.top-origin.top;
    if(cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!=='transparent'){brush.fillStyle=cs.backgroundColor;brush.fillRect(x,y,r.width,r.height);}
    for(const [side,x1,y1,x2,y2]of [['Top',x,y,x+r.width,y],['Bottom',x,y+r.height,x+r.width,y+r.height],['Left',x,y,x,y+r.height],['Right',x+r.width,y,x+r.width,y+r.height]]){
     const width=parseFloat(cs['border'+side+'Width']);if(!width||cs['border'+side+'Style']==='none')continue;brush.beginPath();brush.strokeStyle=cs['border'+side+'Color'];brush.lineWidth=width;brush.moveTo(x1,y1);brush.lineTo(x2,y2);brush.stroke();
    }
   }
   // Trailing-line finishers are decoration, never part of the legal text.
   for(const filler of page.querySelectorAll('.notarial-line-fill')){if(!visible(filler))continue;const r=filler.getBoundingClientRect(),cs=filler.ownerDocument.defaultView.getComputedStyle(filler);brush.strokeStyle=cs.color;brush.lineWidth=.6;brush.setLineDash([3,2]);brush.beginPath();brush.moveTo(r.left-origin.left,r.top-origin.top+r.height*.55);brush.lineTo(r.right-origin.left,r.top-origin.top+r.height*.55);brush.stroke();brush.setLineDash([]);}
   images.push({x:0,y:0,width:decoration.width/2,height:decoration.height/2,data:decoration.toDataURL('image/png'),behind:true});
   for(const img of page.querySelectorAll('img:not([aria-hidden="true"])')){const item=await image(img,origin);if(item)images.push(item);}
   const band=page.querySelector('.vdoc-branded-heading');
   if(band&&visible(band)){
    const r=band.getBoundingClientRect(),canvas=document.createElement('canvas');canvas.width=Math.ceil(r.width*2);canvas.height=Math.ceil(r.height*2);const c=canvas.getContext('2d');c.scale(2,2);const g=c.createLinearGradient(0,0,r.width,0);g.addColorStop(0,'#006ab2');g.addColorStop(1,'#0084c8');c.fillStyle=g;c.fillRect(0,0,r.width,r.height);c.fillStyle='#004b82';c.fillRect(0,r.height-4,r.width,4);
    const mark=band.querySelector('img');if(mark?.naturalWidth){c.globalAlpha=.17;c.drawImage(mark,r.width-220,-45,220,160);}
    images.unshift({x:r.left-origin.left,y:r.top-origin.top,width:r.width,height:r.height,data:canvas.toDataURL('image/png'),behind:true});
   }
   result.push({blocks:blocks.sort((a,b)=>a.y-b.y),images});
  }
  return {metadata:{...metadata},profile:{...profile},pages:result};
 }
 window.DocumentModel=Object.freeze({capture});
})();
