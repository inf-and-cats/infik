/* ИНФиК: комбинаторика (задание 8) — алфавит, список слов/чисел по порядку, сборка программы из фишек
   и поле числового ответа.
   Шаг урока "type":"combo", режимы mode: answer (код + ответ числом) и code (собери программу из фишек).
   Блок combo у теории и вопроса: comboBlock(st.combo).
   Префиксы combo*. Подключать после editor.js и до lesson.js. */

const COMBO_STEPS=3000000; // product/permutations могут дать сотни тысяч наборов — обычного лимита мини-Python мало

/* склейка фишек строки кода: без пробела после ( [ и перед ) ] , : */
function comboJoin(ts){ let s=""; ts.forEach((t,i)=>{ if(i){ const p=ts[i-1]; if(!(/[(\[]$/.test(p)||/^[)\],:]/.test(t))) s+=" "; } s+=t; }); return s; }

/* ---------- блок теории и вопроса ---------- */
/* условие задачи «как в ЕГЭ» */
function comboTask(src,html){ return h("div",{class:"combo-task"},(src?'<span class="src">'+src+'</span>':"")+html); }
/* алфавит буквами в клетках */
function comboAlphabet(letters){
  const box=h("div",{class:"combo-alpha"});
  box.appendChild(h("span",{class:"combo-lab"},"алфавит"));
  const row=h("div",{class:"combo-letters"});
  [...letters].forEach(c=>row.appendChild(h("b",null,esc(c))));
  box.appendChild(row);
  return box;
}
/* нумерованный список слов/чисел: o.start — номер первого, o.hl — индекс подсветки, o.cols — столбцов */
function comboWords(words,o){
  o=o||{}; const start=o.start||1; const w=h("div",{class:"combo-words"}); if(o.cols) w.style.setProperty("--cols",o.cols);
  words.forEach((s,i)=>{ const c=h("div",{class:"combo-w"+(o.hl===i?" hl":""),"aria-label":"№ "+(start+i)});
    c.appendChild(h("small",null,String(start+i)));
    c.appendChild(h("b",null,esc(s)));
    w.appendChild(c); });
  return w;
}
/* блок: {alphabet, words, start, hl, cols, cap, task:{src,html}} */
function comboBlock(sp){
  const f=h("div",{class:"combo-block"});
  if(sp.task) f.appendChild(comboTask(sp.task.src,sp.task.html));
  if(sp.alphabet) f.appendChild(comboAlphabet(sp.alphabet));
  if(sp.words) f.appendChild(comboWords(sp.words,sp));
  if(sp.cap) f.appendChild(h("p",{class:"combo-cap"},sp.cap));
  return f;
}

/* ---------- шаг combo ---------- */
function comboStep(st,b){
  if(st.text) [].concat(st.text).forEach(t=>b.appendChild(h("p",{class:"txt"},t)));
  if(st.combo) b.appendChild(comboBlock(st.combo));
  ({answer:comboAnswer,code:comboCode})[st.mode||"answer"](st,b);
}

/* поле ответа числом; check(v) → true или текст ошибки */
function comboAnsInput(b,ph,chkRef){
  const inp=h("input",{class:"combo-ans",inputmode:"numeric",autocomplete:"off",autocapitalize:"off",spellcheck:"false","aria-label":"Ответ",placeholder:ph||"Ответ"});
  b.appendChild(inp);
  inp.addEventListener("input",()=>{ chkRef().disabled=!inp.value.trim(); });
  inp.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!chkRef().disabled) chkRef().click(); });
  return inp;
}

/* --- ответ: программа (можно запустить) и ответ числом --- */
function comboAnswer(st,b){
  if(st.code){ const v=ideView(st.code,{run:st.run!==false,steps:st.steps||COMBO_STEPS}); b.appendChild(v); if(st.showRun) v.showRun(); }
  let chk; const inp=comboAnsInput(b,st.ph||"Ответ",()=>chk);
  chk=footer(null,{btn:"Проверить",disabled:true,on:()=>{ const v=inp.value.trim().replace(/\s/g,"");
    if(!/^-?\d+$/.test(v)){ toast("Ответ — целое число"); return; }
    inp.disabled=true; const ok=v===String(st.answer); inp.classList.add(ok?"ok":"no");
    resolve(ok,st,ok?"":((st.wrong||{})[v]||"Твой ответ "+esc(v)+".")); }});
}

/* --- собери программу из фишек: строки head и tail готовы, в слотах — фишки. Проверка по выводу (expect) --- */
function comboCode(st,b){
  const head=st.head||[], tail=st.tail||[], slots=st.slots.map(s=>({label:s.label,t:(s.pre||[]).slice(),fixed:!!s.fixed,ind:s.ind||0}));
  let cur=slots.findIndex(s=>!s.fixed); if(cur<0) cur=0; let done=false;
  const ide=h("div",{class:"ide combo-ide"}); ide.appendChild(h("div",{class:"ide-bar"},'<span class="dots"><i></i><i></i><i></i></span><span class="file">main.py</span>'));
  const runB=h("button",{class:"run",type:"button"},I.play+"Запустить"); ide.firstChild.appendChild(runB);
  const body=h("div",{class:"code"}); ide.appendChild(body);
  const term=h("div",{class:"term"}); term.hidden=true; ide.appendChild(term);
  b.appendChild(ide);
  const tools=h("div",{class:"btools"}); const del=h("button",{class:"tool",type:"button"},"<code>⌫</code> Стереть"); tools.appendChild(del); b.appendChild(tools);
  const palette=h("div",{class:"bank combo-bank"}); b.appendChild(palette);
  const lineOf=s=>" ".repeat(4*s.ind)+comboJoin(s.t);
  const code=()=>head.concat(slots.map(lineOf),tail).join("\n");
  function draw(){
    body.innerHTML=""; const gut=h("div",{class:"gut"}), ls=h("div",{class:"lines"}); let n=0;
    const fixed=l=>{ gut.appendChild(h("div",null,String(++n))); ls.appendChild(h("div",{class:"ln"},hl(l)||" ")); };
    head.forEach(fixed);
    slots.forEach((s,si)=>{ gut.appendChild(h("div",null,String(++n)));
      if(s.fixed){ ls.appendChild(h("div",{class:"ln"},hl(lineOf(s))||" ")); return; }
      const ln=h("div",{class:"ln tap combo-slot"+(si===cur&&!done?" cur":"")}); ln.onclick=()=>{ if(done) return; cur=si; draw(); };
      for(let i=0;i<s.ind;i++) ln.appendChild(h("span",{class:"ind"},"    "));
      s.t.forEach((c,ci)=>{ const x=h("button",{class:"chip ide-chip",type:"button"},hl(c)); x.onclick=e=>{ e.stopPropagation(); if(done) return; s.t.splice(ci,1); cur=si; draw(); }; ln.appendChild(x); });
      if(!s.t.length) ln.appendChild(h("span",{class:"combo-ph"},si===cur?"▌ "+esc(s.label||""):esc(s.label||"")));
      ls.appendChild(ln); });
    tail.forEach(fixed);
    body.append(gut,ls);
    requestAnimationFrame(()=>[...ls.children].forEach((l,i)=>{ if(gut.children[i]) gut.children[i].style.height=l.offsetHeight+"px"; }));
    chk.disabled=slots.some(s=>!s.fixed&&!s.t.length);
  }
  (st.chips||[]).forEach(c=>{ const x=h("button",{class:"chip",type:"button"},esc(c)); x.onclick=()=>{ if(done||slots[cur].fixed) return; slots[cur].t.push(c); haptic("tap");
    if(st.auto!==false&&st.slots[cur].ans&&slots[cur].t.length>=st.slots[cur].ans.length){ const nx=slots.findIndex((s,i)=>i>cur&&!s.fixed&&!s.t.length); if(nx>=0) cur=nx; } draw(); }; palette.appendChild(x); });
  del.onclick=()=>{ if(done) return; slots[cur].t.pop(); draw(); };
  const run=()=>runPy(code(),[],{steps:st.steps||COMBO_STEPS});
  runB.onclick=()=>{ showTerm(term,run()); };
  const chk=footer(null,{btn:"Проверить",disabled:true,on:()=>{ const c=code(), r=run(); done=true; draw(); showTerm(term,r);
    resolve(!comboCodeMsg(st,c,r),st,comboCodeMsg(st,c,r)||""); }});
  draw();
}
/* что не так с собранной программой: null — всё верно */
function comboCodeMsg(st,c,r){
  const trap=(st.traps||[]).find(t=>new RegExp(t.re).test(c));
  if(r.err){ if(r.err.type==="TimeoutError") return "Программа не закончилась: проверь условие и что перебор не зациклился."+(trap?" "+trap.msg:"");
    return "Python выдал ошибку "+r.err.type+": "+esc(r.err.msg)+" (строка "+r.err.line+")."+(trap?" "+trap.msg:""); }
  if(r.out.trim()===String(st.expect).trim()) return null;
  if(trap) return trap.msg;
  return "Программа вывела «"+esc(r.out.trim()||"пусто")+"», а должна "+esc(String(st.expect))+". Сравни строки со своим планом.";
}
