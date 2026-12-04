/* ИНФиК: системы счисления (задание 14) — разряды и развёрнутая запись, лесенка деления (% и //), группы двоичных цифр,
   запись числа клетками, длинная запись «лентой», сборка программы из фишек и ответ по выводу программы.
   Шаг урока "type":"ns", режимы mode: value, ladder, groups, cells, code, answer. Блок ns у теории и вопроса: nsBlock(st.ns).
   Префикс функций ns*, классов ns-. Подключать после editor.js и до lesson.js. */

const NS_SYM="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NS_STEPS=3000000; // перебор x до 3000 по числам из сотен цифр: обычных 300 000 шагов мини-Python не хватает
/* цифры числа в системе base, старшая первой; n — BigInt, число или строка из десятичных цифр */
function nsDigits(n,base){ let x=BigInt(n); const b=BigInt(base); if(x===0n) return [0]; const d=[]; while(x>0n){ d.push(Number(x%b)); x/=b; } return d.reverse(); }
/* запись символами: цифры больше 9 — латинские буквы */
const nsSym=d=>NS_SYM[d];
function nsParse(s,base){ return [...String(s).toUpperCase()].map(c=>{ const v=NS_SYM.indexOf(c); if(v<0||v>=base) throw new Error("цифра "+c+" не из алфавита "+base); return v; }); }
function nsValue(digs,base){ return digs.reduce((a,d)=>a*BigInt(base)+BigInt(d),0n); }
/* подходит ли цифра под вопрос задания: "0", "ne0", "gt9", "le9", "even", "odd", "even_gt9", "eq:6" */
function nsWant(d,w){ if(w==="0") return d===0; if(w==="ne0") return d!==0; if(w==="gt9") return d>9; if(w==="le9") return d<=9; if(w==="even") return d%2===0; if(w==="odd") return d%2===1;
  if(w==="even_gt9") return d%2===0&&d>9; if(w==="odd_gt9") return d%2===1&&d>9; if(/^eq:/.test(w)) return d===+w.slice(3); if(/^gt:/.test(w)) return d>+w.slice(3); if(/^lt:/.test(w)) return d<+w.slice(3); return false; }
/* склейка фишек строки кода: без пробела после ( [ и перед ) ] , : */
function nsJoin(ts){ let s=""; ts.forEach((t,i)=>{ if(i){ const p=ts[i-1]; if(!(/[(\[]$/.test(p)||/^[)\],:]/.test(t))) s+=" "; } s+=t; }); return s; }
if(typeof module!=="undefined") module.exports={nsDigits,nsParse,nsValue,nsWant,nsJoin,nsSym,NS_STEPS};

if(typeof document!=="undefined"){

const nsPow=(b,k)=>b+"<sup>"+k+"</sup>";
const nsShow=(d,o)=>o&&o.num?String(d):nsSym(d); // num: цифры больше 9 числами (15, 21), как в списке Python
/* строка клеток-цифр. o: {base, pos, w, terms, hl:[i], cls(i), tap(i,el), num, sub} */
function nsCells(digs,o){
  o=o||{}; const n=digs.length, box=h("div",{class:"ns-num"+(o.num?" wide":"")});
  digs.forEach((d,i)=>{ const k=n-1-i;
    const c=h(o.tap?"button":"div",{class:"ns-c"+((o.hl||[]).includes(i)?" hl":"")+(o.cls?" "+o.cls(i,d):""),type:o.tap?"button":null},
      '<b>'+nsShow(d,o)+'</b>'+(o.pos?'<small class="ns-k">'+k+'</small>':"")+(o.w?'<small class="ns-w">'+nsPow(o.base,k)+'</small>':"")+(o.terms?'<small class="ns-t">'+d+'·'+o.base+'<sup>'+k+'</sup></small>':""));
    if(o.tap) c.onclick=()=>o.tap(i,c);
    box.appendChild(c); });
  if(o.sub) box.appendChild(h("span",{class:"ns-base"},String(o.base)));
  return box;
}
/* лесенка деления: таблица «число — % N — // N», только для чтения */
function nsLadderView(n,base,o){
  o=o||{}; let x=BigInt(n); const b=BigInt(base), rows=[];
  do{ rows.push([x,x%b,x/b]); x/=b; }while(x>0n);
  const t=h("table",{class:"ns-lad"});
  t.innerHTML='<tr><th>Число</th><th>% '+base+'<br><small>цифра</small></th><th>// '+base+'<br><small>что осталось</small></th></tr>'+
    rows.map((r,i)=>'<tr><td>'+r[0]+'</td><td class="d">'+(o.sym?nsSym(Number(r[1])):r[1])+'</td><td>'+r[2]+'</td></tr>').join("");
  const w=h("div",{class:"ns-ladw"}); w.appendChild(t);
  if(o.arrow!==false) w.appendChild(h("div",{class:"ns-up"},'<span>↑</span><small>цифры<br>снизу вверх</small>'));
  return w;
}
/* длинная запись лентой: segs [{d, n, lab}] — n одинаковых цифр подряд, больше трёх сворачиваются в «d … d» со скобкой; {cells:[…], lab} — несколько разных цифр под одной скобкой */
function nsStrip(segs,o){
  o=o||{}; const s=h("div",{class:"ns-strip"});
  segs.forEach(g=>{ const n=g.n||1, z=o.zero&&g.d===0?" z":"", grp=h("div",{class:"ns-sg"+(g.hl?" hl":"")});
    const row=h("div",{class:"ns-sgr"});
    const cell=(d)=>h("div",{class:"ns-c sm"+(o.zero&&(d==null?g.d:d)===0?" z":"")},'<b>'+nsShow(d==null?g.d:d,o)+'</b>');
    if(g.cells) g.cells.forEach(d=>row.appendChild(cell(d))); else if(n<=3) for(let i=0;i<n;i++) row.appendChild(cell()); else { row.appendChild(cell()); row.appendChild(h("div",{class:"ns-dots"},"…")); row.appendChild(cell()); }
    grp.appendChild(row); if(g.lab||(!g.cells&&n>3)) grp.appendChild(h("div",{class:"ns-br"},g.lab||(n+" шт.")));
    s.appendChild(grp); });
  return s;
}
/* двоичная запись группами по k справа налево и цифра под каждой группой */
function nsGroupsView(bits,k){
  const w=h("div",{class:"ns-grp"}); const gs=[]; for(let e=bits.length;e>0;e-=k) gs.unshift(bits.slice(Math.max(0,e-k),e));
  gs.forEach(g=>w.appendChild(h("div",{class:"ns-g"},'<span class="bits">'+g+'</span><b>'+nsSym(parseInt(g,2))+'</b>')));
  return w;
}
/* условие задачи «как в ЕГЭ» */
function nsTask(src,html){ return h("div",{class:"ns-task"},(src?'<span class="src">'+src+'</span>':"")+html); }

/* блок у теории и вопроса: {num|digits, base, pos, w, terms, sum, hl, num:true, ladder:{n,base}, strip:[…], groups:{bits,k}, task:{src,html}, cap} */
function nsBlock(sp){
  const f=h("div",{class:"ns-block"});
  if(sp.task) f.appendChild(nsTask(sp.task.src,sp.task.html));
  if(sp.digits||sp.n!=null||sp.str){ const digs=sp.digits||(sp.str!=null?nsParse(sp.str,sp.base):nsDigits(sp.n,sp.base));
    const row=h("div",{class:"ns-row"}); row.appendChild(nsCells(digs,{base:sp.base,pos:sp.pos,w:sp.w,terms:sp.terms,hl:sp.hl,num:sp.asNum,sub:sp.sub!==false}));
    if(sp.sum) row.appendChild(h("div",{class:"ns-sum"},"= "+nsValue(digs,sp.base)+"<sub>10</sub>"));
    f.appendChild(row); }
  if(sp.ladder) f.appendChild(nsLadderView(sp.ladder.n,sp.ladder.base,sp.ladder));
  if(sp.strip) f.appendChild(nsStrip(sp.strip,{zero:sp.zero,base:sp.base,num:sp.asNum}));
  if(sp.groups) f.appendChild(nsGroupsView(sp.groups.bits,sp.groups.k));
  if(sp.cap) f.appendChild(h("p",{class:"ns-cap"},sp.cap));
  return f;
}

function nsStep(st,b){
  if(st.text) [].concat(st.text).forEach(t=>b.appendChild(h("p",{class:"txt"},t)));
  if(st.ns) b.appendChild(nsBlock(st.ns));
  ({value:nsValueStep,ladder:nsLadder,groups:nsGroups,cells:nsCellsStep,code:nsCode,answer:nsAnswer})[st.mode](st,b);
}
/* поле ответа числом; check(v) → true или текст ошибки */
function nsAnsInput(b,ph,chkRef){
  const inp=h("input",{class:"ns-ans",inputmode:st_mode(ph),autocomplete:"off",autocapitalize:"off",spellcheck:"false","aria-label":"Ответ",placeholder:ph||"Ответ"}); b.appendChild(inp);
  inp.addEventListener("input",()=>{ chkRef().disabled=!inp.value.trim(); });
  inp.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!chkRef().disabled) chkRef().click(); });
  return inp;
}
function st_mode(ph){ return /запись|цифр/i.test(ph||"")?"text":"numeric"; }

/* --- переведи в десятичную: нажимай на цифры, чтобы увидеть слагаемые --- */
function nsValueStep(st,b){
  const digs=st.str!=null?nsParse(st.str,st.base):nsDigits(st.n,st.base), n=digs.length, open=new Set();
  const wrap=h("div"); b.appendChild(wrap);
  const sumEl=h("div",{class:"ns-terms"});
  function draw(){ wrap.innerHTML=""; wrap.appendChild(nsCells(digs,{base:st.base,pos:true,w:true,sub:true,tap:(i)=>{ open.has(i)?open.delete(i):open.add(i); haptic("tap"); draw(); },cls:i=>open.has(i)?"open":""}));
    const parts=digs.map((d,i)=>open.has(i)?'<code>'+d+'·'+(n-1-i===0?"1":st.base+'<sup>'+(n-1-i)+'</sup>')+' = '+(BigInt(d)*BigInt(st.base)**BigInt(n-1-i))+'</code>':null).filter(Boolean);
    sumEl.innerHTML=parts.length?parts.join(" "):'<span class="dim">Нажми на цифру: покажу, сколько она стоит.</span>'; wrap.appendChild(sumEl); }
  draw();
  let chk; const inp=nsAnsInput(b,"Число в десятичной системе",()=>chk);
  chk=footer(null,{btn:"Проверить",disabled:true,on:()=>{ const v=inp.value.trim().replace(/\s/g,""); if(!/^\d+$/.test(v)){ toast("Ответ — целое число"); return; }
    const want=String(nsValue(digs,st.base)); const ok=v===want; inp.disabled=true; inp.classList.add(ok?"ok":"no");
    digs.forEach((_,i)=>open.add(i)); draw(); resolve(ok,st,ok?"":"Твой ответ "+v+", а нужно "+want+"."); }});
}

/* --- лесенка деления: заполни столбцы % и //, потом запиши число --- */
function nsLadder(st,b){
  const base=st.base, B=BigInt(base); let x=BigInt(st.n); const rows=[]; do{ rows.push({n:x,d:x%B,q:x/B}); x/=B; }while(x>0n);
  const want=rows.map(r=>nsSym(Number(r.d))).reverse().join("");
  const t=h("table",{class:"ns-lad ns-ladin"}); b.appendChild(h("div",{class:"ns-ladw"},"")).appendChild(t);
  t.appendChild(h("tr",null,'<th>Число</th><th>% '+base+'<br><small>цифра</small></th><th>// '+base+'<br><small>что осталось</small></th>'));
  const cells=rows.map((r,i)=>{ const tr=h("tr"); const nc=h("td",{class:"n"},i?"…":String(r.n));
    const di=h("input",{inputmode:"numeric",autocomplete:"off","aria-label":"Остаток, строка "+(i+1)}), qi=h("input",{inputmode:"numeric",autocomplete:"off","aria-label":"Частное, строка "+(i+1)});
    const td1=h("td",{class:"d"}), td2=h("td"); td1.appendChild(di); td2.appendChild(qi); tr.append(nc,td1,td2); t.appendChild(tr); return {nc,di,qi}; });
  let recI=null;
  const upd=()=>{ cells.forEach((c,i)=>{ if(i) c.nc.textContent=cells[i-1].qi.value.trim()||"…"; }); chk.disabled=cells.some(c=>!c.di.value.trim()||!c.qi.value.trim())||(recI&&!recI.value.trim()); };
  cells.forEach(c=>{ c.di.addEventListener("input",upd); c.qi.addEventListener("input",upd); });
  b.appendChild(h("p",{class:"note"},"Последняя строка — когда от числа ничего не осталось: в столбце // будет 0."));
  if(st.rec){ const r=h("div",{class:"ns-recw"},'<span>Запись числа:</span>'); recI=h("input",{class:"ns-ans sm",autocomplete:"off",autocapitalize:"characters",spellcheck:"false","aria-label":"Запись числа",placeholder:"цифры"}); r.appendChild(recI); r.appendChild(h("span",{class:"ns-base"},String(base))); recI.addEventListener("input",upd); b.appendChild(r); }
  const chk=footer(null,{btn:"Проверить",disabled:true,on:()=>{ let bad=0, first="";
    cells.forEach((c,i)=>{ const r=rows[i]; const okD=c.di.value.trim()===String(r.d), okQ=c.qi.value.trim()===String(r.q);
      c.di.classList.add(okD?"ok":"no"); c.qi.classList.add(okQ?"ok":"no"); c.di.disabled=c.qi.disabled=true;
      if(!okD||!okQ){ bad++; if(!first) first="Строка "+(i+1)+": "+r.n+" % "+base+" = "+r.d+", "+r.n+" // "+base+" = "+r.q+"."; } });
    let okR=true; if(recI){ okR=recI.value.trim().toUpperCase()===want; recI.classList.add(okR?"ok":"no"); recI.disabled=true; }
    resolve(!bad&&okR,st,bad?first:okR?"":"Цифры читаем снизу вверх: "+want+"."); }});
  upd();
}

/* --- раздели двоичную запись на группы и замени каждую цифрой --- */
function nsGroups(st,b){
  const bits=st.bits, k=st.k, n=bits.length, cuts=new Set(); let done=false;
  const want=new Set(); for(let e=n-k;e>0;e-=k) want.add(e); // разрез перед позицией e
  const wantDig=[]; for(let e=n;e>0;e-=k) wantDig.unshift(nsSym(parseInt(bits.slice(Math.max(0,e-k),e),2)));
  const box=h("div",{class:"ns-gin"}); b.appendChild(box);
  b.appendChild(h("p",{class:"note"},"Нажимай между цифрами, чтобы поставить черту. Под каждой группой впиши её цифру."));
  const vals={};
  function groups(){ const g=[]; let s=0; for(let i=1;i<=n;i++) if(i===n||cuts.has(i)){ g.push([s,i]); s=i; } return g; }
  function draw(){ box.innerHTML="";
    groups().forEach(([s,e],gi)=>{ const g=h("div",{class:"ns-gb"}); const row=h("div",{class:"ns-gbits"});
      for(let i=s;i<e;i++){ row.appendChild(h("span",{class:"bit"},bits[i])); if(i<e-1){ const gap=h("button",{class:"gap",type:"button","aria-label":"Поставить черту"},""); gap.onclick=()=>{ if(done) return; cuts.add(i+1); haptic("tap"); draw(); }; row.appendChild(gap); } }
      g.appendChild(row);
      const key=s+"-"+e, inp=h("input",{class:"gdig",autocomplete:"off",autocapitalize:"characters",maxlength:"2","aria-label":"Цифра группы"}); inp.value=vals[key]||""; inp.disabled=done;
      inp.addEventListener("input",()=>{ vals[key]=inp.value; upd(); }); g.appendChild(inp); g.dataset.key=key;
      box.appendChild(g);
      if(e<n){ const cut=h("button",{class:"cut",type:"button","aria-label":"Убрать черту"},""); cut.onclick=()=>{ if(done) return; cuts.delete(e); haptic("tap"); draw(); }; box.appendChild(cut); } });
    upd(); }
  const upd=()=>{ if(chk) chk.disabled=groups().some(([s,e])=>!(vals[s+"-"+e]||"").trim()); };
  const chk=footer(null,{btn:"Проверить",disabled:true,on:()=>{ done=true; const gs=groups();
    const okCut=cuts.size===want.size&&[...want].every(c=>cuts.has(c));
    let okDig=okCut; box.querySelectorAll(".ns-gb").forEach((g,gi)=>{ const inp=g.querySelector("input"); const [s,e]=gs[gi]; const v=(vals[s+"-"+e]||"").trim().toUpperCase(), w=nsSym(parseInt(bits.slice(s,e),2));
      inp.disabled=true; const ok=okCut&&v===wantDig[gi]; if(okCut) inp.classList.add(ok?"ok":"no"); if(!ok) okDig=false; });
    resolve(okCut&&okDig,st,!okCut?"Группы отсчитываем справа налево по "+k+" цифр"+(k===3?"ы":"ы")+": "+groupsText()+".":okDig?"":"Цифры групп: "+wantDig.join(" ")+"."); }});
  function groupsText(){ const g=[]; for(let e=n;e>0;e-=k) g.unshift(bits.slice(Math.max(0,e-k),e)); return g.join(" | "); }
  draw();
}

/* --- отметь цифры записи, которые подходят под вопрос --- */
function nsCellsStep(st,b){
  const digs=st.digits||(st.str!=null?nsParse(st.str,st.base):nsDigits(st.n,st.base)), marks=new Set(); let done=false;
  const want=new Set(digs.map((d,i)=>nsWant(d,st.want)?i:-1).filter(i=>i>=0));
  const wrap=h("div"); b.appendChild(wrap); const c=h("div",{class:"ns-count"}); b.appendChild(c);
  const asNum=st.asNum!=null?st.asNum:st.base>16;
  function draw(res){ wrap.innerHTML=""; wrap.appendChild(nsCells(digs,{base:st.base,num:asNum,sub:true,pos:st.pos,tap:done?null:(i)=>{ marks.has(i)?marks.delete(i):marks.add(i); haptic("tap"); draw(); },
      cls:i=>res?(want.has(i)&&marks.has(i)?"ok":want.has(i)?"miss":marks.has(i)?"no":""):(marks.has(i)?"mk":"")}));
    c.innerHTML="Отмечено: <b>"+marks.size+"</b>"; if(chk) chk.disabled=false; }
  const chk=footer(null,{btn:"Проверить",on:()=>{ done=true; draw(true);
    const miss=[...want].filter(i=>!marks.has(i)).length, extra=[...marks].filter(i=>!want.has(i)).length, ok=!miss&&!extra;
    resolve(ok,st,ok?"":(miss?"Пропущено: "+miss+" (обведены). ":"")+(extra?"Лишних: "+extra+" (красные). ":"")+"Всего подходящих цифр "+want.size+"."); }});
  draw();
}

/* --- собери программу из фишек: строки head и tail готовы, в слотах — фишки. Проверка по выводу (expect) --- */
function nsCode(st,b){
  const head=st.head||[], tail=st.tail||[], slots=st.slots.map(s=>({label:s.label,t:(s.pre||[]).slice(),fixed:!!s.fixed,ind:s.ind||0}));
  let cur=slots.findIndex(s=>!s.fixed); if(cur<0) cur=0; let done=false;
  const ide=h("div",{class:"ide ns-ide"}); ide.appendChild(h("div",{class:"ide-bar"},'<span class="dots"><i></i><i></i><i></i></span><span class="file">main.py</span>'));
  const runB=h("button",{class:"run",type:"button"},I.play+"Запустить"); ide.firstChild.appendChild(runB);
  const body=h("div",{class:"code"}); ide.appendChild(body);
  const term=h("div",{class:"term"}); term.hidden=true; ide.appendChild(term);
  b.appendChild(ide);
  const tools=h("div",{class:"btools"}); const del=h("button",{class:"tool",type:"button"},"<code>⌫</code> Стереть"); tools.appendChild(del); b.appendChild(tools);
  const palette=h("div",{class:"bank ns-bank"}); b.appendChild(palette);
  const lineOf=s=>" ".repeat(4*s.ind)+nsJoin(s.t);
  const code=()=>head.concat(slots.map(lineOf),tail).join("\n");
  function draw(){
    body.innerHTML=""; const gut=h("div",{class:"gut"}), ls=h("div",{class:"lines"}); let n=0;
    const fixed=l=>{ gut.appendChild(h("div",null,String(++n))); ls.appendChild(h("div",{class:"ln"},hl(l)||" ")); };
    head.forEach(fixed);
    slots.forEach((s,si)=>{ gut.appendChild(h("div",null,String(++n)));
      if(s.fixed){ ls.appendChild(h("div",{class:"ln"},hl(lineOf(s))||" ")); return; }
      const ln=h("div",{class:"ln tap ns-slot"+(si===cur&&!done?" cur":"")}); ln.onclick=()=>{ if(done) return; cur=si; draw(); };
      for(let i=0;i<s.ind;i++) ln.appendChild(h("span",{class:"ind"},"    "));
      s.t.forEach((c,ci)=>{ const x=h("button",{class:"chip ide-chip",type:"button"},hl(c)); x.onclick=e=>{ e.stopPropagation(); if(done) return; s.t.splice(ci,1); cur=si; draw(); }; ln.appendChild(x); });
      if(!s.t.length) ln.appendChild(h("span",{class:"ns-ph"},si===cur?"▌ "+esc(s.label||""):esc(s.label||"")));
      ls.appendChild(ln); });
    tail.forEach(fixed);
    body.append(gut,ls);
    requestAnimationFrame(()=>[...ls.children].forEach((l,i)=>{ if(gut.children[i]) gut.children[i].style.height=l.offsetHeight+"px"; })); // строка из фишек бывает в две строки — номер тянется
    chk.disabled=slots.some(s=>!s.fixed&&!s.t.length);
  }
  (st.chips||[]).forEach(c=>{ const x=h("button",{class:"chip",type:"button"},esc(c)); x.onclick=()=>{ if(done||slots[cur].fixed) return; slots[cur].t.push(c); haptic("tap");
    if(st.auto!==false&&st.slots[cur].ans&&slots[cur].t.length>=st.slots[cur].ans.length){ const nx=slots.findIndex((s,i)=>i>cur&&!s.fixed&&!s.t.length); if(nx>=0) cur=nx; } draw(); }; palette.appendChild(x); });
  del.onclick=()=>{ if(done) return; slots[cur].t.pop(); draw(); };
  const run=()=>runPy(code(),[],{steps:st.steps||NS_STEPS});
  runB.onclick=()=>{ showTerm(term,run()); };
  const chk=footer(null,{btn:"Проверить",disabled:true,on:()=>{ const c=code(), r=run(); done=true; draw(); showTerm(term,r);
    resolve(!nsCodeMsg(st,c,r),st,nsCodeMsg(st,c,r)||""); }});
  draw();
}
/* что не так с собранной программой: null — всё верно */
function nsCodeMsg(st,c,r){
  const trap=(st.traps||[]).find(t=>new RegExp(t.re).test(c));
  if(r.err){ if(r.err.type==="TimeoutError") return "Программа не закончилась: проверь условие цикла while и что число в нём уменьшается."+(trap?" "+trap.msg:"");
    return "Python выдал ошибку "+r.err.type+": "+esc(r.err.msg)+" (строка "+r.err.line+")."+(trap?" "+trap.msg:""); }
  if(r.out.trim()===String(st.expect).trim()) return null;
  if(trap) return trap.msg;
  return "Программа вывела «"+esc(r.out.trim()||"пусто")+"», а должна "+esc(String(st.expect))+". Сравни строки со своим планом.";
}

/* --- ответ: программа (можно запустить) или рассуждение, ответ числом --- */
function nsAnswer(st,b){
  if(st.code){ const v=ideView(st.code,{run:st.run!==false,steps:st.steps||NS_STEPS}); b.appendChild(v); if(st.showRun) v.showRun(); }
  let chk; const inp=nsAnsInput(b,st.ph||"Ответ",()=>chk);
  chk=footer(null,{btn:"Проверить",disabled:true,on:()=>{ const v=inp.value.trim().replace(/\s/g,"");
    if(st.digitsAns?!/^[0-9a-z]+$/i.test(v):!/^-?\d+$/.test(v)){ toast(st.digitsAns?"Запиши цифры без пробелов":"Ответ — целое число"); return; }
    inp.disabled=true; const ok=v.toUpperCase()===String(st.answer).toUpperCase(); inp.classList.add(ok?"ok":"no");
    resolve(ok,st,ok?"":((st.wrong||{})[v]||"Твой ответ "+esc(v)+".")); }});
}

} // document
