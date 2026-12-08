// Verifica que cada subtema pueda generar 5 ejercicios distintos para la práctica.
const path = require('path').join(__dirname, '..', 'js') + '/';
require(path + 'mathengine.js'); require(path + 'content.js'); require(path + 'content-trig.js'); require(path + 'content-estad.js');
const { CONTENT } = globalThis;
let temas = 0, pocos = 0;
for (const u of CONTENT.allUnits()) u.topics.forEach((t, ti) => {
  temas++;
  let peor = 5;
  for (let rep = 0; rep < 40; rep++) {
    const seen = new Set();
    for (let tries = 0; seen.size < 5 && tries < 60; tries++) seen.add(t.gen().q);
    peor = Math.min(peor, seen.size);
  }
  if (peor < 5) { pocos++; console.log('POCA VARIEDAD', u.id, (ti + 1), t.title, '→ solo', peor, 'distintos'); }
});
console.log('temas:', temas, '| temas sin 5 ejercicios distintos:', pocos);
