const path=require('path').join(__dirname,'..','js')+'/';
require(path+'mathengine.js'); require(path+'content.js'); require(path+'content-trig.js'); require(path+'content-estad.js');
const {ME, CONTENT}=globalThis; let fails=0, n=0;
for(const u of CONTENT.allUnits()) u.topics.forEach((t,ti)=>{
  for(let i=0;i<300;i++){ let q; try{ q=t.gen(); }catch(e){ console.log('GEN ERR',u.id,ti,e.message); fails++; break; }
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
// identidades trigonométricas usadas como 'verdaderas'
for (const t of ['sen^2 x + cos^2 x = 1','1 + tan^2 x = sec^2 x','1 + cot^2 x = csc^2 x','tan x = sen x / cos x','cos x * sec x = 1','tan x * cot x = 1','sec x - cos x = sen x * tan x','cos x * tan x = sen x','sen x * cot x = cos x','(1 - cos^2 x)/sen x = sen x','sec^2 x - tan^2 x = 1','(sen^2 x + cos^2 x)/cos x = sec x','csc x * tan x = sec x','cos x * tan x * csc x = 1','cot x * sec x = csc x','(1 + tan^2 x) cos^2 x = 1','(sec^2 x - 1)/tan x = tan x','sen x / csc x = sen^2 x','cos^2 x - cos^4 x = sen^2 x * cos^2 x','(1 - sen^2 x) sec x = cos x']) { const [a,b]=t.split('='); if(!ME.equivalent(a,b)){console.log('IDENTIDAD FALSA',t);fails++;} }
for (const t of ['sen x + cos x = 1','tan^2 x + 1 = csc^2 x','sen^2 x - cos^2 x = 1','sec x = 1/sen x','tan x = cos x / sen x','sen x * cos x = 1','1 + cot^2 x = sec^2 x','csc x * sen x = 0']) { const [a,b]=t.split('='); if(ME.equivalent(a,b)){console.log('NO DEBERIA SER IDENTIDAD',t);fails++;} }
console.log('materias:', CONTENT.COURSES.map(c=>c.id+'('+c.units.length+' unidades, '+c.units.reduce((s,u)=>s+u.topics.length,0)+' temas)').join(', '));
console.log('preguntas probadas:',n,'fallos:',fails);
