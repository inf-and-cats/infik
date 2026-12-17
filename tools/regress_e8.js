// Регрессия: прогон всех программ задания 8 (уроки + пробник) через обновлённый runPy.
const fs=require("fs"), path=require("path");
const {runPy}=require("F:/infik/js/python.js");
const STEPS=3000000;

const files=[];
for(const f of fs.readdirSync("F:/infik/content/e8")) if(f.endsWith(".json")) files.push("F:/infik/content/e8/"+f);
files.push("F:/infik/content/probnik/e8.json");

const codes=[];
function walk(v){
  if(Array.isArray(v)){ v.forEach(walk); return; }
  if(v && typeof v==="object"){ for(const k in v){ if(k==="code" && typeof v[k]==="string") codes.push(v[k]); else walk(v[k]); } }
}
for(const f of files){ try{ walk(JSON.parse(fs.readFileSync(f,"utf8"))); }catch(e){ console.log("PARSE ERR",f,e.message); } }

const errs={}; let ok=0, timeout=0;
for(const c of codes){
  const r=runPy(c,null,{steps:STEPS});
  if(r.err){ errs[r.err.type]=(errs[r.err.type]||0)+1; if(r.err.type==="TimeoutError") timeout++; }
  else ok++;
}
console.log("программ всего:",codes.length,"| ок:",ok,"| с ошибкой:",codes.length-ok,"| из них TimeoutError:",timeout);
console.log("ошибки по типам:",JSON.stringify(errs));
