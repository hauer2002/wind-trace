const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const vm=require('node:vm');
const box={module:{exports:{}}};
vm.runInNewContext(html.split('<script>')[1].split('const $=')[0],box);
const {cases,points,label}=box.module.exports;
const xy=a=>a?Array.from(a):null;
assert.equal(cases.length,5);
const dirs=['E','NE','N','NW','W','SW','S','SE'];
for(const c of cases){
  assert.ok(label[c.from]);
  assert.deepEqual(xy(points(c,0).real).map(n=>n||0),[0,0]);
  const end=points(c,10);
  if(!c.u){assert.equal(end.base,null);assert.equal(c.from,'?');continue;}
  const delta=xy(end.real).map((n,i)=>n-end.base[i]);
  assert.ok(delta.every((d,i)=>Math.abs(d-c.u[i]*10)<1e-9));
  const a=Math.round(Math.atan2(delta[1],delta[0])/(Math.PI/4));
  assert.equal(c.from,dirs[(a+12)%8]);
}
assert.ok(!/<script[^>]*src=|<link[^>]*href=|fetch\(/i.test(html));
console.log('PASS: 5 cases, vector geometry, wind naming, missing baseline, no external assets');// Run the entire browser script against minimal DOM stand-ins.
const nodes=new Map();
function element(){return {attr:{},children:[],textContent:'',hidden:false,disabled:false,
 setAttribute(k,v){this.attr[k]=v;},append(e){this.children.push(e);},replaceChildren(...e){this.children=e;},focus(){}};}
function byId(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);}
const context=vm.createContext({document:{getElementById:byId,createElement:element},cancelAnimationFrame(){},matchMedia:()=>({matches:true})});
vm.runInContext(html.split('<script>')[1].split('</script>')[0],context);
assert.equal(byId('check').disabled,true);
const answers=['S','W','NW','E','?'];
for(let i=0;i<answers.length;i++){
  vm.runInContext('choose('+JSON.stringify(answers[i])+')',context);
  byId('check').onclick();
  assert.match(byId('verdict').textContent,/判断正确/);
  assert.equal(byId('delta').attr.visibility,i===4?'hidden':'visible');
  byId('next').onclick();
}
assert.equal(byId('game').hidden,true);
assert.match(byId('score').textContent,/5 \/ 5/);
byId('again').onclick();
assert.equal(byId('game').hidden,false);
assert.equal(byId('counter').textContent,'01 / 05');
byId('play').onclick();assert.equal(byId('time').value,0);
byId('play').onclick();assert.equal(byId('time').value,10);
vm.runInContext("choose('E')",context);byId('check').onclick();
assert.equal(byId('verdict').textContent,'答案 · 南风');
console.log('PASS: submission, correct and wrong answers, reveals, finish, restart and reduced-motion replay');
