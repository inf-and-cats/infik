// Проверка ленивого product после правки python.js
const {runPy} = require("F:/infik/js/python.js");
function run(code, steps){ const r=runPy(code, null, steps?{steps}:undefined); return r.err ? "ERR "+r.err.type+": "+r.err.msg : r.out.trim(); }

const P="from itertools import product\n";
const tests = [
  ["базовый порядок", P+"print(list(product([1,2,3], repeat=2)))", 0, "[(1, 1), (1, 2), (1, 3), (2, 1), (2, 2), (2, 3), (3, 1), (3, 2), (3, 3)]"],
  ["product() без аргументов", P+"print(list(product()))", 0, "[()]"],
  ["repeat=0", P+"print(list(product([1,2], repeat=0)))", 0, "[()]"],
  ["пустой пул", P+"print(list(product([1,2],[3],[])))", 0, "[]"],
  ["12^5=248832 (раньше MemoryError)", P+"print(len(list(product('0123456789AB', repeat=5))))", 3000000, "248832"],
  ["repr", P+"print(product([1,2]))", 0, "<itertools.product object at 0x7f3a2c1b4e00>"],
  ["enumerate + break", P+"c=0\nfor n,x in enumerate(product('АБВ', repeat=2), start=1):\n    c=n\n    if c>=3: break\nprint(c)", 0, "3"],
  ["распаковка a,b = product", P+"a,b=product([5,7])\nprint(a,b)", 0, "(5,) (7,)"],
  ["12-ричная задача: возрастающие цифры", P+"d='0123456789AB'\ncnt=0\nfor t in product(d, repeat=5):\n    s=''.join(t)\n    if s[0]!='0' and s[0]<s[1] and s[1]<s[2] and s[2]<s[3] and s[3]<s[4]:\n        cnt+=1\nprint(cnt)", 3000000, "462"],
  ["permutations не сломан", "from itertools import permutations\nprint(list(permutations('АБ', 2)))", 0, "[('А', 'Б'), ('Б', 'А')]"],
];

let fail=0;
for(const [name,code,steps,exp] of tests){
  let got; try{ got=run(code, steps); }catch(e){ got="THROW "+e.message; }
  const ok=got===exp; if(!ok) fail++;
  console.log((ok?"OK  ":"FAIL")+" | "+name+" | got="+JSON.stringify(got)+ (ok?"":" | exp="+JSON.stringify(exp)));
}
console.log(fail===0 ? "\nALL PASS ("+tests.length+")" : "\nFAILS: "+fail);
process.exit(fail===0?0:1);
