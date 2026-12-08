/* =========================================================
   12th · PENSAMIENTO ESTADÍSTICO Y PROBABILÍSTICO
   ========================================================= */
(function (global) {
  'use strict';
  const Cc = global.CONTENT;
  const { ri, pick, shuffle, M, numQ, choiceQ, fr, round } = Cc.H;

  const fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const nPr = (n, r) => fact(n) / fact(n - r);
  const nCr = (n, r) => Math.round(fact(n) / (fact(r) * fact(n - r)));
  // Distribución normal estándar acumulada
  function phi(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989422804 * Math.exp((-z * z) / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z >= 0 ? 1 - p : p;
  }
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const median = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const setStr = (a) => `{${a.join(', ')}}`;
  const randSubset = (U, k) => shuffle(U).slice(0, k).sort((x, y) => x - y);
  const pct = (v) => round(v * 100, 2) + '%';

  // Tabla de la normal estándar para la teoría
  const zTable = (() => {
    let h = '<div class="table-wrap"><table class="tbl"><tr><th>z</th><th>P(Z &lt; z)</th><th>z</th><th>P(Z &lt; z)</th><th>z</th><th>P(Z &lt; z)</th></tr>';
    for (let i = 0; i <= 10; i++) {
      h += '<tr>' + [i, i + 11, i + 22].map((k) => (k <= 30 ? `<td><b>${(k / 10).toFixed(1)}</b></td><td>${phi(k / 10).toFixed(4)}</td>` : '<td></td><td></td>')).join('') + '</tr>';
    }
    return h + '</table></div><p class="small muted">Para z negativa: P(Z &lt; −z) = 1 − P(Z &lt; z).</p>';
  })();

  const units = [
  /* ================= U1 ================= */
  {
    title: 'Azar, experimentos y simulaciones', icon: '🎲', color: '#ff3d7f', color2: '#ff9a3d',
    intro: '¿Se puede medir el azar? Distinguiremos lo predecible de lo aleatorio y aprenderemos a describir experimentos.',
    topics: [
      {
        title: 'Fenómenos deterministas y aleatorios',
        theory: `
<ul><li><b>Fenómeno determinista:</b> en las mismas condiciones, <b>siempre</b> produce el mismo resultado. Ejemplo: el agua hierve a 100 °C al nivel del mar.</li>
<li><b>Fenómeno aleatorio:</b> aunque se repita en las mismas condiciones, <b>no se puede predecir</b> el resultado con certeza. Ejemplo: lanzar un dado.</li></ul>
<p>Un <b>experimento aleatorio</b> cumple: (1) se conocen todos los resultados posibles, (2) no se sabe cuál ocurrirá, (3) se puede repetir en las mismas condiciones.</p>
<div class="tip">💡 La <b>probabilidad</b> mide qué tan posible es un resultado aleatorio: un número entre 0 (imposible) y 1 (seguro).</div>`,
        gen() {
          const pool = [
            ['Lanzar una moneda y observar la cara que cae', 'Aleatorio'], ['Soltar una piedra y observar si cae al suelo', 'Determinista'],
            ['El número que saldrá en la lotería', 'Aleatorio'], ['El tiempo que tarda la luz del Sol en llegar a la Tierra', 'Determinista'],
            ['El color de la próxima canica que saques de una bolsa con canicas de colores', 'Aleatorio'], ['Calcular el área de un cuadrado de 5 cm de lado', 'Determinista'],
            ['Si mañana lloverá exactamente a las 3:00 p. m.', 'Aleatorio'], ['Calentar agua a 100 °C a nivel del mar y ver si hierve', 'Determinista'],
            ['El número de clientes que llegarán a una tienda en la próxima hora', 'Aleatorio'], ['El resultado de multiplicar 12 × 8 en una calculadora', 'Determinista'],
          ];
          const [f, a] = pick(pool);
          return choiceQ(`¿Qué tipo de fenómeno es: <b>“${f}”</b>?`, a, ['Aleatorio', 'Determinista'], `Es <b>${a.toLowerCase()}</b>: ${a === 'Aleatorio' ? 'no se puede predecir el resultado con certeza' : 'siempre da el mismo resultado en las mismas condiciones'}.`, '¿Puedes saber el resultado con certeza antes de que ocurra?');
        },
      },
      {
        title: 'Espacio muestral y equiprobabilidad',
        theory: `
<div class="def">El <b>espacio muestral</b> [[S]] es el conjunto de <b>todos</b> los resultados posibles. Un <b>evento</b> es un subconjunto de [[S]].</div>
<div class="ex">Lanzar dos monedas: [[S = {AA, AS, SA, SS}]] (4 resultados). El evento “al menos un águila” = {AA, AS, SA}.</div>
<p>Si todos los resultados son <b>igualmente probables</b> (equiprobabilidad), usamos la <b>regla de Laplace</b>:</p>
<div class="def">[[P(A) = (casos favorables)/(casos posibles)]]</div>
<table class="tbl"><tr><th>Experimento</th><th>Resultados</th></tr><tr><td>1 moneda / 1 dado</td><td>2 / 6</td></tr><tr><td>n monedas</td><td>[[2^n]]</td></tr><tr><td>moneda y dado</td><td>12</td></tr><tr><td>2 dados</td><td>36</td></tr></table>
<div class="ex">Dos dados, suma 7: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) → [[P = 6/36 = 1/6]].</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const opts = [['lanzar 3 monedas', 8], ['lanzar 4 monedas', 16], ['lanzar una moneda y un dado', 12], ['lanzar dos dados', 36], ['lanzar 5 monedas', 32], ['lanzar un dado y sacar una carta de 4 palos', 24]];
            const [e, n] = pick(opts);
            return numQ(`¿Cuántos elementos tiene el espacio muestral de <b>${e}</b>?`, n, `Por el principio multiplicativo hay <b>${n}</b> resultados.`, 'Multiplica los resultados posibles de cada parte.', { label: '|S| =' });
          }
          if (k === 1) {
            const s = ri(2, 12), cnt = 6 - Math.abs(7 - s);
            return numQ(`Se lanzan dos dados. ¿Cuál es la probabilidad de que la suma sea <b>${s}</b>? (fracción)`, cnt / 36, `Hay ${cnt} resultados con suma ${s} de 36: ${M(`P = ${cnt}/36 = ${fr(cnt, 36)}`)}.`, 'Cuenta los pares (dado1, dado2) que suman ese número.', { label: 'P =' });
          }
          const ev = pick([['un número par', 3], ['un número mayor que 4', 2], ['un número primo', 3], ['un múltiplo de 3', 2], ['un número menor que 3', 2], ['un 6', 1]]);
          return numQ(`Al lanzar un dado, ¿cuál es la probabilidad de obtener <b>${ev[0]}</b>? (fracción)`, ev[1] / 6, `${M(`P = ${ev[1]}/6 = ${fr(ev[1], 6)}`)}.`, 'Casos favorables entre 6.', { label: 'P =' });
        },
      },
      {
        title: 'Frecuencias y recolección de resultados',
        theory: `
<p>Al repetir un experimento registramos cuántas veces ocurre cada resultado:</p>
<ul><li><b>Frecuencia absoluta</b> [[f]]: número de veces que ocurre.</li>
<li><b>Frecuencia relativa</b> [[f_r = f/n]] (con [[n]] = total de repeticiones). Se puede expresar como porcentaje.</li></ul>
<div class="ex">Se lanzó un dado 50 veces y salió 6 en 9 ocasiones: [[f_r = 9/50 = 0.18 = 18%]].</div>
<div class="def"><b>Probabilidad frecuencial (empírica):</b> la frecuencia relativa de un evento estima su probabilidad. <b>Ley de los grandes números:</b> al aumentar las repeticiones, la frecuencia relativa se acerca a la probabilidad teórica.</div>
<div class="tip">💡 La suma de todas las frecuencias relativas es 1 (100%).</div>`,
        gen() {
          const cats = shuffle(['rojo', 'azul', 'verde', 'amarillo']), f = cats.map(() => ri(3, 25)), n = f.reduce((s, x) => s + x, 0), i = ri(0, 3);
          const table = `<table class="tbl"><tr><th>Color</th>${cats.map((c) => `<th>${c}</th>`).join('')}</tr><tr><td>Frecuencia</td>${f.map((x) => `<td>${x}</td>`).join('')}</tr></table>`;
          if (Math.random() < 0.6) return numQ(`Se sacaron canicas de una bolsa (regresándolas cada vez) y se anotó su color:${table}¿Cuál es la <b>frecuencia relativa</b> del color ${cats[i]}? (fracción o decimal)`, f[i] / n, `${M(`f_r = ${f[i]}/${n} ≈ ${round(f[i] / n, 4)}`)}.`, 'f_r = frecuencia / total.', { label: 'f_r =', tol: 0.002 });
          const N = pick([200, 500, 1000]), p = f[i] / n;
          return numQ(`Con los datos:${table}Si se repite el experimento ${N} veces, ¿cuántas veces esperas obtener ${cats[i]}? (redondea al entero)`, Math.round(N * p), `${M(`${N} * ${f[i]}/${n} ≈ ${Math.round(N * p)}`)}.`, 'Multiplica las repeticiones por la frecuencia relativa.', { label: 'veces ≈', tol: 1 });
        },
      },
      {
        title: 'Simulaciones probabilísticas',
        theory: `
<p>Una <b>simulación</b> imita un experimento aleatorio con un modelo más sencillo (moneda, dado, ruleta, números aleatorios de la calculadora o de una hoja de cálculo) para estimar probabilidades.</p>
<table class="tbl"><tr><th>Probabilidad a simular</th><th>Herramienta</th></tr>
<tr><td>1/2</td><td>Moneda</td></tr><tr><td>1/6, 1/3, 1/2</td><td>Dado</td></tr><tr><td>Cualquier p</td><td>Número aleatorio entre 0 y 1: “éxito” si es menor que p</td></tr></table>
<div class="def"><b>Valor esperado de éxitos:</b> en [[n]] repeticiones con probabilidad [[p]], se esperan [[n * p]] éxitos.</div>
<div class="ex">Lanzar un dado 600 veces: se esperan [[600 * 1/6 = 100]] seises.</div>
<div class="tip">💡 Entre más repeticiones tenga la simulación, mejor será la estimación (ley de los grandes números).</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const [d, p, txt] = pick([['un dado', 1 / 6, 'un 6'], ['una moneda', 1 / 2, 'águila'], ['dos monedas', 1 / 4, 'dos águilas'], ['un dado', 1 / 2, 'un número par'], ['un dado', 1 / 3, 'un número mayor que 4']]);
            const n = pick([60, 120, 300, 600, 1200]);
            return numQ(`Si lanzas ${d} ${n} veces, ¿cuántas veces esperas obtener <b>${txt}</b>?`, n * p, `${M(`n * p = ${n} * ${fr(Math.round(p * 12), 12)} = ${n * p}`)}.`, 'Valor esperado = n · p.', { label: 'veces =' });
          }
          const pool = [
            ['Para simular un evento con probabilidad 1/2, lo más adecuado es…', 'Lanzar una moneda', ['Lanzar un dado', 'Sacar una carta', 'Girar una ruleta de 5 sectores']],
            ['Para simular el sexo de un recién nacido (probabilidad 1/2 cada uno)…', 'Lanzar una moneda', ['Lanzar dos dados', 'Usar una ruleta de 3 colores', 'Sacar una canica de 10']],
            ['Al aumentar el número de repeticiones de una simulación…', 'La frecuencia relativa se acerca a la probabilidad teórica', ['La frecuencia relativa se aleja de la probabilidad', 'Los resultados se vuelven deterministas', 'La probabilidad cambia']],
            ['Para simular un evento con probabilidad 0.3 con números aleatorios entre 0 y 1…', 'Se cuenta como éxito si el número es menor que 0.3', ['Se cuenta como éxito si el número es mayor que 0.3', 'Se cuenta como éxito si el número es 0.3', 'No se puede simular']],
          ];
          const [q, a, ds] = pick(pool);
          return choiceQ(q, a, ds, `<b>${a}</b>.`, 'Revisa la teoría sobre simulaciones.');
        },
      },
    ],
  },
  /* ================= U2 ================= */
  {
    title: 'Conjuntos y representación de eventos', icon: '⭕', color: '#7b2ff7', color2: '#f107a3',
    intro: 'Los eventos son conjuntos. Con la notación de conjuntos y los diagramas de Venn podemos describirlos y combinarlos.',
    topics: [
      {
        title: 'Conjuntos, notación e igualdad',
        theory: `
<p>Un <b>conjunto</b> es una colección bien definida de objetos (elementos). Se nombra con mayúsculas.</p>
<ul><li><b>Por extensión:</b> se listan sus elementos: [[A = {2, 4, 6, 8}]].</li>
<li><b>Por comprensión:</b> se describe la propiedad: [[A = {x ∈ ℕ | x es par y x < 10}]].</li>
<li>[[3 ∈ B]]: 3 pertenece a B · [[5 ∉ A]]: 5 no pertenece a A · [[∅]]: conjunto vacío.</li>
<li><b>Cardinalidad</b> [[n(A)]] o [[|A|]]: número de elementos distintos.</li></ul>
<div class="def">Dos conjuntos son <b>iguales</b> si tienen exactamente los mismos elementos. El orden y las repeticiones no importan: [[{1, 2, 3} = {3, 1, 2, 2}]].</div>`,
        gen() {
          if (Math.random() < 0.6) {
            const a = ri(1, 10), b = a + ri(8, 30), t = pick([['par', (x) => x % 2 === 0], ['impar', (x) => x % 2 === 1], ['múltiplo de 3', (x) => x % 3 === 0], ['múltiplo de 5', (x) => x % 5 === 0]]);
            let c = 0; for (let x = a; x <= b; x++) if (t[1](x)) c++;
            return numQ(`¿Cuántos elementos tiene ${M(`A = {x ∈ ℕ | ${a} ≤ x ≤ ${b}`)}, ${M('x')} es ${t[0]}}?`, c, `Listando los ${t[0]}s entre ${a} y ${b} hay <b>${c}</b>.`, 'Escribe el conjunto por extensión y cuenta.', { label: 'n(A) =' });
          }
          const A = randSubset([1, 2, 3, 4, 5, 6, 7, 8, 9], ri(3, 5)), eq = Math.random() < 0.5;
          let B = shuffle(A.concat([pick(A)]));
          if (!eq) B[0] = pick([10, 11, 12]);
          return choiceQ(`¿Son iguales los conjuntos ${M('A = ' + setStr(A))} y ${M('B = ' + setStr(B))}?`, eq ? 'Sí, son iguales' : 'No son iguales', ['Sí, son iguales', 'No son iguales'], eq ? 'Tienen los mismos elementos (el orden y las repeticiones no importan).' : `B tiene el elemento ${B[0]}, que no está en A.`, 'Compara elemento por elemento, sin importar orden ni repeticiones.');
        },
      },
      {
        title: 'Subconjuntos y conjunto universal',
        theory: `
<div class="def">[[A ⊆ B]] (A es <b>subconjunto</b> de B) si todo elemento de A está en B. Si además [[A ≠ B]], es subconjunto <b>propio</b> ([[A ⊂ B]]).</div>
<p>El <b>conjunto universal</b> [[U]] contiene todos los elementos que se estudian. El <b>complemento</b> [[A']] son los elementos de U que no están en A: [[n(A') = n(U) - n(A)]].</p>
<div class="def">Un conjunto con [[n]] elementos tiene [[2^n]] subconjuntos (incluyendo [[∅]] y el propio conjunto) y [[2^n - 1]] subconjuntos propios.</div>
<div class="ex">[[{a, b}]] tiene 4 subconjuntos: [[∅, {a}, {b}, {a, b}]].</div>
<div class="tip">💡 En probabilidad, [[U]] es el espacio muestral y el complemento de un evento es “que no ocurra”.</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) { const n = ri(2, 7), prop = Math.random() < 0.4; return numQ(`¿Cuántos subconjuntos ${prop ? '<b>propios</b> ' : ''}tiene un conjunto de ${n} elementos?`, 2 ** n - (prop ? 1 : 0), `${M(`2^${n}${prop ? ' - 1' : ''} = ${2 ** n - (prop ? 1 : 0)}`)}.`, 'Número de subconjuntos = 2ⁿ.', { label: '=' }); }
          if (k === 1) { const U = Array.from({ length: ri(8, 12) }, (_, i) => i + 1), A = randSubset(U, ri(2, 6)); return numQ(`Si ${M('U = ' + setStr(U))} y ${M('A = ' + setStr(A))}, ¿cuántos elementos tiene ${M("A'")}?`, U.length - A.length, `${M(`n(A') = ${U.length} - ${A.length} = ${U.length - A.length}`)}.`, "n(A') = n(U) − n(A)", { label: "n(A') =" }); }
          const B = randSubset([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 6), sub = Math.random() < 0.5, A = randSubset(B, 3);
          if (!sub) A[0] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((x) => !B.includes(x));
          A.sort((x, y) => x - y);
          return choiceQ(`¿Es ${M('A = ' + setStr(A))} subconjunto de ${M('B = ' + setStr(B))}?`, sub ? 'Sí, A ⊆ B' : 'No', ['Sí, A ⊆ B', 'No'], sub ? 'Todos los elementos de A están en B.' : 'Hay un elemento de A que no está en B.', 'Revisa si cada elemento de A está en B.');
        },
      },
      {
        title: 'Operaciones y diagramas de Venn',
        theory: `
<table class="tbl"><tr><th>Operación</th><th>Notación</th><th>Elementos</th></tr>
<tr><td>Unión</td><td>[[A ∪ B]]</td><td>están en A <b>o</b> en B (o en ambos)</td></tr>
<tr><td>Intersección</td><td>[[A ∩ B]]</td><td>están en A <b>y</b> en B</td></tr>
<tr><td>Diferencia</td><td>[[A - B]]</td><td>están en A pero <b>no</b> en B</td></tr>
<tr><td>Complemento</td><td>[[A']]</td><td>están en U pero no en A</td></tr></table>
<div class="def"><b>Principio de inclusión-exclusión:</b> [[n(A ∪ B) = n(A) + n(B) - n(A ∩ B)]]</div>
<div class="ex">En un grupo de 40, a 25 les gusta el fútbol, a 18 el básquet y a 10 ambos. Solo fútbol: [[25 - 10 = 15]]; al menos uno: [[25 + 18 - 10 = 33]]; ninguno: [[40 - 33 = 7]].</div>
<div class="tip">💡 En un diagrama de Venn, llena primero la intersección y luego el resto de cada región.</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], A = randSubset(U, ri(4, 7)), B = randSubset(U, ri(4, 7));
            const op = pick([['A ∪ B', [...new Set([...A, ...B])]], ['A ∩ B', A.filter((x) => B.includes(x))], ['A - B', A.filter((x) => !B.includes(x))], ['B - A', B.filter((x) => !A.includes(x))]]);
            return numQ(`Si ${M('A = ' + setStr(A))} y ${M('B = ' + setStr(B))}, ¿cuántos elementos tiene ${M(op[0])}?`, op[1].length, `${M(op[0] + ' = ' + setStr(op[1].sort((x, y) => x - y)))} → ${op[1].length} elementos.`, 'Escribe el conjunto resultante y cuenta.', { label: 'n =' });
          }
          const n = ri(30, 60), both = ri(3, 12), a = both + ri(5, 15), b = both + ri(5, 15), neither = n - (a + b - both);
          if (neither < 0) return this.gen();
          const ask = pick([['solo a la primera actividad', a - both], ['a ninguna de las dos', neither], ['al menos a una', a + b - both], ['solo a la segunda actividad', b - both]]);
          return numQ(`En un grupo de ${n} alumnos, ${a} practican natación, ${b} practican atletismo y ${both} practican ambas. ¿Cuántos se dedican <b>${ask[0]}</b>? (primera = natación, segunda = atletismo)`, ask[1], `Intersección ${both}; solo natación ${a - both}; solo atletismo ${b - both}; ninguna ${neither}. Respuesta: <b>${ask[1]}</b>.`, 'Dibuja el diagrama de Venn empezando por la intersección.', { label: '=' });
        },
      },
      {
        title: 'Leyes de De Morgan',
        theory: `
<div class="def">[[(A ∪ B)' = A' ∩ B']] · [[(A ∩ B)' = A' ∪ B']]</div>
<p>En palabras: “no (A o B)” es lo mismo que “no A y no B”; “no (A y B)” es lo mismo que “no A o no B”.</p>
<div class="ex">U = alumnos; A = usan lentes; B = usan reloj. [[(A ∪ B)']] = los que no usan ni lentes ni reloj = [[A' ∩ B']].</div>
<div class="def">Consecuencias útiles: [[n((A ∪ B)') = n(U) - n(A ∪ B)]] y [[n(A' ∪ B') = n(U) - n(A ∩ B)]]</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const pool = [["(A ∪ B)'", "A' ∩ B'", ["A' ∪ B'", 'A ∩ B', "(A ∩ B)'"]], ["(A ∩ B)'", "A' ∪ B'", ["A' ∩ B'", 'A ∪ B', "(A ∪ B)'"]]];
            const [e, a, ds] = pick(pool);
            return choiceQ(`Según las leyes de De Morgan, ${M(e)} es igual a:`, a, ds, `${M(e + ' = ' + a)}.`, 'El complemento cambia ∪ por ∩ (y viceversa) y complementa cada conjunto.', true);
          }
          const nU = ri(30, 80), nA = ri(8, 25), nB = ri(8, 25), nAB = ri(2, Math.min(nA, nB) - 1), union = nA + nB - nAB, which = Math.random() < 0.5;
          return numQ(`Si ${M(`n(U) = ${nU}`)}, ${M(`n(A) = ${nA}`)}, ${M(`n(B) = ${nB}`)} y ${M(`n(A ∩ B) = ${nAB}`)}, calcula ${M(which ? "n(A' ∩ B')" : "n(A' ∪ B')")}.`, which ? nU - union : nU - nAB, which ? `${M("A' ∩ B' = (A ∪ B)'")}; ${M(`n(A ∪ B) = ${union}`)} → ${M(`${nU} - ${union} = ${nU - union}`)}.` : `${M("A' ∪ B' = (A ∩ B)'")} → ${M(`${nU} - ${nAB} = ${nU - nAB}`)}.`, 'Usa De Morgan para convertirlo en el complemento de una unión o intersección.', { label: 'n =' });
        },
      },
    ],
  },
  /* ================= U3 ================= */
  {
    title: 'Técnicas de conteo', icon: '🔢', color: '#00b4d8', color2: '#4361ee',
    intro: '¿De cuántas formas…? Contar sin hacer listas interminables es clave para calcular probabilidades.',
    topics: [
      {
        title: 'Principios de suma y multiplicación',
        theory: `
<div class="def"><b>Principio multiplicativo:</b> si una tarea se hace en etapas sucesivas con [[m]] y [[n]] opciones, hay [[m * n]] formas en total.</div>
<div class="ex">3 playeras, 4 pantalones y 2 pares de tenis: [[3 * 4 * 2 = 24]] combinaciones de ropa.</div>
<div class="def"><b>Principio aditivo:</b> si se elige <b>una</b> opción entre grupos que no se traslapan, con [[m]] y [[n]] opciones, hay [[m + n]] formas.</div>
<div class="ex">Elegir un libro entre 5 novelas o 7 cómics: [[5 + 7 = 12]] opciones.</div>
<div class="tip">💡 “y” (etapas) → multiplica · “o” (alternativas excluyentes) → suma. Un diagrama de árbol ayuda a visualizar.</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) { const a = ri(2, 6), b = ri(2, 6), c = ri(2, 5); return numQ(`Tienes ${a} playeras, ${b} pantalones y ${c} pares de tenis. ¿Cuántos atuendos distintos puedes formar?`, a * b * c, `${M(`${a} * ${b} * ${c} = ${a * b * c}`)}.`, 'Principio multiplicativo.', { label: 'atuendos =' }); }
          if (k === 1) { const a = ri(3, 12), b = ri(3, 12); return numQ(`Para tu tarea puedes elegir <b>uno</b> de ${a} libros de historia o <b>uno</b> de ${b} documentales. ¿Cuántas opciones tienes?`, a + b, `Son alternativas excluyentes: ${M(`${a} + ${b} = ${a + b}`)}.`, 'Principio aditivo.', { label: 'opciones =' }); }
          const L = ri(2, 3), D = ri(2, 4), val = 26 ** L * 10 ** D;
          return numQ(`Una placa tiene ${L} letras (de 26) seguidas de ${D} dígitos (0 a 9), y se pueden repetir. ¿Cuántas placas distintas hay?`, val, `${M(`26^${L} * 10^${D} = ${val}`)}.`, 'Multiplica las opciones de cada posición.', { label: 'placas =' });
        },
      },
      {
        title: 'Factorial y permutaciones sin repetición',
        theory: `
<div class="def"><b>Factorial:</b> [[n! = n(n - 1)(n - 2) * ... * 2 * 1]], con [[0! = 1]]. Ejemplo: [[5! = 120]].</div>
<p>Una <b>permutación</b> es un arreglo en el que <b>importa el orden</b>.</p>
<div class="def">Ordenar [[n]] objetos distintos: [[n!]] formas.<br>Ordenar [[r]] de [[n]] objetos: [[P(n, r) = n!/(n - r)!]]</div>
<div class="ex">De 10 corredores, ¿de cuántas formas se reparten oro, plata y bronce? [[P(10, 3) = 10 * 9 * 8 = 720]].</div>
<div class="tip">💡 La calculadora de la plataforma tiene la tecla <b>n!</b>.</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) { const n = ri(3, 8); return numQ(`¿De cuántas formas se pueden sentar ${n} personas en una fila de ${n} sillas?`, fact(n), `${M(`${n}! = ${fact(n)}`)}.`, 'Ordenar n objetos distintos: n!', { label: 'formas =' }); }
          const n = ri(5, 12), r = ri(2, 4);
          if (k === 1) return numQ(`Calcula ${M(`P(${n}, ${r})`)}.`, nPr(n, r), `${M(`${n}!/${n - r}! = ${nPr(n, r)}`)}.`, 'P(n, r) = n!/(n − r)!', { label: 'P =' });
          return numQ(`En un concurso participan ${n} alumnos. ¿De cuántas formas se pueden asignar ${r === 2 ? '1.º y 2.º lugar' : r === 3 ? '1.º, 2.º y 3.º lugar' : '4 lugares distintos'}?`, nPr(n, r), `Importa el orden: ${M(`P(${n}, ${r}) = ${nPr(n, r)}`)}.`, 'Importa el orden → permutación.', { label: 'formas =' });
        },
      },
      {
        title: 'Combinaciones sin repetición',
        theory: `
<p>Una <b>combinación</b> es una selección en la que <b>no importa el orden</b>.</p>
<div class="def">[[C(n, r) = n!/(r!(n - r)!)]]</div>
<div class="ex">Elegir un comité de 3 personas entre 8: [[C(8, 3) = 8!/(3! * 5!) = 56]].</div>
<table class="tbl"><tr><th>¿Importa el orden?</th><th>Técnica</th><th>Ejemplo</th></tr>
<tr><td>Sí</td><td>Permutación</td><td>presidente, secretario y tesorero</td></tr>
<tr><td>No</td><td>Combinación</td><td>un equipo de 3 integrantes</td></tr></table>
<div class="tip">💡 Propiedad: [[C(n, r) = C(n, n - r)]].</div>`,
        gen() {
          const n = ri(5, 15), r = ri(2, 5);
          if (Math.random() < 0.4) return numQ(`Calcula ${M(`C(${n}, ${r})`)}.`, nCr(n, r), `${M(`${n}!/(${r}! * ${n - r}!) = ${nCr(n, r)}`)}.`, 'C(n, r) = n!/(r!(n − r)!)', { label: 'C =' });
          if (Math.random() < 0.5) return numQ(`¿De cuántas formas se puede elegir un equipo de ${r} alumnos de un grupo de ${n}?`, nCr(n, r), `No importa el orden: ${M(`C(${n}, ${r}) = ${nCr(n, r)}`)}.`, 'No importa el orden → combinación.', { label: 'formas =' });
          const o = Math.random() < 0.5;
          return choiceQ(`Se eligen ${r} de ${n} alumnos para ${o ? 'ocupar cargos distintos (presidente, secretario…)' : 'formar una comisión'}. ¿Qué técnica se usa?`, o ? 'Permutación' : 'Combinación', ['Permutación', 'Combinación', 'Principio aditivo', 'Factorial de n'], `${o ? 'Importa' : 'No importa'} el orden: <b>${o ? 'permutación' : 'combinación'}</b>.`, '¿Cambia el resultado si se reordenan los elegidos?');
        },
      },
      {
        title: 'Conteo con repetición y restricciones',
        theory: `
<div class="def"><b>Con repetición (importa el orden):</b> [[n^r]]. Una contraseña de 4 dígitos: [[10^4 = 10000]].</div>
<div class="def"><b>Permutaciones con elementos repetidos:</b> [[n!/(a! b! ...)]], donde [[a, b, ...]] son las veces que se repite cada elemento.</div>
<div class="ex">Palabras con las letras de CASA: 4 letras, la A se repite 2 veces → [[4!/2! = 12]].</div>
<h4>Restricciones</h4>
<ul><li><b>Dos personas siempre juntas:</b> se tratan como un bloque: [[2 * (n - 1)!]].</li>
<li><b>Posición fija:</b> se fija ese lugar y se ordena el resto.</li></ul>
<div class="ex">5 amigos en fila, Ana y Luis juntos: [[2 * 4! = 48]].</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) { const d = ri(3, 6), base = pick([[10, 'dígitos'], [2, 'bits (0 o 1)'], [26, 'letras']]); return numQ(`¿Cuántos códigos de ${d} ${base[1]} se pueden formar si se permite repetir?`, base[0] ** d, `${M(`${base[0]}^${d} = ${base[0] ** d}`)}.`, 'Con repetición: nʳ.', { label: 'códigos =' }); }
          if (k === 1) {
            const w = pick(['CASA', 'PAPA', 'MAMA', 'OSO', 'SALSA', 'BANANA', 'TOMATE', 'CERRO', 'ANANA', 'PAPEL']);
            const cnt = {}; [...w].forEach((c) => { cnt[c] = (cnt[c] || 0) + 1; });
            const v = fact(w.length) / Object.values(cnt).reduce((p, x) => p * fact(x), 1);
            const rep = Object.entries(cnt).filter(([, x]) => x > 1).map(([c, x]) => `${c}: ${x}`).join(', ');
            return numQ(`¿Cuántos arreglos distintos se pueden formar con <b>todas</b> las letras de la palabra <b>${w}</b>?`, v, `${w.length} letras; repetidas (${rep || 'ninguna'}): ${M(`${w.length}!/(${Object.values(cnt).filter((x) => x > 1).map((x) => x + '!').join(' * ') || '1'}) = ${v}`)}.`, 'n! dividido entre el factorial de cada repetición.', { label: 'arreglos =' });
          }
          const n = ri(4, 8);
          return numQ(`¿De cuántas formas se pueden formar ${n} amigos en una fila si dos de ellos <b>siempre deben estar juntos</b>?`, 2 * fact(n - 1), `Bloque de 2 + ${n - 2} personas = ${n - 1} elementos: ${M(`2 * ${n - 1}! = ${2 * fact(n - 1)}`)}.`, 'Trata a los dos como un bloque (que puede ordenarse de 2 formas).', { label: 'formas =' });
        },
      },
    ],
  },
  /* ================= U4 ================= */
  {
    title: 'Probabilidad y relaciones entre eventos', icon: '🎯', color: '#ff6b00', color2: '#ffd000',
    intro: 'Calcularemos probabilidades de eventos combinados, condicionados y en varias etapas.',
    topics: [
      {
        title: 'Reglas básicas de probabilidad',
        theory: `
<ul><li>[[0 ≤ P(A) ≤ 1]] · [[P(S) = 1]] · [[P(∅) = 0]]</li>
<li><b>Complemento:</b> [[P(A') = 1 - P(A)]]</li>
<li><b>Regla de la suma:</b> [[P(A ∪ B) = P(A) + P(B) - P(A ∩ B)]]</li>
<li>Si A y B son <b>mutuamente excluyentes</b> (no pueden ocurrir juntos): [[P(A ∪ B) = P(A) + P(B)]]</li></ul>
<div class="ex">Baraja de 52 cartas: [[P(as o corazón) = 4/52 + 13/52 - 1/52 = 16/52 = 4/13]].</div>
<div class="tip">💡 “Al menos uno” suele ser más fácil con el complemento: [[P(al menos uno) = 1 - P(ninguno)]].</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) { const p = ri(5, 95) / 100; return numQ(`La probabilidad de que llueva mañana es ${p}. ¿Cuál es la probabilidad de que <b>no</b> llueva?`, round(1 - p), `${M(`P(A') = 1 - ${p} = ${round(1 - p)}`)}.`, "P(A') = 1 − P(A)", { label: 'P =', tol: 0.001 }); }
          if (k === 1) { const pa = ri(20, 60) / 100, pb = ri(20, 60) / 100, pab = ri(5, Math.floor(Math.min(pa, pb) * 100) - 1) / 100, v = round(pa + pb - pab); return numQ(`Si ${M(`P(A) = ${pa}`)}, ${M(`P(B) = ${pb}`)} y ${M(`P(A ∩ B) = ${pab}`)}, calcula ${M('P(A ∪ B)')}.`, v, `${M(`${pa} + ${pb} - ${pab} = ${v}`)}.`, 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', { label: 'P =', tol: 0.001 }); }
          const r = ri(2, 9), a = ri(2, 9), v = ri(2, 9), n = r + a + v, two = Math.random() < 0.5;
          return numQ(`Una bolsa tiene ${r} canicas rojas, ${a} azules y ${v} verdes. Si sacas una al azar, ¿cuál es la probabilidad de que sea ${two ? 'roja <b>o</b> verde' : '<b>no</b> azul'}? (fracción)`, (r + v) / n, `${M(`P = (${r} + ${v})/${n} = ${fr(r + v, n)}`)}.`, 'Casos favorables entre casos totales.', { label: 'P =' });
        },
      },
      {
        title: 'Probabilidad condicionada',
        theory: `
<p>La probabilidad de A <b>sabiendo que ya ocurrió</b> B es:</p>
<div class="def">[[P(A | B) = P(A ∩ B)/P(B)]], con [[P(B) > 0]]</div>
<p>Con una <b>tabla de contingencia</b>, se restringe el total a la fila o columna de B:</p>
<table class="tbl"><tr><th></th><th>Aprobó</th><th>Reprobó</th><th>Total</th></tr>
<tr><td>Estudió</td><td>40</td><td>10</td><td>50</td></tr><tr><td>No estudió</td><td>15</td><td>35</td><td>50</td></tr>
<tr><td>Total</td><td>55</td><td>45</td><td>100</td></tr></table>
<div class="ex">[[P(aprobó | estudió) = 40/50 = 0.8]] · [[P(estudió | aprobó) = 40/55 ≈ 0.73]]</div>
<div class="tip">⚠️ [[P(A | B)]] y [[P(B | A)]] generalmente son distintas.</div>`,
        gen() {
          if (Math.random() < 0.65) {
            const a = ri(5, 40), b = ri(5, 40), c = ri(5, 40), d = ri(5, 40);
            const table = `<table class="tbl"><tr><th></th><th>Practica deporte</th><th>No practica</th></tr><tr><td><b>Mujeres</b></td><td>${a}</td><td>${b}</td></tr><tr><td><b>Hombres</b></td><td>${c}</td><td>${d}</td></tr></table>`;
            const q = pick([['practique deporte, sabiendo que es mujer', a, a + b], ['practique deporte, sabiendo que es hombre', c, c + d], ['sea mujer, sabiendo que practica deporte', a, a + c], ['sea hombre, sabiendo que no practica deporte', d, b + d]]);
            return numQ(`Encuesta a alumnos:${table}Si se elige un alumno al azar, ¿cuál es la probabilidad de que ${q[0]}? (fracción)`, q[1] / q[2], `${M(`P = ${q[1]}/${q[2]}`)}${fr(q[1], q[2]) !== `${q[1]}/${q[2]}` ? ' = ' + M(fr(q[1], q[2])) : ''}.`, 'Restringe el total a la fila o columna de la condición.', { label: 'P =' });
          }
          const pb = ri(30, 80) / 100, pab = ri(5, Math.floor(pb * 100) - 5) / 100, v = round(pab / pb, 4);
          return numQ(`Si ${M(`P(A ∩ B) = ${pab}`)} y ${M(`P(B) = ${pb}`)}, calcula ${M('P(A | B)')} (4 decimales).`, v, `${M(`${pab}/${pb} ≈ ${v}`)}.`, 'P(A | B) = P(A ∩ B)/P(B)', { label: 'P =', tol: 0.001 });
        },
      },
      {
        title: 'Eventos independientes y dependientes',
        theory: `
<div class="def">A y B son <b>independientes</b> si la ocurrencia de uno no cambia la probabilidad del otro: [[P(A | B) = P(A)]], o bien [[P(A ∩ B) = P(A) * P(B)]].</div>
<ul><li><b>Con reemplazo</b> (se regresa el objeto): extracciones independientes.</li>
<li><b>Sin reemplazo:</b> dependientes; la segunda probabilidad cambia.</li></ul>
<div class="ex">Bolsa con 5 rojas y 3 azules. Dos rojas <b>con</b> reemplazo: [[5/8 * 5/8 = 25/64]]. <b>Sin</b> reemplazo: [[5/8 * 4/7 = 20/56 = 5/14]].</div>
<div class="ex">Lanzar una moneda y un dado: [[P(águila y 6) = 1/2 * 1/6 = 1/12]] (independientes).</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) { const r = ri(2, 8), b = ri(2, 8), n = r + b, rep = Math.random() < 0.5, v = rep ? (r * r) / (n * n) : (r * (r - 1)) / (n * (n - 1)); return numQ(`Una caja tiene ${r} fichas rojas y ${b} blancas. Se sacan dos <b>${rep ? 'con' : 'sin'} reemplazo</b>. ¿Cuál es la probabilidad de que ambas sean rojas? (fracción)`, v, rep ? `${M(`${r}/${n} * ${r}/${n} = ${fr(r * r, n * n)}`)}.` : `${M(`${r}/${n} * ${r - 1}/${n - 1} = ${fr(r * (r - 1), n * (n - 1))}`)}.`, rep ? 'Con reemplazo la probabilidad no cambia.' : 'Sin reemplazo, en la segunda extracción hay una roja y una ficha menos.', { label: 'P =' }); }
          if (k === 1) { const pa = ri(1, 9) / 10, pb = ri(1, 9) / 10, v = round(pa * pb, 4); return numQ(`A y B son independientes con ${M(`P(A) = ${pa}`)} y ${M(`P(B) = ${pb}`)}. Calcula ${M('P(A ∩ B)')}.`, v, `${M(`${pa} * ${pb} = ${v}`)}.`, 'Si son independientes, P(A ∩ B) = P(A)·P(B).', { label: 'P =', tol: 0.0005 }); }
          const pa = ri(2, 8) / 10, pb = ri(2, 8) / 10, ind = Math.random() < 0.5, pab = ind ? round(pa * pb, 4) : round(pa * pb + pick([0.05, -0.03, 0.08]), 4);
          return choiceQ(`Si ${M(`P(A) = ${pa}`)}, ${M(`P(B) = ${pb}`)} y ${M(`P(A ∩ B) = ${pab}`)}, ¿A y B son independientes?`, ind ? 'Sí, son independientes' : 'No, son dependientes', ['Sí, son independientes', 'No, son dependientes'], `${M(`P(A) * P(B) = ${round(pa * pb, 4)}`)} ${ind ? '=' : '≠'} ${pab}.`, 'Compara P(A)·P(B) con P(A ∩ B).');
        },
      },
      {
        title: 'Árboles de probabilidad y probabilidad total',
        theory: `
<p>Un <b>diagrama de árbol</b> organiza experimentos en etapas. Se <b>multiplica</b> a lo largo de cada rama y se <b>suman</b> las ramas que llevan al mismo resultado.</p>
<div class="def"><b>Probabilidad total:</b> si [[B_1, B_2, ...]] cubren todos los casos sin traslaparse:<br>[[P(A) = P(B_1)P(A | B_1) + P(B_2)P(A | B_2) + ...]]</div>
<div class="ex">La máquina M1 produce el 60% de las piezas (3% defectuosas) y M2 el 40% (5% defectuosas).<br>[[P(D) = 0.6(0.03) + 0.4(0.05) = 0.018 + 0.02 = 0.038]]</div>
<div class="def"><b>Teorema de Bayes</b> (probabilidad “inversa”): [[P(B_1 | A) = P(B_1)P(A | B_1)/P(A)]]<br>En el ejemplo: [[P(M1 | D) = 0.018/0.038 ≈ 0.474]].</div>`,
        gen() {
          const p1 = ri(3, 7) / 10, p2 = round(1 - p1, 1), d1 = ri(1, 8) / 100, d2 = ri(1, 8) / 100, total = round(p1 * d1 + p2 * d2, 4);
          if (Math.random() < 0.65) return numQ(`La máquina A fabrica el ${p1 * 100}% de las piezas de una fábrica y la máquina B el ${round(p2 * 100)}%. El ${d1 * 100}% de las piezas de A y el ${round(d2 * 100)}% de las de B son defectuosas. ¿Cuál es la probabilidad de que una pieza al azar sea defectuosa? (4 decimales)`, total, `${M(`${p1}(${d1}) + ${p2}(${d2}) = ${total}`)}.`, 'Multiplica en cada rama y suma las ramas “defectuosa”.', { label: 'P =', tol: 0.0006 });
          const v = round((p1 * d1) / total, 3);
          return numQ(`La máquina A fabrica el ${p1 * 100}% de las piezas y B el ${round(p2 * 100)}%. Son defectuosas el ${d1 * 100}% de A y el ${round(d2 * 100)}% de B. Si una pieza resultó defectuosa, ¿cuál es la probabilidad de que venga de A? (3 decimales)`, v, `${M(`P(D) = ${total}`)}; ${M(`P(A | D) = ${round(p1 * d1, 4)}/${total} ≈ ${v}`)}.`, 'Bayes: rama de A entre la probabilidad total de defectuosa.', { label: 'P =', tol: 0.003 });
        },
      },
    ],
  },
  /* ================= U5 ================= */
  {
    title: 'Datos, población y muestreo', icon: '📋', color: '#06d6a0', color2: '#118ab2',
    intro: 'Antes de analizar datos hay que obtenerlos bien: ¿a quién preguntar, qué preguntar y de dónde sacar la información?',
    topics: [
      {
        title: 'Población, muestra y variables estadísticas',
        theory: `
<ul><li><b>Población:</b> conjunto completo de elementos que se quiere estudiar.</li><li><b>Muestra:</b> parte de la población que realmente se observa.</li>
<li><b>Censo:</b> estudio de toda la población.</li><li><b>Variable:</b> característica que se mide u observa.</li></ul>
<table class="tbl"><tr><th>Tipo de variable</th><th>Descripción</th><th>Ejemplo</th></tr>
<tr><td>Cualitativa nominal</td><td>categorías sin orden</td><td>color favorito, género musical</td></tr>
<tr><td>Cualitativa ordinal</td><td>categorías con orden</td><td>nivel de satisfacción, talla S-M-L</td></tr>
<tr><td>Cuantitativa discreta</td><td>números que se cuentan</td><td>número de hermanos</td></tr>
<tr><td>Cuantitativa continua</td><td>números que se miden</td><td>estatura, tiempo, peso</td></tr></table>`,
        gen() {
          if (Math.random() < 0.7) {
            const pool = [['Color de ojos', 'Cualitativa nominal'], ['Deporte favorito', 'Cualitativa nominal'], ['Nivel de satisfacción (malo, regular, bueno, excelente)', 'Cualitativa ordinal'], ['Grado escolar', 'Cualitativa ordinal'], ['Número de mascotas en casa', 'Cuantitativa discreta'], ['Número de materias reprobadas', 'Cuantitativa discreta'], ['Estatura en metros', 'Cuantitativa continua'], ['Tiempo para llegar a la escuela', 'Cuantitativa continua'], ['Temperatura corporal', 'Cuantitativa continua'], ['Lugar obtenido en una carrera (1.º, 2.º, 3.º)', 'Cualitativa ordinal']];
            const [v, t] = pick(pool);
            return choiceQ(`¿Qué tipo de variable es: <b>“${v}”</b>?`, t, ['Cualitativa nominal', 'Cualitativa ordinal', 'Cuantitativa discreta', 'Cuantitativa continua'], `“${v}” es una variable <b>${t.toLowerCase()}</b>.`, '¿Es número o categoría? ¿Se cuenta o se mide? ¿Tiene orden?');
          }
          const N = ri(5, 30) * 100, n = ri(5, 20) * 10;
          return choiceQ(`Para conocer la opinión de los ${N} alumnos de una escuela se encuestó a ${n} de ellos. ¿Qué son los ${n} alumnos encuestados?`, 'La muestra', ['La población', 'La muestra', 'Una variable', 'Un censo'], `Los ${N} alumnos son la población y los ${n} encuestados son <b>la muestra</b>.`, 'La parte que realmente se observa es…');
        },
      },
      {
        title: 'Recolección de datos y diseño de instrumentos',
        theory: `
<p>Métodos de recolección: <b>encuesta</b> (cuestionario), <b>entrevista</b> (conversación guiada), <b>observación</b> y <b>experimento</b>.</p>
<h4>Diseño de un buen cuestionario</h4>
<ul><li>Preguntas <b>claras, breves y neutrales</b> (sin inducir la respuesta).</li>
<li><b>Cerradas</b> (opciones fijas, fáciles de analizar) o <b>abiertas</b> (respuesta libre, más información pero difíciles de analizar).</li>
<li>Escalas como la de <b>Likert</b>: “totalmente en desacuerdo … totalmente de acuerdo”.</li>
<li>Opciones que no se traslapen y cubran todos los casos.</li>
<li>Hacer una <b>prueba piloto</b> antes de aplicarlo.</li></ul>
<div class="ex">❌ Pregunta sesgada: “¿Verdad que la comida de la cafetería es mala?”<br>✔ Neutral: “¿Cómo calificas la comida de la cafetería? (1 a 5)”</div>`,
        gen() {
          const pool = [
            ['¿Cuál de estas preguntas está <b>sesgada</b>?', '¿No crees que deberíamos tener más vacaciones?', ['¿Cuántas horas duermes al día?', '¿Cuál es tu materia favorita?', '¿Cuántos hermanos tienes?']],
            ['Una escala “totalmente en desacuerdo – en desacuerdo – neutral – de acuerdo – totalmente de acuerdo” se llama…', 'Escala de Likert', ['Escala nominal', 'Pregunta abierta', 'Histograma']],
            ['¿Qué ventaja tienen las preguntas <b>cerradas</b>?', 'Son fáciles de contar y analizar', ['Dan respuestas más largas', 'No necesitan opciones', 'Siempre evitan el sesgo']],
            ['Aplicar el cuestionario a pocas personas antes del estudio para detectar errores se llama…', 'Prueba piloto', ['Censo', 'Muestreo sistemático', 'Entrevista']],
            ['Registrar cuántos autos pasan por una esquina sin hacer preguntas es un método de…', 'Observación', ['Encuesta', 'Entrevista', 'Experimento']],
            ['Las opciones de edad “10–15, 15–20, 20–25” tienen un problema porque…', 'Se traslapan (15 y 20 están en dos opciones)', ['Son demasiado pocas', 'No tienen orden', 'Son preguntas abiertas']],
          ];
          const [q, a, ds] = pick(pool);
          return choiceQ(q, a, ds, `<b>${a}</b>.`, 'Revisa las recomendaciones para diseñar instrumentos.');
        },
      },
      {
        title: 'Fuentes primarias, secundarias y terciarias',
        theory: `
<table class="tbl"><tr><th>Fuente</th><th>Qué es</th><th>Ejemplos</th></tr>
<tr><td><b>Primaria</b></td><td>Información <b>original</b>, obtenida directamente</td><td>tu propia encuesta, un experimento, datos originales de un censo, una entrevista, un diario personal</td></tr>
<tr><td><b>Secundaria</b></td><td><b>Analiza o interpreta</b> fuentes primarias</td><td>artículos de análisis, libros de texto, reportajes, reseñas</td></tr>
<tr><td><b>Terciaria</b></td><td><b>Organiza o resume</b> fuentes primarias y secundarias para localizarlas</td><td>enciclopedias, índices, catálogos, bibliografías, directorios</td></tr></table>
<div class="tip">💡 Verifica siempre la confiabilidad: autor, fecha, institución y si cita sus datos.</div>`,
        gen() {
          const pool = [['Los datos que obtuviste al encuestar a tus compañeros', 'Primaria'], ['Un experimento que realizaste en el laboratorio', 'Primaria'], ['Una entrevista que hiciste a un médico', 'Primaria'], ['Un artículo periodístico que analiza los resultados de un censo', 'Secundaria'], ['Un libro de texto de estadística', 'Secundaria'], ['Una reseña crítica de una investigación', 'Secundaria'], ['Una enciclopedia', 'Terciaria'], ['Un catálogo de biblioteca', 'Terciaria'], ['Una bibliografía de artículos sobre salud', 'Terciaria']];
          const [f, t] = pick(pool);
          return choiceQ(`¿Qué tipo de fuente es: <b>“${f}”</b>?`, t, ['Primaria', 'Secundaria', 'Terciaria'], `Es una fuente <b>${t.toLowerCase()}</b>.`, 'Primaria = original; secundaria = la analiza; terciaria = la organiza.');
        },
      },
      {
        title: 'Muestreo aleatorio simple y sistemático',
        theory: `
<ul><li><b>Muestreo aleatorio simple:</b> cada elemento tiene la <b>misma probabilidad</b> de ser elegido ([[n/N]]). Se usa una tómbola o números aleatorios.</li>
<li><b>Muestreo sistemático:</b> se calcula el <b>intervalo</b> [[k = N/n]], se elige al azar un inicio [[r]] entre 1 y [[k]], y se toman los elementos [[r, r + k, r + 2k, ...]]</li></ul>
<div class="ex">Población de 600 alumnos y muestra de 30: [[k = 600/30 = 20]]. Si el inicio es 7: alumnos 7, 27, 47, 67…</div>
<div class="def">El elemento número [[j]] de la muestra sistemática es [[r + (j - 1)k]].</div>
<div class="tip">⚠️ Una muestra no aleatoria (solo tus amigos, solo voluntarios) puede estar <b>sesgada</b>.</div>`,
        gen() {
          const n = ri(2, 10) * 10, k = ri(5, 30), N = n * k, r = ri(1, k), t = ri(0, 2);
          if (t === 0) return numQ(`Se quiere una muestra sistemática de ${n} elementos de una población de ${N}. ¿Cuál es el intervalo de selección ${M('k')}?`, k, `${M(`k = ${N}/${n} = ${k}`)}.`, 'k = N / n', { label: 'k =' });
          if (t === 1) { const j = ri(3, 10); return numQ(`En un muestreo sistemático con ${M(`k = ${k}`)} e inicio ${M(`r = ${r}`)}, ¿qué número tiene el elemento <b>${j}</b> de la muestra?`, r + (j - 1) * k, `${M(`${r} + (${j} - 1)(${k}) = ${r + (j - 1) * k}`)}.`, 'r + (j − 1)k', { label: '#' }); }
          const pool = [['Se numeran los alumnos y se sacan 40 números de una tómbola', 'Aleatorio simple'], [`De una lista se elige al azar el alumno ${r} y luego uno de cada ${k}`, 'Sistemático'], ['Se encuesta solo a los alumnos que quieren participar', 'No aleatorio (voluntarios)'], ['Se usan números aleatorios de la calculadora para elegir a los participantes', 'Aleatorio simple']];
          const [d, a] = pick(pool);
          return choiceQ(`¿Qué tipo de muestreo es? <b>“${d}”</b>`, a, ['Aleatorio simple', 'Sistemático', 'No aleatorio (voluntarios)'], `Es muestreo <b>${a.toLowerCase()}</b>.`, '¿Se usa un intervalo fijo? ¿Todos tienen la misma probabilidad?');
        },
      },
    ],
  },
  /* ================= U6 ================= */
  {
    title: 'Descripción e interpretación de datos', icon: '📊', color: '#ef476f', color2: '#7209b7',
    intro: 'Tablas, gráficas y medidas resumen nos permiten contar la historia que esconden los datos.',
    topics: [
      {
        title: 'Tablas de frecuencia y datos agrupados',
        theory: `
<table class="tbl"><tr><th>Columna</th><th>Significado</th></tr>
<tr><td>[[f]]</td><td>frecuencia absoluta</td></tr><tr><td>[[f_r = f/n]]</td><td>frecuencia relativa</td></tr>
<tr><td>[[F]]</td><td>frecuencia acumulada (suma de las frecuencias hasta ese valor)</td></tr></table>
<h4>Datos agrupados</h4>
<p>Con muchos datos distintos se agrupan en <b>clases</b> (intervalos):</p>
<ul><li><b>Rango:</b> [[R = máximo - mínimo]]</li><li><b>Número de clases</b> (regla de Sturges): [[k ≈ 1 + 3.322 log n]]</li>
<li><b>Amplitud:</b> [[A = R/k]] (se redondea hacia arriba)</li><li><b>Marca de clase:</b> punto medio del intervalo [[(L_i + L_s)/2]]</li></ul>
<div class="ex">Clase 20–30: marca de clase [[(20 + 30)/2 = 25]].</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 2) { const a = ri(1, 15) * 5, w = pick([4, 5, 6, 10]); return numQ(`¿Cuál es la marca de clase del intervalo ${M(`[${a}, ${a + w})`)}?`, a + w / 2, `${M(`(${a} + ${a + w})/2 = ${a + w / 2}`)}.`, 'Punto medio del intervalo.', { label: 'marca =' }); }
          const data = Array.from({ length: ri(12, 20) }, () => ri(0, 5)), v = ri(0, 5), f = data.filter((x) => x === v).length;
          if (k === 0) return numQ(`Número de hermanos de un grupo: ${data.join(', ')}. ¿Cuál es la frecuencia <b>relativa</b> del valor ${v}? (fracción o decimal)`, f / data.length, `${M(`f = ${f}`)}, ${M(`n = ${data.length}`)} → ${M(`f_r = ${f}/${data.length}`)}.`, 'Cuenta cuántas veces aparece y divide entre el total.', { label: 'f_r =', tol: 0.002 });
          const F = data.filter((x) => x <= v).length;
          return numQ(`Número de hermanos de un grupo: ${data.join(', ')}. ¿Cuál es la frecuencia <b>acumulada</b> hasta el valor ${v} (es decir, cuántos tienen ${v} o menos)?`, F, `Hay <b>${F}</b> datos menores o iguales a ${v}.`, 'Suma las frecuencias de todos los valores hasta ese.', { label: 'F =' });
        },
      },
      {
        title: 'Gráficas, interpretación y tendencias',
        theory: `
<table class="tbl"><tr><th>Gráfica</th><th>Se usa para…</th></tr>
<tr><td>Barras</td><td>comparar categorías (variables cualitativas o discretas)</td></tr>
<tr><td>Circular (pastel)</td><td>mostrar partes de un todo (porcentajes)</td></tr>
<tr><td>Histograma</td><td>datos cuantitativos agrupados en intervalos (barras juntas)</td></tr>
<tr><td>Polígono de frecuencias / línea</td><td>ver la forma de la distribución o la <b>tendencia en el tiempo</b></td></tr>
<tr><td>Dispersión</td><td>relación entre dos variables cuantitativas</td></tr></table>
<div class="def">En una gráfica circular, el ángulo de cada sector es [[(f/n) * 360°]].</div>
<div class="ex">De 40 alumnos, 10 prefieren fútbol: [[(10/40)(360°) = 90°]].</div>
<div class="tip">⚠️ Cuidado con las gráficas engañosas: ejes que no empiezan en cero o escalas desiguales exageran las diferencias.</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const n = pick([20, 30, 36, 40, 60, 72, 90, 120]); let f; do { f = ri(1, n - 1); } while (((f * 360) / n) % 1 !== 0);
            return numQ(`En una encuesta a ${n} personas, ${f} eligieron la opción A. ¿Qué ángulo le corresponde en una gráfica circular?`, (f * 360) / n, `${M(`(${f}/${n}) * 360° = ${(f * 360) / n}°`)}.`, 'Ángulo = (f/n)·360°', { label: 'grados =' });
          }
          const pool = [['la evolución de la temperatura durante un año', 'Gráfica de línea'], ['qué porcentaje del presupuesto se gasta en cada rubro', 'Gráfica circular'], ['las estaturas de 200 alumnos agrupadas en intervalos', 'Histograma'], ['el número de alumnos por deporte favorito', 'Gráfica de barras'], ['la relación entre horas de estudio y calificación', 'Gráfica de dispersión']];
          const [s, a] = pick(pool);
          return choiceQ(`¿Qué gráfica es más adecuada para mostrar <b>${s}</b>?`, a, pool.map((p) => p[1]), `La más adecuada es la <b>${a.toLowerCase()}</b>.`, 'Revisa la tabla de usos de cada gráfica.');
        },
      },
      {
        title: 'Medidas de tendencia central',
        theory: `
<ul><li><b>Media</b> (promedio): [[x̄ = (suma de los datos)/n]]</li>
<li><b>Mediana:</b> el dato central de los datos <b>ordenados</b>. Si [[n]] es par, el promedio de los dos centrales.</li>
<li><b>Moda:</b> el dato que más se repite (puede haber más de una o ninguna).</li></ul>
<div class="ex">Datos: 4, 7, 7, 8, 10, 12. Media [[48/6 = 8]]; mediana [[(7 + 8)/2 = 7.5]]; moda 7.</div>
<div class="tip">💡 La media se ve afectada por valores extremos; la mediana no. Por eso los salarios suelen describirse con la mediana.</div>`,
        gen() {
          const n = ri(5, 9), t = ri(0, 2);
          let data = Array.from({ length: n }, () => ri(1, 20));
          if (t === 2) { const m = ri(1, 20); data = [m, m, m, ...shuffle(Array.from({ length: 20 }, (_, i) => i + 1).filter((x) => x !== m)).slice(0, n - 3)]; }
          const s = shuffle(data);
          if (t === 0) { const v = round(mean(s)); return numQ(`Calcula la <b>media</b> de: ${s.join(', ')}. (2 decimales si hace falta)`, v, `${M(`x̄ = ${s.reduce((a, b) => a + b, 0)}/${n} ≈ ${v}`)}.`, 'Suma y divide entre el número de datos.', { label: 'x̄ =', tol: 0.011 }); }
          if (t === 1) return numQ(`Calcula la <b>mediana</b> de: ${s.join(', ')}.`, median(s), `Ordenados: ${s.slice().sort((a, b) => a - b).join(', ')} → mediana <b>${median(s)}</b>.`, 'Ordena los datos y busca el central.', { label: 'Mediana =' });
          const counts = {}; s.forEach((x) => { counts[x] = (counts[x] || 0) + 1; });
          const mode = +Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
          return numQ(`Encuentra la <b>moda</b> de: ${s.join(', ')}.`, mode, `El ${mode} aparece ${counts[mode]} veces.`, 'El valor que más se repite.', { label: 'Moda =' });
        },
      },
      {
        title: 'Medidas de dispersión y comparación',
        theory: `
<p>Indican qué tan <b>separados</b> están los datos:</p>
<ul><li><b>Rango:</b> [[R = máximo - mínimo]]</li>
<li><b>Varianza</b> (poblacional): [[σ^2 = Σ(x - x̄)^2 / n]]</li>
<li><b>Desviación estándar:</b> [[σ = √(σ^2)]] (en las mismas unidades que los datos)</li>
<li><b>Coeficiente de variación:</b> [[CV = σ/x̄]] (permite comparar grupos con medias distintas)</li></ul>
<div class="ex">Datos 2, 4, 6, 8: [[x̄ = 5]]; desviaciones² 9, 1, 1, 9 → [[σ^2 = 20/4 = 5]], [[σ ≈ 2.24]].</div>
<div class="tip">💡 Si dos grupos tienen la misma media, el de menor desviación estándar es más <b>homogéneo</b> (consistente).</div>`,
        gen() {
          const n = ri(4, 6), data = Array.from({ length: n }, () => ri(1, 20)), m = mean(data), v = data.reduce((s, x) => s + (x - m) ** 2, 0) / n;
          const t = ri(0, 2);
          if (t === 0) return numQ(`Calcula el <b>rango</b> de: ${data.join(', ')}.`, Math.max(...data) - Math.min(...data), `${M(`${Math.max(...data)} - ${Math.min(...data)} = ${Math.max(...data) - Math.min(...data)}`)}.`, 'Máximo − mínimo.', { label: 'R =' });
          if (t === 1) return numQ(`Calcula la <b>desviación estándar poblacional</b> de: ${data.join(', ')}. (2 decimales)`, round(Math.sqrt(v)), `${M(`x̄ = ${round(m)}`)}; ${M(`σ^2 = ${round(v)}`)}; ${M(`σ ≈ ${round(Math.sqrt(v))}`)}.`, 'Promedio de las desviaciones al cuadrado y luego raíz.', { label: 'σ =', tol: 0.02 });
          const mu = ri(60, 80), s1 = ri(2, 6), s2 = s1 + ri(2, 6), first = Math.random() < 0.5;
          return choiceQ(`Dos grupos tienen promedio ${mu}. El grupo A tiene ${M(`σ = ${first ? s1 : s2}`)} y el grupo B ${M(`σ = ${first ? s2 : s1}`)}. ¿Cuál es más homogéneo?`, first ? 'Grupo A' : 'Grupo B', ['Grupo A', 'Grupo B', 'Son igual de homogéneos'], `Menor desviación estándar → <b>${first ? 'grupo A' : 'grupo B'}</b>.`, 'Menor dispersión = más homogéneo.');
        },
      },
    ],
  },
  /* ================= U7 ================= */
  {
    title: 'Relaciones entre variables y distribución normal', icon: '🔔', color: '#3a86ff', color2: '#8338ec',
    intro: '¿Están relacionadas dos variables? ¿Qué tan raro es un dato? La correlación y la curva normal responden estas preguntas.',
    topics: [
      {
        title: 'Independencia de variables cualitativas',
        theory: `
<p>Para dos variables cualitativas se usa una <b>tabla de contingencia</b>. Son <b>independientes</b> si la distribución de una es la misma en cada categoría de la otra.</p>
<div class="def"><b>Frecuencia esperada</b> si fueran independientes: [[E = (total de la fila * total de la columna)/(gran total)]]</div>
<div class="ex">De 200 alumnos, 120 son de la mañana y 80 de la tarde; 50 usan bicicleta. Si turno y bicicleta fueran independientes, se esperarían [[120 * 50/200 = 30]] alumnos de la mañana en bicicleta.</div>
<p>Si las frecuencias observadas son muy parecidas a las esperadas, las variables parecen independientes; si difieren mucho, parecen relacionadas.</p>`,
        gen() {
          const r1 = ri(2, 8) * 10, r2 = ri(2, 8) * 10, p = pick([0.2, 0.25, 0.4, 0.5, 0.6]), N = r1 + r2, c1 = Math.round(N * p);
          if (Math.random() < 0.55) { const E = round((r1 * c1) / N); return numQ(`En una escuela hay ${r1} alumnos del turno matutino y ${r2} del vespertino (total ${N}). ${c1} alumnos practican ajedrez. Si turno y ajedrez fueran independientes, ¿cuántos alumnos <b>matutinos</b> que practican ajedrez se esperarían? (2 decimales)`, E, `${M(`E = ${r1} * ${c1}/${N} = ${E}`)}.`, 'E = (total fila × total columna) / total.', { label: 'E =', tol: 0.02 }); }
          const ind = Math.random() < 0.5, a = Math.round(r1 * p), b = Math.round(r2 * p) + (ind ? 0 : Math.round(r2 * 0.3));
          const table = `<table class="tbl"><tr><th></th><th>Usa lentes</th><th>No usa</th><th>Total</th></tr><tr><td>Mujeres</td><td>${a}</td><td>${r1 - a}</td><td>${r1}</td></tr><tr><td>Hombres</td><td>${b}</td><td>${r2 - b}</td><td>${r2}</td></tr></table>`;
          return choiceQ(`Observa la tabla:${table}¿Parecen independientes las variables “sexo” y “usar lentes”?`, ind ? 'Sí, el porcentaje es igual en ambos grupos' : 'No, el porcentaje es distinto en cada grupo', ['Sí, el porcentaje es igual en ambos grupos', 'No, el porcentaje es distinto en cada grupo'], `Mujeres: ${pct(a / r1)}; hombres: ${pct(b / r2)}.`, 'Compara el porcentaje que usa lentes en cada fila.');
        },
      },
      {
        title: 'Correlación de variables cuantitativas',
        theory: `
<p>La <b>correlación</b> mide qué tan fuerte es la relación <b>lineal</b> entre dos variables cuantitativas. Se observa con un <b>diagrama de dispersión</b> y se mide con el coeficiente de Pearson [[r]]:</p>
<div class="def">[[r = Σ(x - x̄)(y - ȳ) / √(Σ(x - x̄)^2 * Σ(y - ȳ)^2)]], con [[-1 ≤ r ≤ 1]]</div>
<table class="tbl"><tr><th>Valor de r</th><th>Interpretación</th></tr>
<tr><td>cerca de 1</td><td>correlación positiva fuerte (si una sube, la otra sube)</td></tr>
<tr><td>cerca de −1</td><td>correlación negativa fuerte (si una sube, la otra baja)</td></tr>
<tr><td>cerca de 0</td><td>no hay correlación lineal</td></tr></table>
<div class="tip">⚠️ <b>Correlación no implica causalidad:</b> las ventas de helados y los ahogamientos están correlacionados, pero ambos se deben al calor.</div>`,
        gen() {
          if (Math.random() < 0.55) {
            const opts = [[pick([0.92, 0.87, 0.95]), 'Positiva fuerte'], [pick([-0.9, -0.85, -0.96]), 'Negativa fuerte'], [pick([0.05, -0.08, 0.1]), 'No hay correlación lineal'], [pick([0.45, 0.5]), 'Positiva débil o moderada'], [pick([-0.45, -0.5]), 'Negativa débil o moderada']];
            const [r, a] = pick(opts);
            return choiceQ(`Si el coeficiente de correlación entre dos variables es ${M(`r = ${r}`)}, la correlación es:`, a, opts.map((o) => o[1]), `${M(`r = ${r}`)} indica correlación <b>${a.toLowerCase()}</b>.`, 'El signo da la dirección; qué tan cerca de 1 o −1 está, la fuerza.');
          }
          const n = 5, m = pick([2, -2, 3, -1]), xs = [1, 2, 3, 4, 5], ys = xs.map((x) => m * x + ri(5, 15) + ri(-3, 3));
          const mx = mean(xs), my = mean(ys), sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0), sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0), syy = ys.reduce((s, y) => s + (y - my) ** 2, 0);
          if (syy === 0) return this.gen();
          const r = round(sxy / Math.sqrt(sxx * syy));
          const table = `<table class="tbl"><tr><th>x</th>${xs.map((x) => `<td>${x}</td>`).join('')}</tr><tr><th>y</th>${ys.map((y) => `<td>${y}</td>`).join('')}</tr></table>`;
          return numQ(`Calcula el coeficiente de correlación ${M('r')} de los datos (2 decimales):${table}`, r, `${M(`Σ(x - x̄)(y - ȳ) = ${round(sxy)}`)}, ${M(`Σ(x - x̄)^2 = ${sxx}`)}, ${M(`Σ(y - ȳ)^2 = ${round(syy)}`)} → ${M(`r ≈ ${r}`)}.`, 'Calcula las medias, las desviaciones y aplica la fórmula de Pearson.', { label: 'r =', tol: 0.02 });
        },
      },
      {
        title: 'Distribución normal y regla empírica',
        theory: `
<p>Muchas variables (estaturas, calificaciones, errores de medición) siguen una <b>distribución normal</b>: curva en forma de <b>campana</b>, simétrica respecto a la media [[μ]], con desviación estándar [[σ]]. En ella media = mediana = moda.</p>
<div class="def"><b>Regla empírica (68–95–99.7):</b><br>
• Entre [[μ - σ]] y [[μ + σ]]: ≈ <b>68%</b> de los datos<br>
• Entre [[μ - 2σ]] y [[μ + 2σ]]: ≈ <b>95%</b><br>
• Entre [[μ - 3σ]] y [[μ + 3σ]]: ≈ <b>99.7%</b></div>
<div class="ex">Estaturas con [[μ = 165]] cm y [[σ = 7]] cm: el 95% mide entre 151 y 179 cm. Por simetría, entre 165 y 172 cm está el [[68/2 = 34%]], y arriba de 179 cm el [[(100 - 95)/2 = 2.5%]].</div>`,
        gen() {
          const mu = ri(50, 170), s = ri(3, 15), t = ri(0, 2);
          if (t === 0) { const k = ri(1, 3), p = [68, 95, 99.7][k - 1]; return numQ(`Una variable normal tiene ${M(`μ = ${mu}`)} y ${M(`σ = ${s}`)}. ¿Qué porcentaje de los datos está entre ${mu - k * s} y ${mu + k * s}?`, p, `Es ${M(`μ ± ${k}σ`)} → <b>${p}%</b>.`, 'Regla 68–95–99.7.', { label: '% =', tol: 0.05 }); }
          if (t === 1) { const opts = [[`entre ${mu} y ${mu + s}`, 34], [`por arriba de ${mu + s}`, 16], [`por arriba de ${mu + 2 * s}`, 2.5], [`por debajo de ${mu - 2 * s}`, 2.5], [`entre ${mu - 2 * s} y ${mu}`, 47.5], [`por debajo de ${mu}`, 50]]; const [d, p] = pick(opts); return numQ(`Calificaciones normales con ${M(`μ = ${mu}`)} y ${M(`σ = ${s}`)}. ¿Qué porcentaje queda <b>${d}</b>?`, p, `Por la regla empírica y la simetría: <b>${p}%</b>.`, 'Divide los porcentajes entre 2 por la simetría de la campana.', { label: '% =', tol: 0.05 }); }
          const N = pick([200, 500, 1000, 2000]), k = ri(1, 2), p = [68, 95][k - 1];
          return numQ(`En un examen presentado por ${N} alumnos (distribución normal, ${M(`μ = ${mu}`)}, ${M(`σ = ${s}`)}), ¿aproximadamente cuántos obtuvieron entre ${mu - k * s} y ${mu + k * s} puntos?`, (N * p) / 100, `${p}% de ${N} = ${(N * p) / 100}.`, 'Aplica la regla empírica y multiplica por el total.', { label: 'alumnos ≈', tol: 1 });
        },
      },
      {
        title: 'Estandarización y probabilidades normales',
        theory: `
<p>Para comparar datos de distribuciones distintas o calcular probabilidades, se <b>estandariza</b>:</p>
<div class="def">[[z = (x - μ)/σ]] → indica a cuántas desviaciones estándar está [[x]] de la media.</div>
<p>[[Z]] sigue la <b>normal estándar</b> ([[μ = 0]], [[σ = 1]]). Las probabilidades se leen en la tabla:</p>
${zTable}
<div class="ex">[[μ = 70]], [[σ = 8]]. ¿[[P(X < 82)]]? [[z = (82 - 70)/8 = 1.5]] → [[P(Z < 1.5) = 0.9332]].<br>[[P(X > 82) = 1 - 0.9332 = 0.0668]].</div>
<div class="tip">💡 Entre dos valores: [[P(a < X < b) = P(Z < z_b) - P(Z < z_a)]].</div>`,
        gen() {
          const mu = ri(40, 90), s = ri(4, 12), z = ri(-25, 25) / 10, x = round(mu + z * s, 1), t = ri(0, 2);
          if (t === 0) return numQ(`Si ${M(`μ = ${mu}`)} y ${M(`σ = ${s}`)}, ¿cuál es el valor ${M('z')} de ${M(`x = ${x}`)}? (2 decimales)`, round((x - mu) / s), `${M(`z = (${x} - ${mu})/${s} ≈ ${round((x - mu) / s)}`)}.`, 'z = (x − μ)/σ', { label: 'z =', tol: 0.011 });
          const zz = round((x - mu) / s, 1), p = phi(zz), gt = t === 2;
          return numQ(`Una variable es normal con ${M(`μ = ${mu}`)} y ${M(`σ = ${s}`)}. Calcula ${M(gt ? `P(X > ${x})` : `P(X < ${x})`)} usando la tabla (4 decimales).`, round(gt ? 1 - p : p, 4), `${M(`z = (${x} - ${mu})/${s} = ${zz}`)}; ${M(`P(Z < ${zz}) = ${round(p, 4)}`)}${gt ? `; ${M(`P(X > ${x}) = 1 - ${round(p, 4)} = ${round(1 - p, 4)}`)}` : ''}.`, 'Estandariza y busca en la tabla de la teoría.', { label: 'P =', tol: 0.006 });
        },
      },
    ],
  },
  ];

  Cc.addCourse({ id: 'estadistica', base: 200, grade: '12th', title: 'Pensamiento Estadístico y Probabilístico', icon: '📊', units });
})(typeof window !== 'undefined' ? window : globalThis);
