const path=require('path').join(__dirname,'..','js')+'/';
require(path+'mathengine.js'); require(path+'content.js');
const {ME, CONTENT}=globalThis; let fails=0, n=0;
for(const u of CONTENT.UNITS) u.topics.forEach((t,ti)=>{
  for(let i=0;i<400;i++){ let q; try{ q=t.gen(); }catch(e){ console.log('GEN ERR',u.id,ti,e.message); fails++; break; }
    n++;
    if(q.choices){ if(q.correct<0||q.choices.length<2||new Set(q.choices).size!==q.choices.length){console.log('CHOICE BAD',u.id,ti,q.q,q.choices);fails++;} continue; }
    for(const f of q.fields){ const r=ME.check(f, String(f.ans)); if(!r.ok){ console.log('REJECTS OWN ANSWER',u.id,ti,f,r.msg,q.q); fails++; }
      if(typeof f.ans==='number' && !isFinite(f.ans)){console.log('NaN',u.id,ti);fails++;} }
  }
});
// negativos
const T=[[{kind:'simp',ans:'8x'},'3x+5x',false],[{kind:'simp',ans:'8x'},'8x',true],[{kind:'factor',ans:'(x+2)(x+3)'},'x^2+5x+6',false],
[{kind:'factor',ans:'(x+2)(x+3)',minFactors:2},'(x+3)(x+2)',true],[{kind:'factor',ans:'2(x+2)(x+3)',minFactors:2},'2(x^2+5x+6)',false],
[{kind:'simp',ans:'-12x^3y^4'},'(3x^2y)(-4xy^3)',false],[{kind:'simp',ans:'-12x^3y^4'},'-12x^3y^4',true],[{kind:'simp',ans:'-12x^3y^4'},'-12y^4x^3',true],
[{kind:'num',ans:0.75},'3/4',true],[{kind:'num',ans:2.5},'2,5',true],[{kind:'num',ans:1250},'$1,250',true],[{kind:'factor',ans:'(3x-4)^2',minFactors:2},'(3x-4)^2',true],
[{kind:'expr',ans:'x+(x+1)'},'2x+1',true],[{kind:'simp',ans:'x^2-9'},'x^2-9',true],[{kind:'simp',ans:'x^2-9'},'x·x-9',false]];
for(const [f,inp,exp] of T){ const r=ME.check(f,inp); if(r.ok!==exp){console.log('NEG TEST FAIL',f,inp,r);fails++;} }
console.log('preguntas probadas:',n,'fallos:',fails);
