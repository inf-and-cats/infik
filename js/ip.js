/* ИНФиК: IP-адреса и маски (задание 13) — октеты в двоичной записи, маска поверх адреса, поразрядная конъюнкция,
   граница сети и узла, адрес сети и широковещательный адрес.
   Шаг урока "type":"ip", режимы mode: bits (набери октет битами), and (конъюнкция октета с маской или единицы на место узла),
   addr (запиши адрес четырьмя октетами), cut (где кончаются единицы маски). Блок ip у теории и вопроса: ipBlock(st.ip).
   Программы задания 13 собираются и запускаются шагами "ns" (mode code/answer) из js/numsys.js.
   Префикс функций ip*, классов ip-. Подключать после numsys.js и до lesson.js. */

const IP_W=[128,64,32,16,8,4,2,1];
const ipOct=s=>String(s).split(".").map(Number);                       // "192.168.1.15" → [192,168,1,15]
const ipBits8=n=>n.toString(2).padStart(8,"0");                        // 15 → "00001111"
const ipPref=mask=>ipOct(mask).map(ipBits8).join("").replace(/0+$/,"").length; // маска → сколько единиц (маска правильная)
const ipMaskStr=p=>{ const b="1".repeat(p)+"0".repeat(32-p); return [0,8,16,24].map(i=>parseInt(b.slice(i,i+8),2)).join("."); };
if(typeof module!=="undefined") module.exports={ipOct,ipBits8,ipPref,ipMaskStr};

if(typeof document!=="undefined"){

/* одна строка адреса: label сверху, 4 октета через точку. o: {bin:[номера октетов в двоичной записи]|true, p — длина маски (раскраска сеть/узел), hlo:[октет]} */
function ipRow(lab,v,o){
  o=o||{}; const oc=ipOct(v), row=h("div",{class:"ip-row"});
  if(lab) row.appendChild(h("div",{class:"ip-lab"},lab));
  const line=h("div",{class:"ip-line"});
  oc.forEach((n,k)=>{
    if(k) line.appendChild(h("span",{class:"ip-dot"},"."));
    const bin=o.bin===true||(o.bin||[]).includes(k), split=o.p!=null&&o.p>8*k&&o.p<8*k+8;
    const part=o.p==null?"":o.p>=8*k+8?" n":o.p<=8*k?" h":" sp";
    const g=h("div",{class:"ip-o"+(bin?" bin":"")+part+((o.hlo||[]).includes(k)?" hl":"")});
    if(bin){ g.appendChild(h("small",{class:"ip-dec"},String(n)));
      const bs=h("div",{class:"ip-bits"}); [...ipBits8(n)].forEach((b,i)=>{ const gi=8*k+i; bs.appendChild(h("i",{class:o.p==null?"":gi<o.p?"n":"h"},b)); }); g.appendChild(bs); }
    else g.appendChild(h("b",{class:"ip-num"},String(n)));
    if(split&&!bin) g.classList.add("sp");
    line.appendChild(g); });
  row.appendChild(line);
  return row;
}
/* октет крупными клетками с весами разрядов. o: {tap(i), cls(i,b), w:true} */
function ipOctCells(bits,o){
  o=o||{}; const box=h("div",{class:"ip-oc"});
  [...bits].forEach((b,i)=>{ const c=h(o.tap?"button":"div",{class:"ip-c"+(o.cls?" "+o.cls(i,b):""),type:o.tap?"button":null},'<b>'+b+'</b>'+(o.w!==false?'<small>'+IP_W[i]+'</small>':""));
    if(o.tap) c.onclick=()=>o.tap(i); box.appendChild(c); });
  return box;
}
/* таблица: {head:[…], rows:[[…]], cls} */
function ipTable(t){
  const tb=h("table",{class:"ip-tbl"+(t.cls?" "+t.cls:"")});
  tb.innerHTML=(t.head?'<tr>'+t.head.map(x=>'<th>'+x+'</th>').join("")+'</tr>':"")+t.rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join("")+'</tr>').join("");
  const w=h("div",{class:"ip-tblw"}); w.appendChild(tb); return w;
}
/* блок у теории и вопроса: {rows:[{lab,v,line}], bin, p, hlo, oct:{n}, table, cap} */
function ipBlock(sp){
  const f=h("div",{class:"ip-block"});
  if(sp.rows){ const box=h("div",{class:"ip-rows"+(sp.bin===true?" all":"")});
    sp.rows.forEach(r=>{ if(r.line) box.appendChild(h("div",{class:"ip-hr"})); box.appendChild(ipRow(r.lab,r.v,{bin:sp.bin,p:r.p!=null?r.p:sp.p,hlo:sp.hlo})); });
    f.appendChild(box); }
  if(sp.oct) f.appendChild(ipOctCells(ipBits8(sp.oct.n),{w:true}));
  if(sp.table) f.appendChild(ipTable(sp.table));
  if(sp.legend) f.appendChild(h("div",{class:"ip-leg"},'<span><i class="n"></i>номер сети</span><span><i class="h"></i>номер узла</span>'));
  if(sp.cap) f.appendChild(h("p",{class:"ip-cap"},sp.cap));
  return f;
}

function ipStep(st,b){
  if(st.text) [].concat(st.text).forEach(t=>b.appendChild(h("p",{class:"txt"},t)));
  if(st.ns) b.appendChild(nsBlock(st.ns));
  if(st.ip) b.appendChild(ipBlock(st.ip));
  ({bits:ipBitsStep,and:ipAnd,addr:ipAddrStep,cut:ipCut})[st.mode](st,b);
}

/* --- набери число битами: нажимай на клетки, внизу сумма весов --- */
function ipBitsStep(st,b){
  const want=ipBits8(st.n), cur=[0,0,0,0,0,0,0,0]; let done=false;
  const wrap=h("div",{class:"ip-play"}); b.appendChild(wrap);
  const sum=h("div",{class:"ip-sum"}); b.appendChild(sum);
  b.appendChild(h("p",{class:"note"},"Нажимай на клетки: 0 станет 1 и обратно. Под клеткой — вес разряда."));
  function draw(res){ wrap.innerHTML="";
    wrap.appendChild(ipOctCells(cur.join(""),{tap:done?null:i=>{ cur[i]^=1; haptic("tap"); draw(); },cls:(i,x)=>(x==="1"?"on":"")+(res?(String(cur[i])===want[i]?" ok":" no"):"")}));
    const v=cur.reduce((a,x,i)=>a+x*IP_W[i],0), parts=cur.map((x,i)=>x?IP_W[i]:0).filter(Boolean);
    sum.innerHTML=parts.length?'<code>'+(parts.length>1?parts.join(" + ")+" = ":"")+v+'</code>':'<span class="dim">Пока все нули: 0</span>'; }
  footer(null,{btn:"Проверить",on:()=>{ done=true; draw(true); const ok=cur.join("")===want;
    resolve(ok,st,ok?"":"Число "+st.n+" в октете: "+want+"."); }});
  draw();
}

/* --- конъюнкция октета адреса и маски (op "and") или единицы на место узла (op "bc"): заполни строку результата --- */
function ipAnd(st,b){
  const a=ipBits8(st.a), m=ipBits8(st.m), bc=st.op==="bc";
  const want=[...a].map((x,i)=>bc?(m[i]==="1"?x:"1"):(x==="1"&&m[i]==="1"?"1":"0")).join("");
  const cur=[0,0,0,0,0,0,0,0]; let done=false;
  const box=h("div",{class:"ip-and"}); b.appendChild(box);
  b.appendChild(h("p",{class:"note"},bc?"Где в маске 1 — бит адреса переписываем. Где в маске 0 — ставим 1.":"Где в маске 1 — бит адреса переписываем. Где в маске 0 — получается 0."));
  function line(lab,bits,o){ const r=h("div",{class:"ip-ar"}); r.appendChild(h("div",{class:"ip-al"},lab)); r.appendChild(ipOctCells(bits,o)); return r; }
  function draw(res){ box.innerHTML="";
    const cls=(i)=>m[i]==="1"?"n":"h";
    box.appendChild(line('адрес<b>'+st.a+'</b>',a,{w:false,cls:i=>cls(i)}));
    box.appendChild(line('маска<b>'+st.m+'</b>',m,{w:false,cls:i=>cls(i)}));
    box.appendChild(h("div",{class:"ip-hr"}));
    const v=cur.reduce((s,x,i)=>s+x*IP_W[i],0);
    box.appendChild(line((bc?'итог':'сеть')+'<b>'+v+'</b>',cur.join(""),{w:true,tap:done?null:i=>{ cur[i]^=1; haptic("tap"); draw(); },cls:(i,x)=>cls(i)+(x==="1"?" on":"")+(res?(String(cur[i])===want[i]?" ok":" no"):"")}));
  }
  footer(null,{btn:"Проверить",on:()=>{ done=true; draw(true); const ok=cur.join("")===want;
    resolve(ok,st,ok?"":"Нужно "+want+" = "+parseInt(want,2)+"."); }});
  draw();
}

/* --- запиши адрес: четыре поля для октетов --- */
function ipAddrStep(st,b){
  const want=ipOct(st.want), row=h("div",{class:"ip-in"}); b.appendChild(row);
  const ins=want.map((_,k)=>{ if(k) row.appendChild(h("span",{class:"ip-dot"},"."));
    const i=h("input",{inputmode:"numeric",autocomplete:"off",maxlength:"4","aria-label":"Октет "+(k+1)}); row.appendChild(i); return i; });
  ins.forEach((inp,k)=>{
    inp.addEventListener("input",()=>{ let v=inp.value;
      if(/[.,\s]/.test(v)){ inp.value=v.replace(/[^\d]/g,""); if(ins[k+1]) ins[k+1].focus(); }
      else { inp.value=v.replace(/\D/g,""); if(inp.value.length>=3&&ins[k+1]) ins[k+1].focus(); }
      chk.disabled=ins.some(x=>!x.value); });
    inp.addEventListener("keydown",e=>{ if(e.key==="Backspace"&&!inp.value&&ins[k-1]) ins[k-1].focus(); if(e.key==="Enter"&&!chk.disabled) chk.click(); });
    inp.addEventListener("paste",e=>{ const t=(e.clipboardData||window.clipboardData).getData("text"); const p=t.split(/[.,\s]+/).filter(Boolean); if(p.length===4){ e.preventDefault(); p.forEach((x,j)=>ins[j].value=x.replace(/\D/g,"")); chk.disabled=ins.some(x=>!x.value); } });
  });
  if(st.ph) b.appendChild(h("p",{class:"note"},st.ph));
  const chk=footer(null,{btn:"Проверить",disabled:true,on:()=>{ let bad=0;
    ins.forEach((inp,k)=>{ const ok=+inp.value===want[k]&&inp.value!==""; inp.classList.add(ok?"ok":"no"); inp.disabled=true; if(!ok) bad++; });
    const got=ins.map(x=>x.value).join("."), ok=!bad;
    resolve(ok,st,ok?"":((st.wrong||{})[got]||"Нужно "+st.want+".")); }});
}

/* --- где кончаются единицы маски: двигай границу между сетью и узлом --- */
function ipCut(st,b){
  const want=ipPref(st.mask); let k=st.start!=null?st.start:16, done=false;
  const show=h("div",{class:"ip-rows all"}); b.appendChild(show);
  const lab=h("div",{class:"ip-kl"}); b.appendChild(lab);
  const ctl=h("div",{class:"ip-ctl"});
  const minus=h("button",{class:"tool",type:"button","aria-label":"Сдвинуть границу влево"},"◀"), plus=h("button",{class:"tool",type:"button","aria-label":"Сдвинуть границу вправо"},"▶");
  const rng=h("input",{type:"range",min:"0",max:"32",step:"1","aria-label":"Граница сети и узла"}); rng.value=k;
  ctl.append(minus,rng,plus); b.appendChild(ctl);
  b.appendChild(h("p",{class:"note"},"Слева от границы — номер сети (жёлтый), справа — номер узла (сиреневый). Поставь границу ровно там, где кончаются единицы маски."));
  const set=v=>{ if(done) return; k=Math.max(0,Math.min(32,v)); rng.value=k; haptic("tap"); draw(); };
  minus.onclick=()=>set(k-1); plus.onclick=()=>set(k+1); rng.oninput=()=>set(+rng.value);
  function draw(){ show.innerHTML="";
    if(st.addr) show.appendChild(ipRow("адрес",st.addr,{bin:true,p:k}));
    show.appendChild(ipRow("маска",st.mask,{bin:true,p:k}));
    lab.innerHTML='<code>/'+k+'</code> единиц '+k+', нулей '+(32-k); }
  footer(null,{btn:"Проверить",on:()=>{ done=true; minus.disabled=plus.disabled=rng.disabled=true; const ok=k===want;
    if(!ok){ k=want; draw(); }
    resolve(ok,st,ok?"":"В маске "+st.mask+" единиц "+want+": граница после "+want+"-го бита, запись /"+want+"."); }});
  draw();
}

} // document
