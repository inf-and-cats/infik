/* «Шаблоны»: готовые каркасы и прототипы по заданиям ЕГЭ.
   Данные — content/templates.json, грузится при первом открытии вкладки.
   Подключать после core.js, editor.js и app.js, до main.js. */
let TPL=null, TPL_P=null;
function templatesData(){
  if(TPL) return Promise.resolve(TPL);
  if(!TPL_P) TPL_P=fetch("content/templates.json",{cache:"no-cache"}).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); })
    .then(d=>{ TPL=d; return d; }).catch(e=>{ TPL_P=null; throw e; });
  return TPL_P;
}
const TPL_GO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const TPL_COPY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>';

async function renderTemplates(app){
  app.appendChild(h("h1",{class:"page"},"Шаблоны"));
  app.appendChild(h("p",{class:"sub"},"Каркасы и прототипы по заданиям. Открой задание и скопируй нужный код."));
  const box=h("div",{class:"tp"}); app.appendChild(box);
  if(!TPL) box.appendChild(h("div",{class:"sr-loading"},"<i></i>Загружаем шаблоны"));
  let d; try{ d=await templatesData(); }catch(e){
    if(S.tab!=="templates"||!box.isConnected) return;
    box.innerHTML=""; box.appendChild(h("div",{class:"sr-note"},"<b>Не получилось загрузить шаблоны.</b> Проверь интернет."));
    const r=h("button",{class:"reset",type:"button"},"Обновить"); r.onclick=render; box.appendChild(r); return;
  }
  if(S.tab!=="templates"||!box.isConnected) return;
  box.innerHTML="";
  d.tasks.forEach(t=>{
    let n=0;
    t.groups.forEach(g=>g.blocks.forEach(b=>{ if(b.type==="code") n++; }));
    const card=h("button",{class:"tp-card",type:"button","aria-label":"Задание "+t.task+": "+t.title},
      '<span class="tp-badge">'+t.task+'</span><span class="tp-tx"><b>'+esc(t.title)+'</b><small>'+n+' '+plural(n,"шаблон","шаблона","шаблонов")+'</small></span><span class="tp-go">'+TPL_GO+'</span>');
    card.onclick=()=>openTemplatesTask(t);
    box.appendChild(card);
  });
}

/* шторка задания: описание и все шаблоны, у каждого кнопка в шапке IDE */
function openTemplatesTask(t){
  const body=h("div",{class:"tp-sheet"});
  (t.about||[]).forEach(x=>body.appendChild(h("p",{class:"tp-intro"},x)));
  t.groups.forEach(g=>{
    const card=h("section",{class:"tp-group"});
    card.appendChild(h("h3",null,esc(g.title)));
    g.blocks.forEach(b=>card.appendChild(tplBlock(b)));
    body.appendChild(card);
  });
  openSheet("Задание "+t.task+". "+t.title,body);
}

function tplBlock(b){
  if(b.type==="p") return h("p",{class:"tp-p"},b.html);
  if(b.type==="code"){
    const view=ideView(b.code);
    const btn=h("button",{class:"run tp-copy",type:"button","aria-label":"Скопировать шаблон"},TPL_COPY+"<span>Скопировать</span>");
    btn.onclick=()=>tplCopy(b.code,btn);
    view.querySelector(".ide-bar").appendChild(btn);
    return view;
  }
  if(b.type==="num"){
    const ol=h("ol",{class:"tp-list"});
    b.items.forEach(x=>ol.appendChild(h("li",null,x)));
    return ol;
  }
  if(b.type==="table"){
    const wrap=h("div",{class:"tp-tblwrap"}), tbl=h("table",{class:"tp-tbl"});
    const head=h("thead"), hr=h("tr");
    b.head.forEach(x=>hr.appendChild(h("th",null,x)));
    head.appendChild(hr); tbl.appendChild(head);
    const tb=h("tbody");
    b.rows.forEach(row=>{ const tr=h("tr"); row.forEach(x=>tr.appendChild(h("td",null,x))); tb.appendChild(tr); });
    tbl.appendChild(tb); wrap.appendChild(tbl);
    return wrap;
  }
  if(b.type==="note"){
    const box=h("div",{class:"tp-note"});
    box.appendChild(h("b",{class:"tp-noteh"},b.title));
    if(b.list){
      const ul=h("ul",{class:"tp-list"});
      b.items.forEach(x=>ul.appendChild(h("li",null,x)));
      box.appendChild(ul);
    } else b.items.forEach(x=>box.appendChild(h("p",null,x)));
    return box;
  }
  return h("div");
}

/* копирование: Clipboard API, а если недоступен — скрытая textarea и execCommand */
function tplCopy(text,btn){
  const done=()=>{
    haptic("success"); toast("Шаблон скопирован");
    const span=btn&&btn.querySelector("span"); if(!span) return;
    const was=span.textContent;
    span.textContent="Скопировано"; btn.classList.add("ok");
    clearTimeout(btn._t); btn._t=setTimeout(()=>{ span.textContent=was; btn.classList.remove("ok"); },1800);
  };
  const fallback=()=>{
    const ta=h("textarea",{"aria-hidden":"true","tabindex":"-1"});
    ta.value=text; ta.style.cssText="position:fixed;left:-9999px;top:0;opacity:0";
    document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0,text.length);
    let ok=false; try{ ok=document.execCommand("copy"); }catch(e){}
    ta.remove();
    if(ok) done(); else toast("Не получилось скопировать. Попробуй ещё раз");
  };
  if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(text).then(done,fallback);
  else fallback();
}
