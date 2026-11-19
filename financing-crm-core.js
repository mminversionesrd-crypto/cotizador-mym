'use strict';
(function(root){const stages={presolicitud:'Presolicitud',evaluation:'Evaluación',decision:'Pendiente de decisión',approved:'Aprobada',formalization:'Formalización',completed:'Desembolsada / entregada',rejected:'Rechazada',cancelled:'Cancelada',archived:'Archivada'};const route=['presolicitud','evaluation','decision','approved','formalization','completed'];const clone=o=>JSON.parse(JSON.stringify(o));
 const team={
  gestor:{id:'negocios-yohendry',name:'Yohendry Abreu Hernández',job:'Gestor de Negocios'},
  oficial:{id:'negocios-jefry',name:'Jefry Miguel Subí Ynfante',job:'Oficial de Negocios'},
  gerente:{id:'negocios-jose',name:'José Aníbal Moronta Mejía',job:'Gerente de Negocios'}
 };
 stages.review='Revisión del oficial';
 stages.decision='Decisión del gerente';
 route.splice(route.indexOf('decision'),0,'review');
 const responsibility={presolicitud:team.gestor,evaluation:team.gestor,review:team.oficial,decision:team.gerente,approved:team.oficial,formalization:team.oficial};
 function advance(operation,target,data) {
   const current=info(operation).stage;
   const actor=responsibility[current];
   if(actor && data.actor!==actor.name) throw Error('Esta etapa corresponde a '+actor.name+'.');
   const updated=transition(operation,target,data);
   updated.crm.owner=responsibility[target]?.name||'';
   updated.crm.nextAction='';
   updated.crm.due='';
   return updated;
 }
 function info(o){return {stage:'presolicitud',owner:'',nextAction:'',due:'',history:[],...(o.crm||{})}}
 function add(o,data,type){const n=clone(o);n.crm=info(n);n.updatedAt=new Date().toISOString();n.crm.history=[...(n.crm.history||[]),{type,at:n.updatedAt,actor:String(data.actor||'').trim(),note:String(data.note||'').trim()}];return n}
 function transition(o,target,data={},validate){if(!stages[target])throw Error('Etapa no válida.');if(!String(data.actor||'').trim()||!String(data.note||'').trim())throw Error('Indica responsable y motivo de la gestión.');const current=info(o).stage;if(['completed','rejected','cancelled','archived'].includes(current)&&target!=='archived')throw Error('La etapa está cerrada. Duplica para iniciar otra operación.');const normal=route[route.indexOf(current)+1];const returned=target==='evaluation'&&['review','decision'].includes(current);if(!returned&&target!==normal&&!['cancelled','archived'].includes(target)&&!(target==='rejected'&&current==='decision'))throw Error('Debes seguir la siguiente etapa del proceso.');if(['review','decision','approved','formalization','completed'].includes(target)){const result=(validate||((x)=>root.ProductFlows.completion(x.productType,x)))(o);if(!result.ready)throw Error('Pendiente: '+result.blockers.join(', '))}if(['approved','rejected','completed','archived','cancelled'].includes(target)&&!data.confirmed)throw Error('Confirma la revisión antes de registrar esta decisión.');const n=add(o,data,'stage');n.crm.stage=target;n.crm.history.at(-1).from=current;n.crm.history.at(-1).to=target;if(target==='approved')n.crm.approvedAmount=Math.max(0,Number(n.proposal.principal)||Number(n.proposal.price||0)-Number(n.proposal.downPayment||0));if(target==='completed')n.crm.completedAmount=n.crm.approvedAmount||Math.max(0,Number(n.proposal.principal)||Number(n.proposal.price||0)-Number(n.proposal.downPayment||0));return n}
 function followup(o,data){if(!String(data.actor||'').trim()||!String(data.note||'').trim())throw Error('Completa responsable y nota.');if(data.due&&!/^\d{4}-\d{2}-\d{2}$/.test(data.due))throw Error('Fecha no válida.');const n=add(o,data,'followup');n.crm.owner=String(data.actor).trim();n.crm.nextAction=String(data.action||'').trim();n.crm.due=n.crm.nextAction?String(data.due||''):'';return n}
 function totals(ops){const active=ops.filter(o=>info(o).stage!=='archived');return {count:active.length,requested:active.reduce((n,o)=>n+Math.max(0,Number(o.proposal.principal)||Number(o.proposal.price||0)-Number(o.proposal.downPayment||0)),0),approved:active.reduce((n,o)=>n+(Number(o.crm?.approvedAmount)||0),0),completed:active.reduce((n,o)=>n+(Number(o.crm?.completedAmount)||0),0)}}
 const api={stages,route,team,responsibility,info,transition,advance,followup,totals};root.FinancingCRMCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
