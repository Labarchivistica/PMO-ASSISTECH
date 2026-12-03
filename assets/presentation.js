(() => {
  'use strict';
  const {formats}=window.PMO_TOUR, {docs,groups}=window.PMO_CONTENT;
  const $=id=>document.getElementById(id);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const view={index:0,page:0,zoom:1,fit:'page'};
  const current=()=>formats[view.index];
  function setSidebar(open){
    $('formatsSidebar').hidden=!open;
    $('sidebarShade').hidden=!open;
    $('toggleFormats').setAttribute('aria-expanded',String(open));
    $('menuToggleLabel').textContent=open?'Ocultar menú':'Mostrar menú';
    $('pageWorkspace').classList.toggle('menu-open',open);
    $('presentationLayout').classList.toggle('menu-open',open);
    requestAnimationFrame(layoutImage);
  }
  function closeSidebar(focus=false){
    setSidebar(false);
    if(focus)$('toggleFormats').focus();
  }
  function layoutImage(){
    const image=$('slideThumb'),viewport=$('documentViewport');
    if(!image.naturalWidth||!image.naturalHeight||viewport.clientWidth<40)return;
    const width=viewport.clientWidth-40,height=viewport.clientHeight-40;
    const scale=(view.fit==='width'?width/image.naturalWidth:Math.min(width/image.naturalWidth,height/image.naturalHeight))*view.zoom;
    image.style.width=Math.floor(image.naturalWidth*scale)+'px';
    image.style.height=Math.floor(image.naturalHeight*scale)+'px';
    $('zoomLabel').textContent=Math.round(view.zoom*100)+'%';
  }
  function renderDocument(){
    const f=current(),isAppendix=f.id===15&&view.page===f.appendixPage;
    $('slideThumb').src=f.pages[view.page];
    $('slideThumb').alt=`${f.title}, ${isAppendix?'diagrama de red y ruta crítica':`página ${view.page+1} de ${f.pages.length}`}`;
    $('slidePageSelect').value=String(view.page);
    $('previousPage').disabled=view.page===0;$('nextPage').disabled=view.page===f.pages.length-1;
    $('slidePageCount').textContent=isAppendix?'Anexo · Diagrama de red y ruta crítica':`Página ${view.page+1} de ${f.pages.length}`;
    $('zoomOut').disabled=view.zoom<=.5;$('zoomIn').disabled=view.zoom>=4;
    $('fitDocument').setAttribute('aria-pressed',String(view.fit==='page'));
    $('fitWidth').setAttribute('aria-pressed',String(view.fit==='width'));
    $('documentViewport').scrollTop=0;$('documentViewport').scrollLeft=0;
    $('openDiagram').hidden=!isAppendix;
    layoutImage();
  }
  function renderFormat(){
    const f=current(),d=docs.find(d=>d.id===f.id),group=groups.find(g=>g.id===d.group);
    $('slideCategory').textContent=`${group.name} · Formato ${String(f.id).padStart(2,'0')} de 15`;
    $('slideTitle').textContent=f.title;$('slideCurrent').textContent=String(f.id).padStart(2,'0');
    $('slidePageSelect').innerHTML=f.pages.map((_,i)=>`<option value="${i}">${f.id===15&&i===f.appendixPage?'Anexo · Red y ruta crítica':`Página ${i+1} de ${f.pages.length}`}</option>`).join('');
    $('previousSlide').disabled=view.index===0;$('nextSlide').disabled=view.index===formats.length-1;
    $('jumpDiagram').hidden=f.id!==15;
    $('quickPdf').href=d.pdf;$('quickWord').href=d.docx;
    $('formatBrand').src='assets/09-image2.jpeg';
    $('formatBrand').alt='Logo de referencia del formato: Project Management Institute';
    document.querySelectorAll('[data-tour-format]').forEach(button=>{
      const active=Number(button.dataset.tourFormat)===view.index;
      button.classList.toggle('active',active);button.setAttribute('aria-current',active?'page':'false');
      if(active)button.closest('details').open=true;
    });
    renderDocument();
  }
  function goTo(index){
    if(!Number.isInteger(index)||index<0||index>=formats.length)return;
    view.index=index;view.page=0;view.zoom=1;view.fit='page';renderFormat();closeSidebar();
  }
  function goToPage(page){
    if(!Number.isInteger(page)||page<0||page>=current().pages.length)return;
    view.page=page;view.zoom=1;view.fit='page';renderDocument();
  }
  function open(){
    closeSidebar();
    if(!$('presentationDialog').open){
      $('presentationDialog').appendChild($('presentationLayout'));
      $('presentationDialog').showModal();document.body.style.overflow='hidden';
      requestAnimationFrame(layoutImage);
    }
  }
  function returnHome(){
    closeSidebar();$('presentationHome').appendChild($('presentationLayout'));
    document.body.style.overflow=$('documentDialog').open?'hidden':'';
    requestAnimationFrame(layoutImage);
  }
  $('sidebarFormats').innerHTML=groups.map((group,i)=>{
    const members=formats.filter(f=>docs.find(d=>d.id===f.id).group===group.id);
    return `<details class="format-category" ${i===0?'open':''}><summary>${escape(group.name)} <span>${members.length} ${members.length===1?'formato':'formatos'}</span></summary><ul>${members.map(f=>`<li><button data-tour-format="${formats.indexOf(f)}" aria-current="false"><span class="sidebar-format-number">${String(f.id).padStart(2,'0')}</span><span>${escape(f.title)}</span></button></li>`).join('')}</ul></details>`;
  }).join('');
  $('slideThumb').onload=layoutImage;
  $('previousSlide').onclick=()=>goTo(view.index-1);$('nextSlide').onclick=()=>goTo(view.index+1);
  $('previousPage').onclick=()=>goToPage(view.page-1);$('nextPage').onclick=()=>goToPage(view.page+1);
  $('slidePageSelect').onchange=e=>goToPage(Number(e.target.value));
  $('zoomIn').onclick=()=>{view.zoom=Math.min(4,view.zoom+.25);renderDocument();};
  $('zoomOut').onclick=()=>{view.zoom=Math.max(.5,view.zoom-.25);renderDocument();};
  $('fitDocument').onclick=()=>{view.fit='page';view.zoom=1;renderDocument();};
  $('fitWidth').onclick=()=>{view.fit='width';view.zoom=1;renderDocument();};
  $('jumpDiagram').onclick=()=>goToPage(current().appendixPage);
  $('expandPresentation').onclick=open;$('closePresentation').onclick=()=>$('presentationDialog').close();
  $('presentationDialog').addEventListener('close',returnHome);
  $('toggleFormats').onclick=()=>{
    const opening=$('formatsSidebar').hidden;
    setSidebar(opening);
    if(opening)$('formatsSidebar').querySelector('[aria-current="page"]').focus();
  };
  $('closeFormats').onclick=()=>closeSidebar(true);$('sidebarShade').onclick=()=>closeSidebar(true);
  document.addEventListener('click',e=>{const button=e.target.closest('[data-tour-format]');if(button){goTo(Number(button.dataset.tourFormat));$('toggleFormats').focus();}});
  $('presentationDialog').addEventListener('cancel',e=>{if(!$('formatsSidebar').hidden){e.preventDefault();closeSidebar(true);}});
  document.addEventListener('keydown',e=>{
    if($('documentDialog').open||e.target.closest('input,select,textarea'))return;
    if(e.key==='Escape'){closeSidebar(true);return;}
    if(!$('presentationDialog').open&&!e.target.closest('#presentationLayout'))return;
    const actions={ArrowRight:()=>goTo(view.index+1),ArrowLeft:()=>goTo(view.index-1),PageDown:()=>goToPage(view.page+1),PageUp:()=>goToPage(view.page-1)};
    if(actions[e.key]){e.preventDefault();actions[e.key]();}
  });
  let dragging=false,origin;
  $('documentViewport').addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0)return;
    const vp=$('documentViewport');
    if(e.offsetX>=vp.clientWidth||e.offsetY>=vp.clientHeight)return;
    dragging=true;origin={x:e.clientX,y:e.clientY,left:vp.scrollLeft,top:vp.scrollTop};vp.setPointerCapture(e.pointerId);vp.classList.add('dragging');
  });
  $('documentViewport').addEventListener('pointermove',e=>{if(dragging){$('documentViewport').scrollLeft=origin.left-e.clientX+origin.x;$('documentViewport').scrollTop=origin.top-e.clientY+origin.y;}});
  const stopDrag=()=>{dragging=false;$('documentViewport').classList.remove('dragging');};
  $('documentViewport').addEventListener('pointerup',stopDrag);$('documentViewport').addEventListener('pointercancel',stopDrag);
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(layoutImage).observe($('documentViewport'));
  window.addEventListener('resize',layoutImage);
  window.PMO_PRESENTATION={open,reset:()=>goTo(0),currentId:()=>current().id};
  closeSidebar();
  renderFormat();
})();
