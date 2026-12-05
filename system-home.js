'use strict';
(() => {
 const Nav=window.SystemNavigation,Client=window.CRMClient,shell=document.querySelector('.app-shell');if(!Nav||!shell)return;shell.id='systemMain';shell.tabIndex=-1;document.querySelector('.skip-link')?.setAttribute('href','#systemMain');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const sidebar=document.createElement('aside');sidebar.id='systemSidebar';sidebar.className='system-sidebar';sidebar.setAttribute('aria-label','Navegación principal');
 const home=document.createElement('section');home.id='systemHome';home.className='system-home';home.hidden=true;shell.append(home);
 const crumb=document.createElement('nav');crumb.className='system-breadcrumb';crumb.setAttribute('aria-label','Ubicación en el sistema');document.querySelector('.app-header').after(crumb);
 const toggle=document.createElement('button');toggle.id='systemMenuToggle';toggle.className='system-menu-toggle';toggle.type='button';toggle.setAttribute('aria-controls','systemSidebar');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menú del sistema');toggle.innerHTML='<i class="fa-solid fa-bars" aria-hidden="true"></i>';
 const shade=document.createElement('button');shade.className='system-shade';shade.type='button';shade.setAttribute('aria-label','Cerrar menú');shade.hidden=true;document.body.append(sidebar,toggle,shade);document.body.classList.add('system-ui');
 const expressCalculator=document.querySelector('.express-calculator');
 function quickActions(){
  return `<nav class="desk-shortcuts" aria-label="Acciones rápidas">
   <button type="button" data-system-tool="quote"><span aria-hidden="true">＋</span> Cotizar</button>
   <button type="button" data-system-tool="performance-results"><span aria-hidden="true">＋</span> Transacción</button>
   <button type="button" data-system-documents aria-haspopup="dialog"><span aria-hidden="true">＋</span> Documento</button>
  </nav>`;
 }
 function recentOperations(){
  let list;
  try{list=window.OperationRepository?.list()||[];}catch{return '<p class="system-empty">No se pudieron leer los expedientes. Revisa la Bandeja de operaciones.</p>';}
  const core=window.FinancingCRMCore;
  const recent=list.filter(item=>item.crm?.stage!=='archived').sort((a,b)=>String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt))).slice(0,5);
  const money=value=>new Intl.NumberFormat('es-DO',{style:'currency',currency:'DOP',maximumFractionDigits:2}).format(Number(value)||0);
  return `<section class="desk-recent"><header><div><h2>Operaciones recientes</h2><p>Responsables y próximas acciones</p></div>
    <button type="button" data-system-tool="financing-crm">Ver bandeja <span aria-hidden="true">→</span></button></header>
    ${recent.length?`<div class="desk-recent-head" aria-hidden="true"><span>Cliente / referencia</span><span>Producto</span><span>Monto</span><span>Etapa</span><span>Próxima acción</span></div>
      <ul>${recent.map(item=>{
        const crm=core.info(item),responsible=core.responsibility[crm.stage]?.name||crm.owner;
        return `<li><button type="button" data-system-operation="${esc(item.reference)}">
          <span><b>${esc(item.people?.customer?.fullName||'Cliente por completar')}</b><small>${esc(item.reference)}</small></span>
          <span>${esc(window.ProductRules?.get(item.productType)?.label||item.productType)}</span>
          <span class="desk-amount">${money(item.proposal.principal||Math.max(0,Number(item.proposal.price||0)-Number(item.proposal.downPayment||0)))}</span>
          <span><b class="desk-status" data-stage="${esc(crm.stage)}">${esc(core.stages[crm.stage])}</b><small>${esc(responsible||'Sin responsable')}</small></span>
          <span>${esc(crm.nextAction||'Abrir expediente')}<small>${esc(crm.due||'')}</small></span></button></li>`;
      }).join('')}</ul>`:'<div class="desk-empty"><p>Tus expedientes aparecerán aquí al crear una presolicitud.</p><button type="button" data-system-tool="financing-crm">Abrir operaciones</button></div>'}
   </section>`;
 }
 function followUps(){
  let due=null, approvals=null, reviews=null;
  try{
   const today=window.PerformanceCore?.day();
   const operations=window.OperationRepository?.list()||[];
   approvals=operations.filter(({crm})=>crm?.stage==='decision').length;
   reviews=operations.filter(({crm})=>crm?.stage==='review').length;
   if(today)due=operations.filter(({crm})=>crm?.nextAction&&crm.due&&crm.due<=today&&
    !['completed','rejected','cancelled','archived'].includes(crm.stage)).length;
  }catch{}
  const incidents=window.PerformanceWorkspace?.followUpSummary();
  const tiles=[
   ['financing-crm','fa-circle-check','Pendientes de mi aprobación',approvals==null?'Abrir lista':approvals+' para decisión de José','decision'],
   ['financing-crm','fa-user-check','Revisión de Jefry',reviews==null?'Abrir lista':reviews+' en revisión','review'],
   ['financing-crm','fa-clipboard-list','Gestiones de expedientes',due==null?'Abrir bandeja':due+' para hoy o vencidas','due'],
   ['performance-dashboard','fa-chart-line','Metas del equipo','Ventas y desembolsos por ejecutivo',''],
   ['performance-incidents','fa-flag','Incidencias',incidents?incidents.open+' pendientes · '+incidents.overdue+' vencidas':'Abrir lista de seguimiento','']
  ];
  return `<section class="system-followup" aria-labelledby="systemFollowupTitle">
   <div class="system-followup-title"><span>Jornada de trabajo</span><h2 id="systemFollowupTitle">Requiere tu atención</h2></div>
   <div class="system-followup-list">${tiles.map(([id,icon,label,detail,filter])=>`<button type="button" data-system-tool="${id}" data-system-filter="${filter}">
    <i class="fa-solid ${icon}" aria-hidden="true"></i><span><b>${label}</b><small>${detail}</small></span><span class="system-followup-arrow" aria-hidden="true">→</span></button>`).join('')}</div></section>`;
 }
 let area='',query='',subsection='process',currentTool=null;const mobile=matchMedia('(max-width:800px)');shade.tabIndex=-1;
 const role=()=>Client?.mode==='shared'?(Client.actor?.role||'none'):'admin';
 const groups=()=>Nav.groupsFor(role());
 function closeMenu(){const wasOpen=document.body.classList.contains('system-menu-open');document.body.classList.remove('system-menu-open');toggle.setAttribute('aria-expanded','false');shade.hidden=true;sidebar.inert=mobile.matches;shell.inert=false;if(wasOpen&&mobile.matches)toggle.focus();}
 const menuIcons={home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',business:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M9 5V3h6v2M8 11h8M8 15h5"/>',credit:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1m3 0h1m3 0h.1M8 15h1m3 0h1m3 0h.1M8 18h1m3 0h4"/>',evaluation:'<path d="M9 4H6a2 2 0 0 0-2 2v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a2 2 0 0 0-2-2h-3"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8 13 3 3 5-6"/>',formalization:'<path d="M13 3H5v18h14v-9M13 3v6h6M13 3l6 6m-9 6 8-8 3 3-8 8-4 1Z"/>',control:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2ZM8 7h8M8 11h8M8 15h4"/>',performance:'<path d="M4 4v16h16M7 15l4-4 3 2 5-6m-4 0h4v4"/>',settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>'};
 const menuIcon=id=>`<span class="system-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${menuIcons[id]||menuIcons.business}</svg></span>`;
 const menuHints={'document-management':'Paquetes por producto',business:'Expedientes y seguimiento',credit:'Propuestas y solicitudes',evaluation:'Verificación del crédito',formalization:'Documentos y recepción',control:'Recibos y compromisos',settings:'Equipo y reglas del cotizador',performance:'Ventas, crédito e incidencias'};
 function nav(){
  const user=Client?.actor;
  const scrollTop=sidebar.querySelector('nav')?.scrollTop||0;
  const sections=[
   ['Trabajo diario',['business','performance']],
   ['Procesos y documentos',['credit','evaluation','formalization','document-management','control']],
   ['Administración',['settings']]
  ];
  const areaButton=(id,label,detail)=>`<button type="button" data-system-area="${id}" class="${area===id?'active':''}" ${area===id?'aria-current="page"':''}>
    ${menuIcon(id||'home')}<span class="system-nav-copy"><b>${esc(label)}</b><small>${esc(detail)}</small></span><span class="system-nav-chevron" aria-hidden="true">›</span></button>`;
  const available=new Map(groups().map(group=>[group.id,group]));
  const links=(ids)=>ids.map(id=>available.get(id)).filter(Boolean).map(group=>{
   const direct={business:'financing-crm',performance:'performance-dashboard'};
   const label={business:'Operaciones',performance:'Metas y supervisión','document-management':'Documentos'};
   const button=areaButton(group.id,label[group.id]||group.label,menuHints[group.id]||group.description);
   return direct[group.id]?button.replace('data-system-area=',`data-system-direct="${direct[group.id]}" data-system-area=`):button;
  }).join('');
  sidebar.innerHTML=`<div class="system-brand"><span><img src="LOGO%20M%26M.png" alt=""></span><div><b>M&amp;M Inversiones</b><small>Centro de financiamiento</small></div></div>
   <nav aria-label="Áreas del centro"><button type="button" data-system-find aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K Control+Shift+K"><span class="system-nav-icon" aria-hidden="true"><i class="fa-solid fa-magnifying-glass"></i></span><span class="system-nav-copy"><b>Buscar herramientas</b><small>Accesos rápidos</small></span></button>${areaButton('','Inicio general','Tu jornada de trabajo')}
    ${sections.map(([label,ids])=>`<small>${label}</small>${links(ids)}${label==='Trabajo diario'?'<button type="button" data-system-tool="performance-incidents">'+menuIcon('control')+'<span class="system-nav-copy"><b>Incidencias</b><small>Bloqueos y próximas acciones</small></span></button>':''}${label==='Administración'?'<button type="button" data-system-tool="performance-team">'+menuIcon('settings')+'<span class="system-nav-copy"><b>Equipo y accesos</b><small>Colaboradores y supervisores</small></span></button>':''}`).join('')}
    ${links([...available.keys()].filter(id=>!sections.some(([,ids])=>ids.includes(id))))}</nav>
   <footer><span class="system-user-avatar">${esc((user?.name||'L').slice(0,1))}</span><div>
    <b>${esc(user?.name||(Client?.mode==='shared'?'Acceso al sistema':'Administrador local'))}</b>
    <small><span class="system-connection-dot" aria-hidden="true"></span>${Client?.mode==='shared'?(role()==='admin'?'Administrador':'Ejecutivo de negocios'):'Modo local · este navegador'}</small></div>
    ${Client?.mode==='shared'&&user?'<button type="button" data-system-logout aria-label="Cerrar sesión">Salir</button>':''}</footer>`;
  sidebar.querySelector('nav').scrollTop=scrollTop;
 }
 function toolsHTML(tools){return `<div class="system-tools">${tools.map(t=>`<button type="button" class="system-tool" data-system-tool="${t.id}" data-tool-area="${t.group}"><div class="system-tool-top">${menuIcon(t.group)}<span class="system-tool-kind">${esc(t.groupLabel||groups().find(g=>g.id===t.group)?.label||'')}</span><span class="system-tool-orbit" aria-hidden="true">↗</span></div><h3>${esc(t.label)}</h3><p>${esc(t.description)}</p><div class="system-tool-bottom"><b>Abrir herramienta</b><span aria-hidden="true">→</span></div></button>`).join('')}</div>`;}

 function metrics(){const s=Client?.state;if(!s)return '';const leadCount=s.opportunities.filter(o=>!['won','lost'].includes(o.stage)).length,pending=s.tasks.filter(t=>t.status==='pending').length;return `<div class="system-pulse"><span><b>${leadCount}</b> oportunidades en desarrollo</span><span><b>${pending}</b> seguimientos pendientes</span><span><b>${s.opportunities.filter(o=>o.operationRef).length}</b> solicitudes vinculadas</span></div>`;}
 function selectedTools(group){const sections=[...new Set(group.tools.map(t=>t.section))];if(!sections.includes(subsection))subsection=sections[0];return `${sections.length>1?`<nav class="system-subnav" aria-label="Opciones del área">${sections.map(section=>`<button type="button" data-system-section="${section}" class="${subsection===section?'active':''}">${section==='documents'?'Formularios y documentos':'Gestión y procesos'}</button>`).join('')}</nav>`:''}${toolsHTML(group.tools.filter(t=>t.section===subsection))}`;}
 function render(){
  expressCalculator?.remove();
  nav();
  const selected=groups().find(group=>group.id===area);
  home.innerHTML=`<header class="system-intro"><div><span>${selected?'Área de trabajo':'Centro de Financiamiento'}</span>
    <h1>${selected?selected.label:'Inicio'}</h1><p>${selected?selected.description:'Desempeño y pendientes de la oficina'}</p></div>
    <label class="system-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <input type="search" id="systemSearch" aria-label="Buscar opciones del sistema" placeholder="Buscar una herramienta…" value="${esc(query)}"><kbd aria-hidden="true">Ctrl K</kbd></label></header>
    ${query?`<section><h2 class="system-section-title">Resultados de búsqueda</h2>${Nav.search(query,role()).length?
      toolsHTML(Nav.search(query,role())):'<p class="system-empty">Prueba con cotizador, expedientes, metas o checklist.</p>'}</section>`:
      selected?selectedTools(selected):
      `<div class="desk-overview">${window.PerformanceWorkspace?.officeOverview()||''}${followUps()}</div>
        ${recentOperations()}
        <details class="desk-express"><summary>Calculadora rápida de cuotas</summary><div id="systemExpressSlot"></div></details>
        <details class="desk-explore"><summary>Explorar todas las áreas</summary>
          <section class="system-groups" aria-label="Áreas del sistema">${groups().map(group=>`<button type="button" class="system-group" data-system-area="${group.id}">
            <div><span class="system-group-icon"><i class="fa-solid ${group.icon}" aria-hidden="true"></i></span><small>${group.tools.length} opciones</small></div>
            <h2>${esc(group.label)}</h2><p>${esc(group.description)}</p><b>Ver opciones <span aria-hidden="true">→</span></b></button>`).join('')}</section>
        </details>`}
  `;
  const slot=home.querySelector('#systemExpressSlot');
  if(slot&&expressCalculator)slot.append(expressCalculator);
  breadcrumbs();
 }
 const shortcutBar=document.createElement('div');
 shortcutBar.className='desk-commandbar';
 shortcutBar.innerHTML=quickActions();
 crumb.after(shortcutBar);
 function breadcrumbs(){const group=groups().find(g=>g.id===area);crumb.innerHTML=`<button type="button" data-system-area="">Inicio general</button>${group?`<span>/</span><button type="button" data-system-area="${group.id}">${group.label}</button>`:''}${currentTool?`<span>/</span><strong>${esc(currentTool.label)}</strong>`:''}
  <button type="button" class="system-find" data-system-find aria-label="Buscar herramientas" aria-keyshortcuts="Control+K Meta+K"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><span>Buscar</span></button>`;}
 function showArea(id=''){const group=groups().find(g=>g.id===id);if(id&&!group)return;area=id;query='';subsection='process';currentTool=null;document.querySelectorAll('.workspace').forEach(w=>w.hidden=true);document.querySelector('#workspaceMenu').hidden=true;delete document.body.dataset.workspace;document.body.dataset.systemView='home';home.hidden=false;document.querySelector('.app-header h1').textContent='Centro de financiamiento';document.querySelectorAll('#applicationEntryBtn,#newQuoteBtn,#quoteHeaderSettingsBtn,#printBtn,#workspaceHomeBtn').forEach(el=>el.hidden=true);history.replaceState(null,'',location.pathname+location.search+'#inicio');render();closeMenu();window.scrollTo({top:0,behavior:'auto'});}
 const select=window.selectCotizadorWorkspace;
 window.selectCotizadorWorkspace=target=>{home.hidden=true;document.body.dataset.systemView='workspace';return select?.(target);};
 async function openTool(id,filter){const tool=groups().flatMap(g=>g.tools).find(t=>t.id===id);if(!tool)return;area=tool.group;currentTool=tool;closeMenu();if(tool.transferChecklist){window.TransferChecklist.open();nav();breadcrumbs();return;}if(tool.checklist){window.DossierChecklist.open();nav();breadcrumbs();return;}if(tool.performanceView){if(filter==='office')window.PerformanceWorkspace.openOffice();else window.PerformanceWorkspace.open(tool.performanceView);nav();breadcrumbs();return;}if(['due','decision','review'].includes(filter)&&tool.target==='financing-crm'){window.FinancingCRM.open(filter==='due'?{due:'attention'}:{stage:filter});nav();breadcrumbs();return;}if(tool.documentKind){window.DocumentManagement.open(tool.documentKind);nav();breadcrumbs();return;}if(tool.href){location.href=tool.href;return;}await window.selectCotizadorWorkspace(tool.target);if(tool.target==='crm'&&tool.tab)window.CRMUI.navigate(tool.tab,{stage:tool.stage});if(tool.target==='collections'&&tool.tab)window.PortfolioDesk.navigate(tool.tab);if(tool.launch==='manual')document.querySelector('[data-entry-launch]')?.click();if(tool.click)document.getElementById(tool.click)?.click();nav();breadcrumbs();}
 function error(e){(window.CRMUI?.toast||window.FinancingCRM?.toast||window.alert)(e.message||'No se pudo abrir la opción.');}
 [sidebar,home,crumb,shortcutBar].forEach(el=>el.addEventListener('click',event=>{const areaButton=event.target.closest('[data-system-area]'),tool=event.target.closest('[data-system-tool]');if(event.target.closest('[data-system-section]')){subsection=event.target.closest('[data-system-section]').dataset.systemSection;render();return;}if(event.target.closest('[data-system-documents]'))openDocuments();
 else if(event.target.closest('[data-system-operation]')){
   const reference=event.target.closest('[data-system-operation]').dataset.systemOperation;
   openTool('financing-crm').then(()=>window.FinancingCRM.details(reference)).catch(error);
 }else if(event.target.closest('[data-system-find]'))focusSearch();else if(event.target.closest('[data-system-direct]'))openTool(event.target.closest('[data-system-direct]').dataset.systemDirect).catch(error);
 else if(areaButton)showArea(areaButton.dataset.systemArea);else if(tool)openTool(tool.dataset.systemTool,tool.dataset.systemFilter).catch(error);else if(event.target.closest('[data-system-logout]')){if(Client.pending){error(new Error('Guarda los cambios de la solicitud antes de cerrar sesión.'));return;}Client.logout().catch(error);}}));
 const palette=document.createElement('dialog');
 palette.className='system-palette';
 palette.setAttribute('aria-labelledby','systemPaletteTitle');
 palette.innerHTML=`<header><h2 id="systemPaletteTitle">Ir a una herramienta</h2><button type="button" data-palette-close aria-label="Cerrar">Esc</button></header>
   <input type="search" aria-label="Buscar herramientas" placeholder="Busca cotizador, expedientes, metas…">
   <div class="system-palette-options"></div><footer>↑ ↓ para elegir · Enter para abrir</footer>`;
 document.body.append(palette);
 const paletteInput=palette.querySelector('input'), paletteOptions=palette.querySelector('.system-palette-options');
 const shortcuts=['quote','financing-crm','new-operation','performance-results','performance-dashboard','performance-incidents'];
 let paletteIndex=0, paletteOrigin, paletteCategory='';
 function paletteRender(){
  const query=paletteInput.value.trim();
  const tools=groups().flatMap(group=>group.tools.map(tool=>({...tool,groupLabel:group.label})));
  const results=paletteCategory==='documents'?tools.filter(tool=>
    ['document-management','formalization'].includes(tool.group)&&(!query||(tool.label+' '+tool.description).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(query.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()))):
    query?Nav.search(query,role()).filter(tool=>tools.some(item=>item.id===tool.id)):
    shortcuts.map(id=>tools.find(tool=>tool.id===id)).filter(Boolean);
  paletteIndex=0;
  const rows=(items)=>items.map(tool=>`<button type="button" data-palette-tool="${esc(tool.id)}"><span><b>${esc(tool.label)}</b><small>${esc(tool.groupLabel)}</small></span><span aria-hidden="true">↗</span></button>`).join('');
  paletteOptions.innerHTML=(query||paletteCategory)
   ? (results.length?`<h3>Resultados</h3>${rows(results)}`:'<p>No encontramos herramientas para esa búsqueda.</p>')
   : `<h3>Accesos frecuentes</h3>${rows(results)}<h3>Decisiones y revisiones</h3>
      <button type="button" data-palette-tool="financing-crm" data-palette-filter="decision"><span><b>Pendientes de mi aprobación</b><small>Bandeja de operaciones</small></span><span aria-hidden="true">↗</span></button>
      <button type="button" data-palette-tool="financing-crm" data-palette-filter="review"><span><b>Revisión de Jefry</b><small>Bandeja de operaciones</small></span><span aria-hidden="true">↗</span></button>`;
  paletteOptions.scrollTop=0;
  paletteHighlight();
 }
 const paletteButtons=()=>[...paletteOptions.querySelectorAll('button')];
 function paletteHighlight(){
  paletteButtons().forEach((button,index)=>button.classList.toggle('is-selected',index===paletteIndex));
 }
 function openDocuments(){
  if(document.querySelector('dialog[open]'))return;
  paletteCategory='documents';
  focusSearch();
 }
 function focusSearch(){
  if(palette.open||document.querySelector('dialog[open]')||document.body.classList.contains('plan-modal-open'))return;
  paletteOrigin=document.activeElement;
  closeMenu();
  paletteInput.value='';
  palette.querySelector('h2').textContent=paletteCategory==='documents'?'Preparar un documento':'Ir a una herramienta';
  paletteRender();
  palette.showModal();
  paletteInput.focus();
 }
 paletteInput.addEventListener('input',paletteRender);
 palette.addEventListener('close',()=>{paletteCategory='';paletteOrigin?.focus();});
 palette.addEventListener('click',event=>{
  if(event.target.closest('[data-palette-close]'))palette.close();
  const button=event.target.closest('[data-palette-tool]');
  if(button){palette.close();openTool(button.dataset.paletteTool,button.dataset.paletteFilter).catch(error);}
 });
 palette.addEventListener('keydown',event=>{
  if(event.target!==paletteInput)return;
  const items=paletteButtons();
  if(!items.length)return;
  if(event.key==='Enter'){event.preventDefault();items[paletteIndex].click();return;}
  if(event.key!=='ArrowDown'&&event.key!=='ArrowUp')return;
  event.preventDefault();
  paletteIndex=(paletteIndex+(event.key==='ArrowDown'?1:-1)+items.length)%items.length;
  paletteHighlight();
  items[paletteIndex].scrollIntoView({block:'nearest'});
 });
 document.addEventListener('keydown',event=>{
  if(!(event.ctrlKey||event.metaKey)||event.key.toLowerCase()!=='k')return;
  if(palette.open){event.preventDefault();palette.close();return;}
  if(document.querySelector('dialog[open]')||document.body.classList.contains('plan-modal-open'))return;
  event.preventDefault();
  focusSearch();
 },{capture:true});
 let searchTimer;home.addEventListener('input',event=>{if(event.target.id!=='systemSearch')return;const value=event.target.value,pos=event.target.selectionStart;clearTimeout(searchTimer);searchTimer=setTimeout(()=>{query=value;render();const input=home.querySelector('#systemSearch');input.focus();input.setSelectionRange(pos,pos);},180);});
 toggle.addEventListener('click',()=>{if(document.body.classList.contains('system-menu-open')){closeMenu();return;}document.body.classList.add('system-menu-open');sidebar.inert=false;shell.inert=mobile.matches;toggle.setAttribute('aria-expanded','true');shade.hidden=false;sidebar.querySelector('nav button')?.focus();});shade.addEventListener('click',closeMenu);document.addEventListener('keydown',event=>{if(!mobile.matches||!document.body.classList.contains('system-menu-open'))return;if(event.key==='Escape'){closeMenu();event.preventDefault();}if(event.key==='Tab'){const nodes=[...sidebar.querySelectorAll('button:not([disabled])'),toggle],first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});mobile.addEventListener('change',closeMenu);closeMenu();
 document.querySelector('#workspaceHomeBtn').addEventListener('click',()=>showArea());
 new MutationObserver(()=>{if(document.body.dataset.workspace){home.hidden=true;document.body.dataset.systemView='workspace';const target=document.body.dataset.workspace;if(currentTool?.target!==target){const match=groups().flatMap(g=>g.tools).find(t=>t.target===target)||(target==='operations'&&role()==='executive'?{target,group:'credit',label:'Solicitud vinculada'}:null);if(match){currentTool=match;area=match.group;nav();breadcrumbs();}}}else if(!document.querySelector('#crmAuth')){home.hidden=false;document.body.dataset.systemView='home';}}).observe(document.body,{attributes:true,attributeFilter:['data-workspace']});
 function startup(){if(location.hash.startsWith('#quote-')&&role()==='admin'){nav();return;}showArea();}
 window.addEventListener('crm:authenticated',startup);window.addEventListener('system:home',()=>showArea());
 window.addEventListener('document-management:product',event=>{if(document.body.dataset.workspace!=='document-management')return;const tool=groups().flatMap(g=>g.tools).find(t=>t.documentKind===event.detail.kind);if(tool){currentTool=tool;area=tool.group;nav();breadcrumbs();}});
 window.SystemHome={show:showArea,openTool};
 if(!Client||Client.mode==='local')startup();else if(Client?.actor)startup();else nav();
})();
