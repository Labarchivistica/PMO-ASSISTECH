(() => {
  'use strict';
  const {docs,groups}=window.PMO_CONTENT;
  const $=id=>document.getElementById(id);
  const icons={
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>',
    bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
    flag:'<path d="M5 22V3m0 1c4-3 7 3 14 0v10c-7 3-10-3-14 0"/>',
    people:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m2-16a3 3 0 0 1 0 6m2 10v-3a5 5 0 0 0-3-5"/>',
    checklist:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 3h6v3H9zm-2 8 1 1 2-2m3 1h4M7 16l1 1 2-2m3 1h4"/>',
    layers:'<path d="m12 3 10 5-10 5L2 8zm-9 10 9 5 9-5M3 18l9 5 9-5"/>',
    route:'<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h8a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h8"/>',
    present:'<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M12 17v5m-4 0h8M8 9h8m-8 3h5"/>',
    archive:'<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M3 3h18v4H3zm7 8h4m-4 4h4m-2-4v4"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1"/>',
    file:'<path d="M14 3H6a2 2 0 0 0-2 2v15a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9zm0 0v6h6M8 13h8m-8 4h6"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    chevron:'<path d="m8 10 4 4 4-4"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  const svg=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.file}</svg>`;
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const groupFor=d=>groups.find(g=>g.id===d.group);
  let currentDoc=1,currentTab='ficha';
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
  function updateBodyLock(){document.body.style.overflow=$('documentDialog').open||$('presentationDialog').open?'hidden':'';}
  function setTab(tab){
    currentTab=tab;
    document.querySelectorAll('[data-tab]').forEach(el=>{const active=el.dataset.tab===tab;el.setAttribute('aria-selected',String(active));el.tabIndex=active?0:-1;});
    ['ficha','documento','lectura'].forEach(t=>$('panel-'+t).hidden=t!==tab);
    const d=docs.find(d=>d.id===currentDoc);
    if(tab==='documento'&&$('pdfFrame').getAttribute('data-doc')!==String(d.id)){$('pdfFrame').src=d.pdf+'#view=FitH';$('pdfFrame').setAttribute('data-doc',String(d.id));}
    if(tab==='lectura'&&$('readerFrame').getAttribute('data-doc')!==String(d.id)){$('readerFrame').src=d.reader;$('readerFrame').setAttribute('data-doc',String(d.id));}
  }
  function openDoc(id,tab='ficha',updateHash=true){
    const d=docs.find(d=>d.id===id);if(!d)return;
    currentDoc=id;const g=groupFor(d);
    $('docCategory').textContent=`FORMATO ${String(id).padStart(2,'0')} · ${g.name.toUpperCase()}`;
    $('docTitle').textContent=d.title;
    $('panel-ficha').innerHTML=`<div class="detail-cover"><img src="${d.thumb}" alt="Primera página de ${escape(d.title)}"><small>${d.pages} ${d.pages===1?'página':'páginas'} · Vista del archivo</small></div><div class="detail-content"><p class="detail-description">${escape(d.description)}</p><h3>¿Qué encontrarás?</h3><ul class="detail-points">${d.points.map(p=>`<li>${escape(p)}</li>`).join('')}</ul><dl class="detail-metadata"><div><dt>Formato editable</dt><dd>Word · ${d.size}</dd></div><div><dt>Versión registrada</dt><dd>${d.version?escape(d.version):'Ver documento'}</dd></div><div><dt>Fecha de versión</dt><dd>${d.date?escape(d.date):'Ver documento'}</dd></div></dl><h3>Documentos relacionados</h3><div class="related-docs">${d.related.map(id=>{const r=docs.find(d=>d.id===id);return `<button data-open="${id}">${String(id).padStart(2,'0')} · ${escape(r.title)}</button>`;}).join('')}</div><p class="source-name">Archivo de origen: ${escape(d.original)}</p></div>`;
    $('downloadDocx').href=d.docx;$('downloadDocx').download=d.original;
    $('downloadPdf').href=d.pdf;$('downloadPdf').download=`${String(d.id).padStart(2,'0')}. ${d.title}.pdf`;
    $('openPdf').href=d.pdf;
    $('docPosition').textContent=`${String(id).padStart(2,'0')} / 15`;
    $('previousDoc').disabled=id===1;$('nextDoc').disabled=id===15;
    setTab(tab);
    if(!$('documentDialog').open)$('documentDialog').showModal();
    document.querySelector('.dialog-body').scrollTop=0;
    updateBodyLock();if(updateHash)history.replaceState(null,'',`#formato-${String(id).padStart(2,'0')}`);
  }
  function closeDoc(){
    $('documentDialog').close();history.replaceState(null,'','#inicio');updateBodyLock();
  }
  document.addEventListener('click',e=>{
    const open=e.target.closest('[data-open]');if(open){openDoc(Number(open.dataset.open));return;}
    const tab=e.target.closest('[data-tab]');if(tab)setTab(tab.dataset.tab);
  });
  $('closeDoc').onclick=closeDoc;
  $('previousDoc').onclick=()=>openDoc(currentDoc-1,currentTab);
  $('nextDoc').onclick=()=>openDoc(currentDoc+1,currentTab);
  $('slideOpen').onclick=()=>openDoc(window.PMO_PRESENTATION.currentId(),'ficha');
  $('documentDialog').addEventListener('click',e=>{
    if(e.target!==$('documentDialog'))return;
    const r=e.target.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDoc();
  });
  ['documentDialog','presentationDialog'].forEach(id=>$(id).addEventListener('close',()=>{
    if(id==='documentDialog')history.replaceState(null,'','#inicio');
    updateBodyLock();
  }));
  document.addEventListener('keydown',e=>{
    if(!$('documentDialog').open)return;
    if(e.target.closest('[role="tablist"]')&&['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();const tabs=['ficha','documento','lectura'];
      const index=(tabs.indexOf(currentTab)+(e.key==='ArrowRight'?1:2))%3;
      setTab(tabs[index]);$('tab-'+tabs[index]).focus();
    }
  });
  const match=location.hash.match(/^#formato-(\d+)$/);if(match)openDoc(Number(match[1]),'ficha',false);
})();
