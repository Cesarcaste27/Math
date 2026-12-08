/* =========================================================
   CONTENIDO: teoría + generadores de ejercicios aleatorios.
   Cada alumno recibe números distintos en cada ejercicio.
   En la teoría, [[...]] se muestra como expresión matemática.
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------------- utilidades ---------------- */
  const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const nz = (a, b) => { let v; do { v = ri(a, b); } while (v === 0); return v; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const M = (s) => global.ME.M(s);
  const money = (v) => '$' + v.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // parte literal: {x:2,y:1} -> "x^2y"
  const vp = (e) => Object.keys(e).sort().filter((k) => e[k]).map((k) => (e[k] === 1 ? k : k + '^' + e[k])).join('');
  function termStr(c, v, first) {
    if (c === 0) return '';
    const abs = Math.abs(c);
    const core = v ? (abs === 1 ? '' : abs) + v : String(abs);
    if (first) return (c < 0 ? '-' : '') + core;
    return (c < 0 ? ' - ' : ' + ') + core;
  }
  function poly(terms) { let out = '', first = true; for (const [c, v] of terms) { if (!c) continue; out += termStr(c, v, first); first = false; } return out || '0'; }
  const xp = (i, x = 'x') => (i === 0 ? '' : i === 1 ? x : x + '^' + i);
  function P(coefs, x = 'x') { const t = []; for (let i = coefs.length - 1; i >= 0; i--) t.push([coefs[i], xp(i, x)]); return poly(t); }
  const pmul = (a, b) => { const r = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return r; };
  const padd = (a, b, s = 1) => { const n = Math.max(a.length, b.length), r = []; for (let i = 0; i < n; i++) r.push((a[i] || 0) + s * (b[i] || 0)); return r; };
  const mono = (c, e) => poly([[c, vp(e)]]);
  const par = (s) => '(' + s + ')';
  const bin = (a, b, x = 'x') => P([b, a], x); // ax + b

  /* --------- constructores de preguntas --------- */
  const numQ = (q, ans, sol, hint, extra = {}) => ({ q, fields: [{ kind: 'num', ans, label: extra.label || '', tol: extra.tol }], sol, hint });
  const exprQ = (q, kind, ans, sol, hint, extra = {}) => ({ q, fields: [{ kind, ans, label: extra.label || '', minFactors: extra.minFactors }], sol, hint, placeholder: extra.placeholder });
  function choiceQ(q, correct, distractors, sol, hint, math = false) {
    const uniq = [...new Set(distractors.filter((d) => d !== correct))].slice(0, 3);
    const opts = shuffle([correct, ...uniq]);
    return { q, choices: opts.map((o) => (math ? M(o) : o)), correct: opts.indexOf(correct), sol, hint };
  }

  /* =======================================================
     UNIDADES
     ======================================================= */
  const UNITS = [
  /* ---------------------------------------------------- U1 */
  {
    id: 1, title: 'Lenguaje algebraico', icon: '🔤',
    color: '#ff3d7f', color2: '#ff9a3d',
    intro: 'Aprenderás a leer, escribir y evaluar expresiones algebraicas: el idioma con el que las matemáticas describen el mundo.',
    topics: [
      {
        title: 'Suma, producto, razón, cociente, diferencia y residuo',
        theory: `
<p>Antes de usar letras, necesitamos dominar el vocabulario de las operaciones. Cada operación tiene un <b>nombre para su resultado</b>:</p>
<table class="tbl"><tr><th>Operación</th><th>Resultado se llama</th><th>Ejemplo</th></tr>
<tr><td>Adición (+)</td><td><b>Suma</b></td><td>[[8 + 5 = 13]]</td></tr>
<tr><td>Sustracción (−)</td><td><b>Diferencia</b></td><td>[[8 - 5 = 3]]</td></tr>
<tr><td>Multiplicación (·)</td><td><b>Producto</b></td><td>[[8 * 5 = 40]]</td></tr>
<tr><td>División (÷)</td><td><b>Cociente</b> y <b>residuo</b></td><td>[[23 ÷ 5]] → cociente 4, residuo 3</td></tr>
<tr><td>Comparación por cociente</td><td><b>Razón</b></td><td>12 a 18 → [[12/18 = 2/3]]</td></tr></table>
<div class="def"><b>División con residuo:</b> si dividimos <i>D</i> (dividendo) entre <i>d</i> (divisor), obtenemos un cociente <i>q</i> y un residuo <i>r</i> tales que [[D = d * q + r]] con [[0 ≤ r < d]].</div>
<div class="ex"><b>Ejemplo:</b> [[47 ÷ 6]]: como [[6 * 7 = 42]] y [[47 - 42 = 5]], el cociente es 7 y el residuo es 5. Comprobación: [[6 * 7 + 5 = 47]] ✔</div>
<div class="def"><b>Razón:</b> es la comparación de dos cantidades mediante una división. La razón de 12 a 18 se escribe [[12:18]] o [[12/18]] y se simplifica a [[2/3]] dividiendo entre el máximo común divisor (6).</div>
<div class="tip">💡 El orden importa en la diferencia, el cociente y la razón: “la diferencia entre 10 y 4” es [[10 - 4 = 6]], no [[4 - 10]].</div>`,
        gen() {
          const k = ri(0, 5), a = ri(15, 90), b = ri(3, 12);
          if (k === 0) return numQ(`¿Cuál es la <b>suma</b> de ${a} y ${b}?`, a + b, `La suma es el resultado de la adición: ${M(`${a} + ${b} = ${a + b}`)}.`, 'Suma = resultado de sumar.');
          if (k === 1) return numQ(`¿Cuál es el <b>producto</b> de ${b} y ${a}?`, a * b, `El producto es el resultado de multiplicar: ${M(`${b} * ${a} = ${a * b}`)}.`, 'Producto = resultado de multiplicar.');
          if (k === 2) return numQ(`¿Cuál es la <b>diferencia</b> entre ${a} y ${b}?`, a - b, `La diferencia es el resultado de restar en ese orden: ${M(`${a} - ${b} = ${a - b}`)}.`, 'Diferencia = resultado de restar (respeta el orden).');
          if (k === 3) { const q = ri(4, 15), D = b * q; return numQ(`¿Cuál es el <b>cociente</b> de ${D} entre ${b}?`, q, `${M(`${D} ÷ ${b} = ${q}`)} porque ${M(`${b} * ${q} = ${D}`)}.`, 'Cociente = resultado de dividir.'); }
          if (k === 4) { const q = ri(3, 12), r = ri(1, b - 1), D = b * q + r; return numQ(`Al dividir ${D} entre ${b}, ¿cuál es el <b>residuo</b>?`, r, `${M(`${b} * ${q} = ${b * q}`)} y ${M(`${D} - ${b * q} = ${r}`)}. El residuo es ${r}. Comprobación: ${M(`${b} * ${q} + ${r} = ${D}`)}.`, 'Busca el mayor múltiplo del divisor que no se pase del dividendo.'); }
          const g = ri(2, 6); let p, q; do { p = ri(1, 9); q = ri(2, 9); } while (gcd(p, q) !== 1 || p === q);
          return numQ(`Escribe la <b>razón</b> de ${p * g} a ${q * g} como fracción simplificada (ej. 2/3).`, p / q, `Dividimos ambos entre su MCD (${g}): ${M(`${p * g}/${q * g} = ${p}/${q}`)}.`, 'Divide ambos números entre su máximo común divisor.', { label: 'Razón =' });
        },
      },
      {
        title: 'Símbolos, letras, variables e incógnitas',
        theory: `
<p>El álgebra usa <b>letras</b> para representar números. Según su papel, una letra puede ser:</p>
<ul>
<li><b>Incógnita:</b> un valor desconocido pero <i>fijo</i> que queremos encontrar. En [[2x + 3 = 11]], [[x]] es una incógnita (vale 4).</li>
<li><b>Variable:</b> una cantidad que <i>puede tomar muchos valores</i>. En la fórmula del área del cuadrado [[A = l^2]], [[l]] y [[A]] son variables.</li>
<li><b>Constante:</b> un valor que no cambia, como [[π ≈ 3.1416]] o el 3 en [[x + 3]].</li>
</ul>
<div class="def"><b>Partes de un término:</b> en [[-7x^3]], el <b>signo</b> es −, el <b>coeficiente</b> es −7, la <b>parte literal</b> es [[x^3]], la <b>base</b> es [[x]] y el <b>exponente</b> es 3.</div>
<table class="tbl"><tr><th>Símbolo</th><th>Significado</th><th>Símbolo</th><th>Significado</th></tr>
<tr><td>=</td><td>es igual a</td><td>≠</td><td>es diferente de</td></tr>
<tr><td>&lt;</td><td>es menor que</td><td>&gt;</td><td>es mayor que</td></tr>
<tr><td>≤</td><td>es menor o igual que</td><td>≥</td><td>es mayor o igual que</td></tr>
<tr><td>( )</td><td>agrupación</td><td>·</td><td>multiplicación</td></tr></table>
<div class="tip">💡 Entre un número y una letra no se escribe el signo de multiplicar: [[3 * x]] se escribe [[3x]].</div>`,
        gen() {
          const a = ri(2, 9), b = ri(1, 20), c = a * ri(2, 9) + b, n = ri(2, 6);
          const pool = [
            () => choiceQ(`En la ecuación ${M(`${a}x + ${b} = ${c}`)}, la letra ${M('x')} es una:`, 'Incógnita', ['Variable que toma cualquier valor', 'Constante', 'Exponente'], 'Es un valor desconocido y fijo que buscamos: una incógnita.', '¿Puede valer cualquier número o un valor específico?'),
            () => choiceQ(`En la fórmula del área de un círculo ${M('A = πr^2')}, la letra ${M('r')} es una:`, 'Variable', ['Incógnita', 'Constante', 'Coeficiente'], 'El radio puede tomar muchos valores: es una variable.', 'Piensa en círculos de distintos tamaños.'),
            () => choiceQ(`En la fórmula ${M('A = πr^2')}, el símbolo ${M('π')} es:`, 'Una constante', ['Una variable', 'Una incógnita', 'Un exponente'], 'π ≈ 3.1416 siempre vale lo mismo: es una constante.', '¿Cambia su valor?'),
            () => choiceQ(`En el término ${M(`-${a}x^${n}`)}, el número ${M(`-${a}`)} es el:`, 'Coeficiente', ['Exponente', 'Grado', 'Parte literal'], 'El número que multiplica a la parte literal es el coeficiente (incluye su signo).', 'Es el número que va delante de la letra.'),
            () => choiceQ(`En el término ${M(`${a}x^${n}`)}, el número ${n} es el:`, 'Exponente', ['Coeficiente', 'Término independiente', 'Divisor'], `El ${n} indica cuántas veces se multiplica la base: es el exponente.`, 'Está escrito arriba, a la derecha.'),
            () => choiceQ('¿Qué símbolo significa “es menor o igual que”?', '≤', ['≥', '<', '≠'], '≤ se lee “menor o igual que”.', 'Tiene una rayita de “igual” debajo.'),
            () => choiceQ('El símbolo ≠ significa:', 'Es diferente de', ['Es aproximadamente igual a', 'Es mayor o igual que', 'Es igual a'], '≠ es el signo igual tachado: “diferente de”.', 'Es un signo igual tachado.'),
            () => choiceQ(`En la expresión ${M(`${a}x + ${b}`)}, ¿qué es el ${b}?`, 'El término independiente (constante)', ['El coeficiente de x', 'El exponente', 'Una incógnita'], 'El término sin letra se llama término independiente o constante.', 'Ese término no tiene letra.'),
            () => choiceQ(`En ${M(`${a}x^${n}y`)}, la parte literal es:`, M(`x^${n}y`), [M(`${a}x`), M(`${a}`), M(`${a}x^${n}`)], 'La parte literal son las letras con sus exponentes.', 'Solo letras y sus exponentes.'),
          ];
          return pick(pool)();
        },
      },
      {
        title: 'Términos, expresiones y evaluación',
        theory: `
<p>Un <b>término algebraico</b> es un número, una letra o un producto/cociente de números y letras. Los términos se separan por los signos <b>+</b> y <b>−</b>.</p>
<div class="def">Una <b>expresión algebraica</b> es una combinación de términos. Ejemplo: [[4x^2 - 3xy + 7]] tiene <b>3 términos</b>: [[4x^2]], [[-3xy]] y [[7]].</div>
<p><b>Evaluar</b> una expresión significa sustituir las letras por números y calcular, respetando la jerarquía de operaciones:</p>
<ol><li>Paréntesis</li><li>Potencias y raíces</li><li>Multiplicaciones y divisiones (de izquierda a derecha)</li><li>Sumas y restas (de izquierda a derecha)</li></ol>
<div class="ex"><b>Ejemplo:</b> evalúa [[3x^2 - 2x + 5]] para [[x = -2]].<br>
[[3(-2)^2 - 2(-2) + 5 = 3(4) + 4 + 5 = 12 + 4 + 5 = 21]]</div>
<div class="tip">💡 Al sustituir un número negativo, escríbelo siempre <b>entre paréntesis</b>: [[(-2)^2 = 4]], pero [[-2^2 = -4]].</div>`,
        gen() {
          const k = ri(0, 4);
          if (k === 4) {
            const terms = shuffle([[nz(-9, 9), 'x^2'], [nz(-9, 9), 'xy'], [nz(-9, 9), 'y'], [nz(-9, 9), ''], [nz(-9, 9), 'x^3']]).slice(0, ri(2, 5));
            return numQ(`¿Cuántos términos tiene la expresión ${M(poly(terms))}?`, terms.length, `Los términos se separan por los signos + y −: hay ${terms.length}.`, 'Cuenta las partes separadas por + o −.');
          }
          const x = nz(-4, 5), y = nz(-3, 4), a = ri(2, 6), b = ri(1, 9), c = ri(1, 9);
          const exprs = [`${a}x + ${b}y`, `${a}x^2 - ${b}x + ${c}`, `(x + ${b})(y - ${c})`, `${a}x^2y - ${b}xy`, `x^2 + y^2 - ${a}xy`];
          const e = exprs[k] || exprs[0];
          const env = { x, y };
          const v = global.ME.evalStr(e, env);
          const usesY = e.includes('y');
          const subst = e.replace(/x/g, `(${x})`).replace(/y/g, `(${y})`);
          return numQ(`Evalúa ${M(e)} para ${M(`x = ${x}`)}${usesY ? ' y ' + M(`y = ${y}`) : ''}.`, v, `Sustituimos: ${M(subst)} = <b>${v}</b>.`, 'Sustituye cada letra por su valor entre paréntesis y respeta la jerarquía de operaciones.');
        },
      },
      {
        title: 'Del lenguaje común al algebraico',
        theory: `
<p>Traducir del español al álgebra es la habilidad clave para resolver problemas. Usa una letra (por ejemplo [[x]]) para “un número”.</p>
<table class="tbl"><tr><th>Lenguaje común</th><th>Lenguaje algebraico</th></tr>
<tr><td>Un número aumentado en 5</td><td>[[x + 5]]</td></tr>
<tr><td>El doble de un número</td><td>[[2x]]</td></tr>
<tr><td>El triple de un número disminuido en 4</td><td>[[3x - 4]]</td></tr>
<tr><td>El triple de la diferencia de un número y 4</td><td>[[3(x - 4)]]</td></tr>
<tr><td>La mitad de un número</td><td>[[x/2]]</td></tr>
<tr><td>El cuadrado de un número</td><td>[[x^2]]</td></tr>
<tr><td>Dos números consecutivos</td><td>[[x]] y [[x + 1]]</td></tr>
<tr><td>La suma de dos números al cuadrado</td><td>[[(x + y)^2]]</td></tr>
<tr><td>La suma de los cuadrados de dos números</td><td>[[x^2 + y^2]]</td></tr></table>
<div class="tip">💡 Fíjate en las palabras “de la suma” o “de la diferencia”: indican que primero se agrupa con paréntesis.</div>`,
        gen() {
          const n = ri(2, 12);
          const T = [
            [`El doble de un número aumentado en ${n}`, `2x + ${n}`, [`2(x + ${n})`, `x^2 + ${n}`, `2x - ${n}`]],
            [`El triple de un número disminuido en ${n}`, `3x - ${n}`, [`3(x - ${n})`, `x^3 - ${n}`, `${n} - 3x`]],
            [`El triple de la diferencia de un número y ${n}`, `3(x - ${n})`, [`3x - ${n}`, `x - 3(${n})`, `3(${n} - x)`]],
            [`La mitad de un número más ${n}`, `x/2 + ${n}`, [`(x + ${n})/2`, `2x + ${n}`, `x/2 - ${n}`]],
            [`El cuadrado de un número disminuido en ${n}`, `x^2 - ${n}`, [`(x - ${n})^2`, `2x - ${n}`, `${n} - x^2`]],
            [`El cuadrado de la diferencia de un número y ${n}`, `(x - ${n})^2`, [`x^2 - ${n}^2`, `x^2 - ${n}`, `2(x - ${n})`]],
            ['La suma de un número y su consecutivo', 'x + (x + 1)', ['x + x', 'x(x + 1)', 'x + 2']],
            ['El producto de dos números distintos', 'xy', ['x + y', 'x^2', 'x/y']],
            ['La suma de los cuadrados de dos números', 'x^2 + y^2', ['(x + y)^2', '2x + 2y', 'x^2y^2']],
            ['El cuadrado de la suma de dos números', '(x + y)^2', ['x^2 + y^2', '2(x + y)', 'x^2 + y']],
            [`Un número disminuido en su tercera parte`, 'x - x/3', ['x/3', '3x - x', 'x - 3']],
            [`El cociente de un número entre ${n}`, `x/${n}`, [`${n}/x`, `${n}x`, `x - ${n}`]],
          ];
          const [phrase, ans, ds] = pick(T);
          if (Math.random() < 0.5) {
            return choiceQ(`¿Cuál es la traducción algebraica de: <b>“${phrase}”</b>?`, ans, ds, `“${phrase}” se escribe ${M(ans)}.`, 'Identifica primero la operación principal y lo que se agrupa.', true);
          }
          return exprQ(`Escribe en lenguaje algebraico (usa ${M('x')}${ans.includes('y') ? ' y ' + M('y') : ''}): <b>“${phrase}”</b>`, 'expr', ans, `Una respuesta correcta es ${M(ans)}.`, 'Traduce palabra por palabra y usa paréntesis cuando algo se agrupa.', { placeholder: 'ej. 2x + 5' });
        },
      },
      {
        title: 'Clasificación de expresiones algebraicas',
        theory: `
<p>Las expresiones algebraicas se clasifican de dos formas:</p>
<h4>1) Por su número de términos</h4>
<table class="tbl"><tr><th>Nombre</th><th>Términos</th><th>Ejemplo</th></tr>
<tr><td><b>Monomio</b></td><td>1</td><td>[[-5x^2y]]</td></tr>
<tr><td><b>Binomio</b></td><td>2</td><td>[[3a + 7]]</td></tr>
<tr><td><b>Trinomio</b></td><td>3</td><td>[[x^2 - 5x + 6]]</td></tr>
<tr><td><b>Polinomio</b></td><td>4 o más (en general, varios)</td><td>[[x^3 + 2x^2 - x + 1]]</td></tr></table>
<h4>2) Por la forma de sus letras</h4>
<ul><li><b>Racional entera:</b> las letras no están en el denominador ni dentro de raíces y sus exponentes son enteros positivos: [[3x^2 - 5x]].</li>
<li><b>Racional fraccionaria:</b> alguna letra aparece en el denominador: [[5/(x + 1)]].</li>
<li><b>Irracional (radical):</b> alguna letra aparece dentro de una raíz: [[√x + 2]].</li></ul>
<div class="tip">💡 Solo las expresiones racionales enteras se llaman <b>polinomios</b>.</div>`,
        gen() {
          if (Math.random() < 0.6) {
            const pool = [[nz(-9, 9), 'x^2'], [nz(-9, 9), 'xy'], [nz(-9, 9), 'y^3'], [nz(-9, 9), ''], [nz(-9, 9), 'x'], [nz(-9, 9), 'x^2y']];
            const cnt = ri(1, 5), terms = shuffle(pool).slice(0, cnt);
            const names = ['Monomio', 'Binomio', 'Trinomio', 'Polinomio'];
            const correct = names[Math.min(cnt, 4) - 1];
            return choiceQ(`¿Cómo se clasifica ${M(poly(terms))} por su número de términos?`, correct, names, `Tiene ${cnt} término(s): es un <b>${correct.toLowerCase()}</b>.`, 'Cuenta los términos separados por + y −.');
          }
          const a = ri(2, 9), b = ri(1, 9);
          const opts = [
            [`${a}x^2 - ${b}x`, 'Racional entera'],
            [`${a}/(x + ${b})`, 'Racional fraccionaria'],
            [`√x + ${b}`, 'Irracional (radical)'],
            [`x^3/${a} + ${b}`, 'Racional entera'],
            [`(x + ${b})/x^2`, 'Racional fraccionaria'],
            [`${a}√y - x`, 'Irracional (radical)'],
          ];
          const [e, c] = pick(opts);
          return choiceQ(`¿Cómo se clasifica la expresión ${M(e)}?`, c, ['Racional entera', 'Racional fraccionaria', 'Irracional (radical)'], `${M(e)} es <b>${c.toLowerCase()}</b>.`, '¿Hay letras en el denominador? ¿Dentro de una raíz?');
        },
      },
    ],
  },
  /* ---------------------------------------------------- U2 */
  {
    id: 2, title: 'Monomios y sus operaciones', icon: '🧩',
    color: '#7b2ff7', color2: '#f107a3',
    intro: 'El monomio es el “ladrillo” del álgebra. Aprenderás a sumarlos, multiplicarlos, dividirlos y descomponerlos.',
    topics: [
      {
        title: 'Componentes y grado de un monomio',
        theory: `
<p>Un <b>monomio</b> es una expresión de un solo término formada por un coeficiente y una parte literal con exponentes enteros no negativos.</p>
<div class="ex">En [[-6x^4y^2z]]: <b>signo</b> −, <b>coeficiente</b> −6, <b>parte literal</b> [[x^4y^2z]].</div>
<div class="def"><b>Grado absoluto:</b> suma de todos los exponentes de la parte literal. En [[-6x^4y^2z]] es [[4 + 2 + 1 = 7]].<br>
<b>Grado relativo:</b> exponente de una letra en particular. El grado relativo a [[y]] es 2.</div>
<div class="tip">💡 Si una letra no muestra exponente, su exponente es 1. Si no aparece el coeficiente, es 1 (o −1 si hay signo menos). Un número solo, como 8, es un monomio de grado 0.</div>`,
        gen() {
          const c = pick([nz(-12, 12), -1, 1, nz(-12, 12)]), e = { x: ri(1, 6), y: ri(0, 5), z: pick([0, 0, 1, 2]) };
          const m = mono(c, e), abs = e.x + e.y + e.z, k = ri(0, 2);
          if (k === 0) return numQ(`¿Cuál es el <b>coeficiente</b> del monomio ${M(m)}?`, c, `El coeficiente es el número que multiplica a la parte literal, con su signo: <b>${c}</b>.`, 'Si no se ve el número, el coeficiente es 1 o −1.');
          if (k === 1) return numQ(`¿Cuál es el <b>grado absoluto</b> del monomio ${M(m)}?`, abs, `Sumamos los exponentes: ${[e.x, e.y, e.z].filter(Boolean).join(' + ')} = <b>${abs}</b>.`, 'Suma todos los exponentes de las letras.');
          const v = pick(['x', 'y']);
          return numQ(`¿Cuál es el <b>grado relativo a ${v}</b> en ${M(m)}?`, e[v], `El exponente de ${v} es <b>${e[v]}</b>.`, 'Es el exponente de esa letra (0 si no aparece).');
        },
      },
      {
        title: 'Términos semejantes, suma y resta de monomios',
        theory: `
<p>Dos términos son <b>semejantes</b> si tienen <b>exactamente la misma parte literal</b> (mismas letras con los mismos exponentes).</p>
<div class="ex">[[5x^2y]] y [[-3x^2y]] son semejantes. [[5x^2y]] y [[5xy^2]] <b>no</b> lo son.</div>
<div class="def"><b>Reducción de términos semejantes:</b> se suman o restan los coeficientes y se conserva la parte literal.</div>
<div class="ex"><b>Ejemplo:</b> [[7a^2b - 2a^2b + 4ab - 9ab = 5a^2b - 5ab]]</div>
<div class="tip">💡 Solo se pueden sumar o restar términos semejantes. [[3x + 2y]] ya no se puede reducir.</div>
<p><b>¿Cómo escribir tus respuestas?</b> Usa <code>^</code> para exponentes: <code>5a^2b - 5ab</code>.</p>`,
        gen() {
          const L = pick([['x^2y', 'xy^2'], ['a', 'b'], ['x^3', 'x^2'], ['m^2n', 'mn'], ['x', '']]);
          const n1 = ri(2, 3), n2 = ri(1, 2);
          const t1 = Array.from({ length: n1 }, () => nz(-12, 12)), t2 = Array.from({ length: n2 }, () => nz(-12, 12));
          const terms = shuffle([...t1.map((c) => [c, L[0]]), ...t2.map((c) => [c, L[1]])]);
          if (terms[0][0] < 0 && Math.random() < 0.5) terms[0][0] *= -1;
          const s1 = terms.filter((t) => t[1] === L[0]).reduce((s, t) => s + t[0], 0);
          const s2 = terms.filter((t) => t[1] === L[1]).reduce((s, t) => s + t[0], 0);
          const ans = poly([[s1, L[0]], [s2, L[1]]]);
          return exprQ(`Reduce los términos semejantes: ${M(poly(terms))}`, 'simp', ans, `Agrupamos por parte literal: coeficientes de ${M(L[0])} suman ${s1}${L[1] ? '; los de ' + M(L[1]) : '; los números'} suman ${s2}. Resultado: ${M(ans)}.`, 'Agrupa los términos que tienen la misma parte literal y suma sus coeficientes.', { placeholder: 'ej. 5x^2y - 3xy^2' });
        },
      },
      {
        title: 'Multiplicación de monomios y exponentes',
        theory: `
<p>Para multiplicar monomios: <b>(1)</b> multiplica los signos, <b>(2)</b> multiplica los coeficientes, <b>(3)</b> multiplica las partes literales usando las leyes de los exponentes.</p>
<table class="tbl"><tr><th>Ley</th><th>Regla</th><th>Ejemplo</th></tr>
<tr><td>Producto de potencias</td><td>[[a^m * a^n = a^(m+n)]]</td><td>[[x^3 * x^4 = x^7]]</td></tr>
<tr><td>Potencia de potencia</td><td>[[(a^m)^n = a^(mn)]]</td><td>[[(x^2)^3 = x^6]]</td></tr>
<tr><td>Potencia de un producto</td><td>[[(ab)^n = a^nb^n]]</td><td>[[(2x)^3 = 8x^3]]</td></tr></table>
<div class="ex"><b>Ejemplo:</b> [[(-3x^2y)(5xy^4) = -15x^3y^5]]</div>
<div class="ex"><b>Ejemplo:</b> [[(-2a^3b)^2 = 4a^6b^2]] (el cuadrado de un negativo es positivo)</div>
<div class="tip">💡 Ley de los signos: (+)(+)=+, (−)(−)=+, (+)(−)=−.</div>`,
        gen() {
          if (Math.random() < 0.7) {
            const c1 = nz(-9, 9), c2 = nz(-9, 9), e1 = { x: ri(1, 5), y: ri(0, 4) }, e2 = { x: ri(0, 4), y: ri(1, 4) };
            const ans = mono(c1 * c2, { x: e1.x + e2.x, y: e1.y + e2.y });
            return exprQ(`Multiplica: ${M(par(mono(c1, e1)) + par(mono(c2, e2)))}`, 'simp', ans, `Coeficientes: ${M(`(${c1})(${c2}) = ${c1 * c2}`)}. Exponentes: se suman. Resultado: ${M(ans)}.`, 'Multiplica coeficientes y suma los exponentes de la misma letra.');
          }
          const c = nz(-4, 4), e = { a: ri(1, 4), b: ri(1, 3) }, n = ri(2, 3);
          const ans = mono(Math.pow(c, n), { a: e.a * n, b: e.b * n });
          return exprQ(`Desarrolla la potencia: ${M(par(mono(c, e)) + '^' + n)}`, 'simp', ans, `Se eleva el coeficiente (${M(`(${c})^${n} = ${Math.pow(c, n)}`)}) y se multiplican los exponentes por ${n}: ${M(ans)}.`, 'Potencia de potencia: los exponentes se multiplican.');
        },
      },
      {
        title: 'División de monomios y restricciones',
        theory: `
<p>Para dividir monomios: divide los coeficientes y <b>resta los exponentes</b> de las letras iguales:</p>
<div class="def">[[a^m / a^n = a^(m-n)]], con [[a ≠ 0]]. Además, [[a^0 = 1]].</div>
<div class="ex"><b>Ejemplo:</b> [[(-20x^5y^3) ÷ (4x^2y) = -5x^3y^2]]</div>
<h4>Restricciones</h4>
<p>La división entre cero <b>no está definida</b>. Por eso, toda letra que aparezca en el divisor debe ser distinta de cero.</p>
<div class="ex">En [[12x^4y / 3x^2y]] la restricción es [[x ≠ 0]] y [[y ≠ 0]].</div>
<div class="tip">💡 Si una letra tiene el mismo exponente arriba y abajo, se “cancela”: [[y^3/y^3 = y^0 = 1]].</div>`,
        gen() {
          if (Math.random() < 0.25) {
            const a = ri(2, 9), v = pick([['x'], ['x', 'y'], ['a', 'b']]);
            const den = mono(ri(2, 6), Object.fromEntries(v.map((k) => [k, ri(1, 3)])));
            const correct = v.map((k) => k + ' ≠ 0').join(' y ');
            const num = mono(a * 6, Object.fromEntries(v.map((k) => [k, ri(3, 6)])));
            return choiceQ(`¿Qué restricción tiene la división ${M(`${num} / ${den}`)}?`, correct, ['No tiene restricciones', v.map((k) => k + ' = 0').join(' y '), v.map((k) => k + ' > 0').join(' y '), v.map((k) => k + ' ≠ 1').join(' y ')], `Las letras del divisor no pueden valer cero: <b>${correct}</b>.`, '¿Qué valores harían que el divisor valga cero?');
          }
          const qc = nz(-9, 9), dc = nz(-6, 6), qe = { x: ri(0, 4), y: ri(0, 3) }, de = { x: ri(1, 3), y: ri(0, 3) };
          const D = mono(qc * dc, { x: qe.x + de.x, y: qe.y + de.y }), d = mono(dc, de), ans = mono(qc, qe);
          return exprQ(`Divide: ${M(par(D) + ' ÷ ' + par(d))}`, 'simp', ans, `Coeficientes: ${M(`${qc * dc} ÷ ${dc} = ${qc}`)}. Exponentes: se restan. Resultado: ${M(ans)}.`, 'Divide coeficientes y resta exponentes (dividendo − divisor).');
        },
      },
      {
        title: 'Factorización de monomios y modelos',
        theory: `
<p><b>Factorizar</b> un monomio es escribirlo como producto de otros factores. Por ejemplo [[12x^3y^2 = (4x^2y)(3xy)]] o [[12x^3y^2 = 2 * 2 * 3 * x * x * x * y * y]].</p>
<div class="def"><b>Máximo común divisor (MCD) de monomios:</b> el MCD de los coeficientes por las letras comunes con su <b>menor</b> exponente.<br>MCD de [[18x^4y^2]] y [[24x^2y^5]] = [[6x^2y^2]].</div>
<h4>Modelos geométricos</h4>
<p>El área de un rectángulo es <b>base × altura</b>. Si conocemos el área y la base, la altura es <b>área ÷ base</b>.</p>
<div class="ex">Un rectángulo tiene área [[15x^3y]] y base [[5x]]. Su altura es [[15x^3y ÷ 5x = 3x^2y]].</div>
<div class="ex">Un cubo de arista [[2a]] tiene volumen [[(2a)^3 = 8a^3]].</div>`,
        gen() {
          const k = ri(0, 3);
          if (k === 0) {
            const g = ri(2, 6), e = { x: ri(1, 3), y: ri(1, 2) }, f = { x: ri(1, 3), y: ri(0, 2) }, c = nz(-7, 7);
            const tot = mono(g * c, { x: e.x + f.x, y: e.y + f.y }), ans = mono(c, f);
            return exprQ(`Completa la factorización: ${M(tot + ' = ' + par(mono(g, e)) + '(  ?  )')}`, 'simp', ans, `El factor faltante es ${M(tot + ' ÷ ' + mono(g, e))} = ${M(ans)}.`, 'Divide el monomio entre el factor conocido.');
          }
          if (k === 1) {
            const g = ri(2, 8); let a, b; do { a = ri(1, 6); b = ri(1, 6); } while (gcd(a, b) !== 1 || a === b);
            const e1 = { x: ri(1, 5), y: ri(1, 4) }, e2 = { x: ri(1, 5), y: ri(1, 4) };
            const ans = mono(g, { x: Math.min(e1.x, e2.x), y: Math.min(e1.y, e2.y) });
            return exprQ(`Encuentra el <b>MCD</b> de ${M(mono(g * a, e1))} y ${M(mono(g * b, e2))}.`, 'simp', ans, `MCD de coeficientes: ${g}. Letras comunes con menor exponente. MCD = ${M(ans)}.`, 'MCD de los números y cada letra común con su menor exponente.');
          }
          if (k === 2) {
            const bse = { x: ri(1, 2), y: ri(0, 1) }, h = { x: ri(1, 3), y: ri(1, 2) }, bc = ri(2, 7), hc = ri(2, 9);
            const area = mono(bc * hc, { x: bse.x + h.x, y: bse.y + h.y }), ans = mono(hc, h);
            return exprQ(`Un rectángulo tiene área ${M(area)} y base ${M(mono(bc, bse))}. ¿Cuál es su <b>altura</b>?`, 'simp', ans, `Altura = área ÷ base = ${M(ans)}.`, 'Altura = área ÷ base.');
          }
          const c = ri(2, 5), v = pick(['a', 'x', 'm']), ans = mono(c * c * c, { [v]: 3 });
          return exprQ(`¿Cuál es el <b>volumen</b> de un cubo cuya arista mide ${M(mono(c, { [v]: 1 }))}?`, 'simp', ans, `${M(`(${c}${v})^3 = ${c * c * c}${v}^3`)}.`, 'Volumen del cubo = arista³.');
        },
      },
    ],
  },
  /* ---------------------------------------------------- U3 */
  {
    id: 3, title: 'Polinomios y sus operaciones', icon: '🧮',
    color: '#00b4d8', color2: '#4361ee',
    intro: 'Combinarás monomios para formar polinomios y aprenderás a sumarlos, multiplicarlos y dividirlos.',
    topics: [
      {
        title: 'Binomios, trinomios y grado de un polinomio',
        theory: `
<p>Un <b>polinomio</b> es la suma de monomios. Los de 2 términos se llaman <b>binomios</b> y los de 3, <b>trinomios</b>.</p>
<div class="def"><b>Grado de un polinomio:</b> es el <b>mayor</b> grado absoluto de sus términos.</div>
<div class="ex">[[4x^3y - 7x^2y^4 + 2]]: los grados de los términos son 4, 6 y 0. El polinomio es de <b>grado 6</b>.</div>
<p><b>Polinomio ordenado:</b> sus términos se escriben de mayor a menor exponente de una letra: [[5x^3 - 2x^2 + x - 9]]. El término sin letra (−9) es el <b>término independiente</b> y el coeficiente del término de mayor grado (5) es el <b>coeficiente principal</b>.</p>`,
        gen() {
          const pool = shuffle([[nz(-9, 9), { x: ri(1, 4) }], [nz(-9, 9), { x: ri(1, 3), y: ri(1, 3) }], [nz(-9, 9), { y: ri(1, 5) }], [nz(-9, 9), {}]]);
          const terms = pool.slice(0, ri(2, 4));
          const p = poly(terms.map(([c, e]) => [c, vp(e)]));
          if (Math.random() < 0.6) {
            const g = Math.max(...terms.map(([, e]) => Object.values(e).reduce((s, v) => s + v, 0)));
            return numQ(`¿Cuál es el <b>grado</b> del polinomio ${M(p)}?`, g, `Calculamos el grado de cada término y tomamos el mayor: <b>${g}</b>.`, 'Grado de cada término = suma de sus exponentes. El grado del polinomio es el mayor.');
          }
          const names = { 2: 'Binomio', 3: 'Trinomio', 4: 'Polinomio de 4 términos' };
          const c = names[terms.length];
          return choiceQ(`¿Cómo se llama el polinomio ${M(p)}?`, c, Object.values(names).concat('Monomio'), `Tiene ${terms.length} términos: <b>${c}</b>.`, 'Cuenta sus términos.');
        },
      },
      {
        title: 'Suma y resta de polinomios',
        theory: `
<p><b>Suma:</b> se eliminan los paréntesis y se reducen los términos semejantes.</p>
<div class="ex">[[(3x^2 - 5x + 2) + (x^2 + 7x - 9) = 4x^2 + 2x - 7]]</div>
<p><b>Resta:</b> se suma el <b>opuesto</b> del sustraendo: el signo − delante del paréntesis <b>cambia el signo de todos sus términos</b>.</p>
<div class="ex">[[(3x^2 - 5x + 2) - (x^2 + 7x - 9)]]<br>[[= 3x^2 - 5x + 2 - x^2 - 7x + 9]]<br>[[= 2x^2 - 12x + 11]]</div>
<div class="tip">💡 Acomodar los polinomios en columnas (uno debajo del otro, por grado) ayuda a no olvidar términos.</div>`,
        gen() {
          const A = [nz(-9, 9), nz(-9, 9), nz(-9, 9), pick([0, nz(-5, 5)])], B = [nz(-9, 9), nz(-9, 9), nz(-6, 6)];
          const s = pick([1, -1]), R = padd(A, B, s);
          const ans = P(R);
          return exprQ(`${s > 0 ? 'Suma' : 'Resta'}: ${M(par(P(A)) + (s > 0 ? ' + ' : ' - ') + par(P(B)))}`, 'simp', ans, `${s < 0 ? 'Cambiamos los signos del segundo polinomio y ' : ''}reducimos términos semejantes: ${M(ans)}.`, s < 0 ? 'El signo − cambia el signo de TODOS los términos del segundo paréntesis.' : 'Suma los coeficientes de los términos con el mismo exponente.');
        },
      },
      {
        title: 'Multiplicación de polinomios',
        theory: `
<p><b>Monomio por polinomio:</b> se multiplica el monomio por cada término (propiedad distributiva).</p>
<div class="ex">[[-2x(3x^2 - 4x + 5) = -6x^3 + 8x^2 - 10x]]</div>
<p><b>Polinomio por polinomio:</b> cada término del primero multiplica a <b>cada</b> término del segundo; luego se reducen semejantes.</p>
<div class="ex">[[(2x + 3)(x^2 - x + 4)]]<br>[[= 2x^3 - 2x^2 + 8x + 3x^2 - 3x + 12]]<br>[[= 2x^3 + x^2 + 5x + 12]]</div>
<div class="tip">💡 Comprueba: el número de productos parciales es (términos del 1.º) × (términos del 2.º). Aquí 2 × 3 = 6.</div>`,
        gen() {
          const k = ri(0, 2);
          let A, B;
          if (k === 0) { A = [0, nz(-5, 5)]; if (Math.random() < .5) A = [0, 0, nz(-4, 4)]; B = [nz(-7, 7), nz(-7, 7), nz(-5, 5)]; }
          else if (k === 1) { A = [nz(-7, 7), nz(-4, 4)]; B = [nz(-7, 7), nz(-4, 4)]; }
          else { A = [nz(-5, 5), nz(-3, 3)]; B = [nz(-6, 6), nz(-5, 5), nz(-3, 3)]; }
          const ans = P(pmul(A, B));
          return exprQ(`Multiplica y reduce: ${M(par(P(A)) + par(P(B)))}`, 'simp', ans, `Aplicamos la propiedad distributiva y reducimos: ${M(ans)}.`, 'Multiplica cada término del primero por cada término del segundo.');
        },
      },
      {
        title: 'División de un polinomio entre un monomio',
        theory: `
<p>Se divide <b>cada término</b> del polinomio entre el monomio:</p>
<div class="def">[[(a + b + c)/m = a/m + b/m + c/m]], con [[m ≠ 0]].</div>
<div class="ex">[[(12x^4 - 8x^3 + 4x^2) ÷ (4x^2) = 3x^2 - 2x + 1]]</div>
<div class="tip">💡 Cuidado: un término igual al divisor da 1, ¡no 0! [[4x^2 ÷ 4x^2 = 1]].</div>`,
        gen() {
          const dc = nz(-6, 6), de = ri(1, 2), Q = [nz(-6, 6), nz(-6, 6), nz(-6, 6)];
          const ext = Array(de).fill(0).concat([dc]);
          const D = pmul(Q, ext), d = mono(dc, { x: de }), ans = P(Q);
          return exprQ(`Divide: ${M(par(P(D)) + ' ÷ ' + par(d))}`, 'simp', ans, `Dividimos cada término entre ${M(d)}: ${M(ans)}.`, 'Divide cada término entre el monomio: divide coeficientes y resta exponentes.');
        },
      },
      {
        title: 'División de polinomios, cociente y residuo',
        theory: `
<p>Para dividir un polinomio entre otro usamos la <b>división larga</b>:</p>
<ol><li>Ordena ambos polinomios de mayor a menor grado (completa con 0 los términos faltantes).</li>
<li>Divide el primer término del dividendo entre el primer término del divisor: es el primer término del cociente.</li>
<li>Multiplica ese término por todo el divisor y <b>réstalo</b> al dividendo.</li>
<li>Repite con el nuevo polinomio hasta que su grado sea menor que el del divisor. Lo que queda es el <b>residuo</b>.</li></ol>
<div class="def"><b>Algoritmo de la división:</b> Dividendo = Divisor × Cociente + Residuo.</div>
<div class="ex"><b>Ejemplo:</b> [[(x^2 + 5x + 9) ÷ (x + 2)]]<br>
[[x^2 ÷ x = x]] → [[x(x + 2) = x^2 + 2x]] → resta: [[3x + 9]]<br>
[[3x ÷ x = 3]] → [[3(x + 2) = 3x + 6]] → resta: [[3]]<br>
Cociente: [[x + 3]], residuo: [[3]]. Comprobación: [[(x + 2)(x + 3) + 3 = x^2 + 5x + 9]] ✔</div>`,
        gen() {
          const a = nz(-6, 6), Q = [nz(-7, 7), nz(-6, 6), ri(1, 3)], r = pick([0, nz(-9, 9), nz(-9, 9)]);
          const d = [a, 1], D = padd(pmul(d, Q), [r]);
          const q = P(Q);
          return {
            q: `Divide ${M(par(P(D)) + ' ÷ ' + par(P(d)))}. Escribe el cociente y el residuo.`,
            fields: [{ kind: 'simp', ans: q, label: 'Cociente' }, { kind: 'num', ans: r, label: 'Residuo' }],
            sol: `Cociente: ${M(q)}; residuo: ${r}. Comprobación: ${M(par(P(d)) + par(q) + (r ? (r > 0 ? ' + ' : ' - ') + Math.abs(r) : ''))} = ${M(P(D))}.`,
            hint: 'Divide el primer término entre x, multiplica, resta y repite.',
          };
        },
      },
    ],
  },
  /* ---------------------------------------------------- U4 */
  {
    id: 4, title: 'Productos notables', icon: '⚡',
    color: '#ff6b00', color2: '#ffd000',
    intro: 'Atajos para multiplicar rápido: reconocer patrones te ahorra mucho trabajo.',
    topics: [
      {
        title: 'Cuadrado de un binomio',
        theory: `
<div class="def">[[(a + b)^2 = a^2 + 2ab + b^2]]<br>[[(a - b)^2 = a^2 - 2ab + b^2]]</div>
<p>En palabras: <i>el cuadrado del primero, más (o menos) el doble del primero por el segundo, más el cuadrado del segundo.</i> El resultado se llama <b>trinomio cuadrado perfecto</b>.</p>
<div class="ex">[[(3x - 5)^2 = (3x)^2 - 2(3x)(5) + 5^2 = 9x^2 - 30x + 25]]</div>
<div class="tip">⚠️ Error común: [[(a + b)^2 ≠ a^2 + b^2]]. ¡No olvides el doble producto!</div>`,
        gen() {
          const a = ri(1, 5), b = nz(-9, 9), v = pick(['x', 'x', 'y']);
          if (Math.random() < 0.25) {
            const p = ri(1, 4), q = nz(-5, 5);
            const ans = poly([[p * p, 'x^2'], [2 * p * q, 'xy'], [q * q, 'y^2']]);
            return exprQ(`Desarrolla: ${M(par(poly([[p, 'x'], [q, 'y']])) + '^2')}`, 'simp', ans, `${M(`(${p}x)^2 + 2(${p}x)(${q}y) + (${q}y)^2`)} = ${M(ans)}.`, 'Cuadrado del primero, doble producto, cuadrado del segundo.');
          }
          const ans = P([b * b, 2 * a * b, a * a], v);
          return exprQ(`Desarrolla: ${M(par(bin(a, b, v)) + '^2')}`, 'simp', ans, `Cuadrado del primero: ${M(`${a * a}${v}^2`)}; doble producto: ${M(`${2 * a * b}${v}`)}; cuadrado del segundo: ${b * b}. Resultado: ${M(ans)}.`, 'Usa (a ± b)² = a² ± 2ab + b².');
        },
      },
      {
        title: 'Binomios conjugados y binomios con término común',
        theory: `
<h4>Binomios conjugados</h4>
<p>Son dos binomios que solo difieren en el signo de uno de sus términos:</p>
<div class="def">[[(a + b)(a - b) = a^2 - b^2]] → <b>diferencia de cuadrados</b></div>
<div class="ex">[[(4x + 7)(4x - 7) = 16x^2 - 49]]</div>
<h4>Binomios con término común</h4>
<div class="def">[[(x + a)(x + b) = x^2 + (a + b)x + ab]]</div>
<p>El cuadrado del término común, más la <b>suma</b> de los no comunes por el término común, más el <b>producto</b> de los no comunes.</p>
<div class="ex">[[(x + 5)(x - 3) = x^2 + 2x - 15]] porque [[5 + (-3) = 2]] y [[5(-3) = -15]].</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const a = ri(1, 6), b = ri(1, 9), ans = P([-b * b, 0, a * a]);
            return exprQ(`Desarrolla: ${M(par(bin(a, b)) + par(bin(a, -b)))}`, 'simp', ans, `Binomios conjugados: cuadrado del primero menos cuadrado del segundo = ${M(ans)}.`, '(a + b)(a − b) = a² − b².');
          }
          const p = nz(-9, 9); let q; do { q = nz(-9, 9); } while (q === p || q === -p);
          const ans = P([p * q, p + q, 1]);
          return exprQ(`Desarrolla: ${M(par(bin(1, p)) + par(bin(1, q)))}`, 'simp', ans, `Suma de no comunes: ${p + q}; producto: ${p * q}. Resultado: ${M(ans)}.`, 'x² + (suma)x + (producto).');
        },
      },
      {
        title: 'Cubo de un binomio y selección de patrones',
        theory: `
<div class="def">[[(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3]]<br>[[(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3]]</div>
<div class="ex">[[(x + 2)^3 = x^3 + 3(x^2)(2) + 3(x)(4) + 8 = x^3 + 6x^2 + 12x + 8]]</div>
<h4>¿Qué patrón uso?</h4>
<table class="tbl"><tr><th>Si ves…</th><th>Es…</th><th>Resultado</th></tr>
<tr><td>[[(a ± b)^2]]</td><td>Cuadrado de un binomio</td><td>Trinomio cuadrado perfecto</td></tr>
<tr><td>[[(a + b)(a - b)]]</td><td>Binomios conjugados</td><td>Diferencia de cuadrados</td></tr>
<tr><td>[[(x + a)(x + b)]]</td><td>Binomios con término común</td><td>Trinomio [[x^2 + bx + c]]</td></tr>
<tr><td>[[(a ± b)^3]]</td><td>Cubo de un binomio</td><td>Cuatrinomio cubo perfecto</td></tr></table>`,
        gen() {
          if (Math.random() < 0.6) {
            const a = ri(1, 2), b = nz(-4, 4), ans = P([b ** 3, 3 * a * b * b, 3 * a * a * b, a ** 3]);
            return exprQ(`Desarrolla: ${M(par(bin(a, b)) + '^3')}`, 'simp', ans, `${M('a^3 + 3a^2b + 3ab^2 + b^3')} con ${M(`a = ${a === 1 ? '' : a}x`)}, ${M(`b = ${b}`)}: ${M(ans)}.`, 'Usa (a + b)³ = a³ + 3a²b + 3ab² + b³ con cuidado de los signos.');
          }
          const a = ri(1, 4), b = ri(1, 9); let c; do { c = ri(1, 9); } while (c === b);
          const opts = [
            [par(bin(a, b)) + par(bin(a, -b)), 'Binomios conjugados'],
            [par(bin(a, -b)) + '^2', 'Cuadrado de un binomio'],
            [par(bin(1, b)) + par(bin(1, -c)), 'Binomios con término común'],
            [par(bin(1, b)) + '^3', 'Cubo de un binomio'],
          ];
          const [e, c2] = pick(opts);
          return choiceQ(`¿Qué producto notable es ${M(e)}?`, c2, opts.map((o) => o[1]), `${M(e)} corresponde a <b>${c2.toLowerCase()}</b>.`, 'Observa los signos y los exponentes.');
        },
      },
    ],
  },
  /* ---------------------------------------------------- U5 */
  {
    id: 5, title: 'Factorización de polinomios', icon: '🔍',
    color: '#06d6a0', color2: '#118ab2',
    intro: 'Factorizar es el proceso inverso de multiplicar: convertir una suma en un producto.',
    topics: [
      {
        title: 'Factor común de polinomios',
        theory: `
<p>Si todos los términos comparten un factor, se “saca” como factor común:</p>
<div class="def">[[ab + ac = a(b + c)]]</div>
<ol><li>Encuentra el MCD de los coeficientes.</li><li>Toma las letras comunes con su menor exponente.</li><li>Divide cada término entre ese factor común.</li></ol>
<div class="ex">[[12x^3 - 18x^2 + 6x = 6x(2x^2 - 3x + 1)]]</div>
<p>El factor común también puede ser un polinomio: [[x(a + b) + 3(a + b) = (a + b)(x + 3)]].</p>
<div class="tip">💡 Escribe tu respuesta como producto, por ejemplo <code>6x(2x^2 - 3x + 1)</code>. Comprueba multiplicando.</div>`,
        gen() {
          const g = ri(2, 8), k = ri(1, 3);
          let inner; do { inner = [nz(-7, 7), nz(-7, 7), pick([0, nz(-5, 5)])]; } while (gcd(gcd(inner[0], inner[1]), inner[2]) !== 1);
          const gm = Array(k).fill(0).concat([g]);
          const ans = mono(g, { x: k }) + par(P(inner));
          return exprQ(`Factoriza sacando el factor común: ${M(P(pmul(inner, gm)))}`, 'factor', ans, `El factor común es ${M(mono(g, { x: k }))}: ${M(ans)}.`, 'MCD de los coeficientes y la letra con menor exponente.', { placeholder: 'ej. 3x(2x - 5)' });
        },
      },
      {
        title: 'Agrupación de términos',
        theory: `
<p>Se usa cuando hay 4 términos sin factor común en todos, pero sí por parejas:</p>
<ol><li>Agrupa los términos en parejas que tengan factor común.</li><li>Saca el factor común de cada pareja.</li><li>Saca el binomio común.</li></ol>
<div class="ex">[[x^3 + 3x^2 + 2x + 6]]<br>[[= x^2(x + 3) + 2(x + 3)]]<br>[[= (x + 3)(x^2 + 2)]]</div>
<div class="ex">[[ax + ay + 5x + 5y = a(x + y) + 5(x + y) = (x + y)(a + 5)]]</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const p = nz(-9, 9), q = nz(-9, 9);
            const D = P(pmul([p, 1], [q, 0, 1]));
            const ans = par(bin(1, p)) + par(P([q, 0, 1]));
            return exprQ(`Factoriza por agrupación: ${M(D)}`, 'factor', ans, `Agrupamos: ${M(`x^2(${bin(1, p)}) ${q < 0 ? '-' : '+'} ${Math.abs(q)}(${bin(1, p)})`)} = ${M(ans)}.`, 'Agrupa los dos primeros y los dos últimos términos.', { minFactors: 2 });
          }
          const p = nz(-9, 9), q = nz(-9, 9);
          const terms = poly([[1, 'xy'], [q, 'x'], [p, 'y'], [p * q, '']]);
          const ans = par(poly([[1, 'x'], [p, '']])) + par(poly([[1, 'y'], [q, '']]));
          return exprQ(`Factoriza por agrupación: ${M(terms)}`, 'factor', ans, `${M(`x(y ${q < 0 ? '-' : '+'} ${Math.abs(q)}) ${p < 0 ? '-' : '+'} ${Math.abs(p)}(y ${q < 0 ? '-' : '+'} ${Math.abs(q)})`)} = ${M(ans)}.`, 'Agrupa términos que compartan una letra.', { minFactors: 2 });
        },
      },
      {
        title: 'Diferencia de cuadrados',
        theory: `
<div class="def">[[a^2 - b^2 = (a + b)(a - b)]]</div>
<ol><li>Saca la raíz cuadrada de cada término.</li><li>Escribe la suma de las raíces por su diferencia.</li></ol>
<div class="ex">[[49x^2 - 25 = (7x + 5)(7x - 5)]]</div>
<div class="ex">[[x^4 - 16 = (x^2 + 4)(x^2 - 4) = (x^2 + 4)(x + 2)(x - 2)]]</div>
<div class="tip">⚠️ Una <b>suma</b> de cuadrados como [[x^2 + 9]] no se factoriza con números reales.</div>`,
        gen() {
          let a, b; do { a = ri(1, 6); b = ri(1, 11); } while (gcd(a, b) !== 1);
          if (Math.random() < 0.3) {
            const ans = par(poly([[a, 'x'], [b, 'y']])) + par(poly([[a, 'x'], [-b, 'y']]));
            return exprQ(`Factoriza: ${M(poly([[a * a, 'x^2'], [-b * b, 'y^2']]))}`, 'factor', ans, `Raíces: ${M(mono(a, { x: 1 }))} y ${M(mono(b, { y: 1 }))}. Resultado: ${M(ans)}.`, 'a² − b² = (a + b)(a − b).', { minFactors: 2 });
          }
          const ans = par(bin(a, b)) + par(bin(a, -b));
          return exprQ(`Factoriza: ${M(P([-b * b, 0, a * a]))}`, 'factor', ans, `Raíces: ${M(mono(a, { x: 1 }))} y ${b}. Resultado: ${M(ans)}.`, 'Saca raíz cuadrada a cada término.', { minFactors: 2 });
        },
      },
      {
        title: 'Trinomio cuadrado perfecto',
        theory: `
<p>Un trinomio es <b>cuadrado perfecto (TCP)</b> si el primer y el último término son cuadrados perfectos positivos y el término de en medio es el <b>doble producto</b> de sus raíces.</p>
<div class="def">[[a^2 + 2ab + b^2 = (a + b)^2]]  y  [[a^2 - 2ab + b^2 = (a - b)^2]]</div>
<div class="ex">[[9x^2 - 24x + 16]]: raíces [[3x]] y [[4]]; doble producto [[2(3x)(4) = 24x]] ✔ → [[(3x - 4)^2]]</div>
<div class="tip">💡 El signo dentro del paréntesis es el signo del término de en medio.</div>`,
        gen() {
          let a, b; do { a = ri(1, 5); b = nz(-9, 9); } while (gcd(a, b) !== 1);
          const ans = par(bin(a, b)) + '^2';
          return exprQ(`Factoriza el trinomio cuadrado perfecto: ${M(P([b * b, 2 * a * b, a * a]))}`, 'factor', ans, `Raíces: ${M(mono(a, { x: 1 }))} y ${Math.abs(b)}; el signo del término central es ${b < 0 ? '−' : '+'}. Resultado: ${M(ans)}.`, 'Raíz del primero, signo del central, raíz del último, todo al cuadrado.', { minFactors: 2 });
        },
      },
      {
        title: 'Trinomios de la forma x² + bx + c',
        theory: `
<p>Buscamos dos números <b>m</b> y <b>n</b> que:</p>
<div class="def"><b>multiplicados</b> den [[c]] y <b>sumados</b> den [[b]] → [[x^2 + bx + c = (x + m)(x + n)]]</div>
<div class="ex">[[x^2 - 2x - 15]]: buscamos dos números que multiplicados den −15 y sumados −2: son −5 y 3.<br>[[x^2 - 2x - 15 = (x - 5)(x + 3)]]</div>
<div class="tip">💡 Si [[c]] es positivo, ambos números tienen el mismo signo (el de [[b]]). Si [[c]] es negativo, tienen signos distintos.</div>`,
        gen() {
          const p = nz(-9, 9), q = nz(-9, 9);
          const ans = par(bin(1, p)) + par(bin(1, q));
          return exprQ(`Factoriza: ${M(P([p * q, p + q, 1]))}`, 'factor', ans, `Dos números que multiplicados dan ${p * q} y sumados dan ${p + q}: ${p} y ${q}. Resultado: ${M(ans)}.`, 'Busca dos números: producto = término independiente, suma = coeficiente de x.', { minFactors: 2 });
        },
      },
      {
        title: 'Trinomios generales y combinación de técnicas',
        theory: `
<h4>Trinomio [[ax^2 + bx + c]] con [[a ≠ 1]] (método AC)</h4>
<ol><li>Multiplica [[a * c]].</li><li>Busca dos números que multiplicados den [[ac]] y sumados [[b]].</li><li>Separa el término central con esos números y factoriza por agrupación.</li></ol>
<div class="ex">[[6x^2 + 7x + 2]]: [[ac = 12]]; números 4 y 3.<br>[[6x^2 + 4x + 3x + 2 = 2x(3x + 2) + (3x + 2) = (3x + 2)(2x + 1)]]</div>
<h4>Combinación de técnicas</h4>
<p>Siempre empieza buscando <b>factor común</b>; después revisa si lo que queda se factoriza otra vez.</p>
<div class="ex">[[3x^2 - 27 = 3(x^2 - 9) = 3(x + 3)(x - 3)]]</div>
<div class="ex">[[2x^3 + 10x^2 + 12x = 2x(x^2 + 5x + 6) = 2x(x + 2)(x + 3)]]</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            let a, p, c, q; do { a = ri(2, 5); p = nz(-7, 7); c = ri(1, 3); q = nz(-7, 7); } while (gcd(a, p) !== 1 || gcd(c, q) !== 1);
            const D = pmul([p, a], [q, c]), ans = par(bin(a, p)) + par(bin(c, q));
            return exprQ(`Factoriza: ${M(P(D))}`, 'factor', ans, `Método AC: ${M(`ac = ${D[2] * D[0]}`)}. Resultado: ${M(ans)}.`, 'Usa el método AC o prueba combinaciones de factores.', { minFactors: 2 });
          }
          const g = ri(2, 5), p = nz(-6, 6), q = nz(-6, 6), xk = k === 2 ? 1 : 0;
          const inner = pmul([p, 1], [q, 1]);
          const D = pmul(inner, Array(xk).fill(0).concat([g]));
          const ans = mono(g, { x: xk }) + par(bin(1, p)) + par(bin(1, q));
          return exprQ(`Factoriza <b>completamente</b>: ${M(P(D))}`, 'factor', ans, `Primero factor común ${M(mono(g, { x: xk }))}: ${M(mono(g, { x: xk }) + par(P(inner)))}; luego el trinomio: ${M(ans)}.`, 'Primero saca factor común y luego factoriza lo que queda.', { minFactors: 2 });
        },
      },
    ],
  },
  /* ---------------------------------------------------- U6 */
  {
    id: 6, title: 'Igualdad, identidades y ecuaciones', icon: '⚖️',
    color: '#ef476f', color2: '#7209b7',
    intro: 'La balanza del álgebra: aprenderás a distinguir igualdades, identidades y ecuaciones, y a resolver ecuaciones lineales.',
    topics: [
      {
        title: 'Igualdad, ecuación e identidad',
        theory: `
<ul><li><b>Igualdad:</b> dos expresiones unidas por el signo =. Puede ser numérica: [[3 + 5 = 8]].</li>
<li><b>Identidad:</b> igualdad algebraica que se cumple <b>para cualquier valor</b> de las letras: [[2(x + 3) = 2x + 6]].</li>
<li><b>Ecuación:</b> igualdad que se cumple <b>solo para ciertos valores</b> (las soluciones): [[2x + 3 = 11]] solo se cumple con [[x = 4]].</li></ul>
<div class="def">En una ecuación, lo que está a la izquierda del = es el <b>primer miembro</b> y lo de la derecha el <b>segundo miembro</b>.</div>
<div class="tip">💡 Para saber si es identidad, simplifica ambos lados: si quedan iguales, es identidad.</div>`,
        gen() {
          const a = ri(2, 9), b = ri(1, 9), c = ri(10, 40);
          const opts = [
            [`${a}(x + ${b}) = ${a}x + ${a * b}`, 'Identidad'],
            [`(x + ${b})^2 = x^2 + ${2 * b}x + ${b * b}`, 'Identidad'],
            [`${a}x + ${b} = ${c}`, 'Ecuación'],
            [`x^2 = ${b * b}`, 'Ecuación'],
            [`${a} + ${b} = ${a + b}`, 'Igualdad numérica'],
            [`${a} * ${b} = ${a * b}`, 'Igualdad numérica'],
          ];
          const [e, c2] = pick(opts);
          return choiceQ(`¿Qué es ${M(e)}?`, c2, ['Identidad', 'Ecuación', 'Igualdad numérica', 'Desigualdad'], `${M(e)} es una <b>${c2.toLowerCase()}</b>.`, '¿Tiene letras? ¿Se cumple para todos los valores o solo para algunos?');
        },
      },
      {
        title: 'Propiedades de la igualdad',
        theory: `
<table class="tbl"><tr><th>Propiedad</th><th>Enunciado</th><th>Ejemplo</th></tr>
<tr><td><b>Reflexiva</b></td><td>Todo es igual a sí mismo: [[a = a]]</td><td>[[3x + 1 = 3x + 1]]</td></tr>
<tr><td><b>Simétrica</b></td><td>Si [[a = b]], entonces [[b = a]]</td><td>Si [[7 = x]], entonces [[x = 7]]</td></tr>
<tr><td><b>Transitiva</b></td><td>Si [[a = b]] y [[b = c]], entonces [[a = c]]</td><td>Si [[x = y]] y [[y = 5]], entonces [[x = 5]]</td></tr>
<tr><td><b>Uniformidad</b></td><td>Si a ambos lados de una igualdad se hace la <b>misma operación</b>, se conserva la igualdad</td><td>Si [[x - 4 = 6]], entonces [[x - 4 + 4 = 6 + 4]]</td></tr></table>
<div class="tip">💡 La uniformidad es la base para resolver ecuaciones: lo que hagas de un lado, hazlo del otro (como una balanza).</div>`,
        gen() {
          const n = ri(2, 15), m = ri(2, 15), a = ri(2, 9);
          const opts = [
            [`${a}x + ${n} = ${a}x + ${n}`, 'Reflexiva'],
            [`Si ${n} = x, entonces x = ${n}`, 'Simétrica'],
            [`Si a = ${n} y ${n} = b, entonces a = b`, 'Transitiva'],
            [`Si x - ${n} = ${m}, entonces x - ${n} + ${n} = ${m} + ${n}`, 'Uniformidad'],
            [`Si x/${a} = ${m}, entonces ${a}(x/${a}) = ${a}(${m})`, 'Uniformidad'],
            [`Si y = 2x y 2x = ${n}, entonces y = ${n}`, 'Transitiva'],
          ];
          const [e, c] = pick(opts);
          return choiceQ(`¿Qué propiedad de la igualdad se aplica? <br>${M(e)}`, c, ['Reflexiva', 'Simétrica', 'Transitiva', 'Uniformidad'], `Se aplica la propiedad <b>${c.toLowerCase()}</b>.`, 'Revisa la tabla de propiedades en la teoría.');
        },
      },
      {
        title: 'Ecuaciones lineales como apoyo a los modelos',
        theory: `
<p>Una <b>ecuación lineal</b> (de primer grado) tiene la incógnita con exponente 1. Para resolverla:</p>
<ol><li>Elimina paréntesis.</li><li>Pasa los términos con [[x]] a un lado y los números al otro (uniformidad).</li><li>Reduce y despeja dividiendo entre el coeficiente.</li><li><b>Comprueba</b> sustituyendo.</li></ol>
<div class="ex">[[5x - 7 = 2x + 8]] → [[5x - 2x = 8 + 7]] → [[3x = 15]] → [[x = 5]]. Comprobación: [[5(5) - 7 = 18 = 2(5) + 8]] ✔</div>
<h4>Modelar con ecuaciones</h4>
<div class="ex"><b>Problema:</b> la suma de tres números consecutivos es 87. ¿Cuál es el menor?<br>
Números: [[x]], [[x + 1]], [[x + 2]] → [[3x + 3 = 87]] → [[x = 28]].</div>
<div class="ex"><b>Problema:</b> el largo de un rectángulo mide 4 cm más que el ancho y su perímetro es 40 cm.<br>
[[2x + 2(x + 4) = 40]] → [[4x + 8 = 40]] → [[x = 8]] cm (ancho), largo 12 cm.</div>`,
        gen() {
          const k = ri(0, 4), x = nz(-9, 12);
          if (k === 0) { const a = ri(2, 9), b = nz(-20, 20), c = a * x + b; return numQ(`Resuelve: ${M(`${bin(a, b)} = ${c}`)}`, x, `${M(`${a}x = ${c - b}`)} → ${M(`x = ${x}`)}.`, 'Pasa el número al otro lado y divide entre el coeficiente.', { label: 'x =' }); }
          if (k === 1) { const a = ri(3, 9); let c; do { c = ri(1, 8); } while (c === a); const b = nz(-15, 15), d = (a - c) * x + b; return numQ(`Resuelve: ${M(`${bin(a, b)} = ${bin(c, d)}`)}`, x, `${M(`${a}x - ${c}x = ${d} ${b < 0 ? '+' : '-'} ${Math.abs(b)}`)} → ${M(`${a - c}x = ${d - b}`)} → ${M(`x = ${x}`)}.`, 'Junta las x en un lado y los números en el otro.', { label: 'x =' }); }
          if (k === 2) { const a = ri(2, 6), b = nz(-8, 8), c = a * (x + b); return numQ(`Resuelve: ${M(`${a}(${bin(1, b)}) = ${c}`)}`, x, `${M(`x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${c / a}`)} → ${M(`x = ${x}`)}.`, 'Divide ambos lados entre el número de afuera, o distribuye.', { label: 'x =' }); }
          if (k === 3) { const n = ri(10, 60), cnt = pick([3, 4]), S = cnt * n + (cnt * (cnt - 1)) / 2; return numQ(`La suma de ${cnt} números enteros consecutivos es ${S}. ¿Cuál es el <b>menor</b> de ellos?`, n, `${M(`x + (x + 1) + ... = ${cnt}x + ${(cnt * (cnt - 1)) / 2} = ${S}`)} → ${M(`x = ${n}`)}.`, `Llama x al menor; los demás son x + 1, x + 2…`); }
          const w = ri(3, 20), d = ri(2, 10), per = 2 * w + 2 * (w + d);
          return numQ(`El largo de un rectángulo mide ${d} cm más que su ancho. Si el perímetro es ${per} cm, ¿cuánto mide el <b>ancho</b>?`, w, `${M(`2x + 2(x + ${d}) = ${per}`)} → ${M(`4x = ${per - 2 * d}`)} → ${M(`x = ${w}`)} cm.`, 'Perímetro = 2·ancho + 2·largo.', { label: 'Ancho (cm) =' });
        },
      },
    ],
  },
  /* ---------------------------------------------------- U7 */
  {
    id: 7, title: 'Álgebra en situaciones cotidianas', icon: '🛒',
    color: '#ffbe0b', color2: '#fb5607',
    intro: 'El álgebra en tu vida diaria: dinero, cocina y compras.',
    topics: [
      {
        title: 'Presupuesto personal con expresiones algebraicas',
        theory: `
<p>Un <b>presupuesto</b> compara lo que ganas (ingresos) con lo que gastas (egresos). Con álgebra podemos modelar gastos que cambian.</p>
<div class="def"><b>Ahorro = Ingresos − Gastos</b></div>
<div class="ex"><b>Ejemplo:</b> recibes $600 a la semana. Gastas $35 diarios en transporte durante 5 días y [[x]] pesos en comida por semana.<br>
Ahorro: [[600 - 5(35) - x = 425 - x]]. Si en comida gastas $180, ahorras [[425 - 180 = 245]] pesos.</div>
<div class="ex"><b>Gasto variable:</b> un plan de celular cuesta $150 fijos más $2 por cada MB extra ([[m]]): [[C = 150 + 2m]].</div>
<div class="tip">💡 Identifica qué cantidades son <b>fijas</b> (constantes) y cuáles <b>cambian</b> (variables).</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const I = ri(4, 12) * 100, t = ri(2, 6) * 5, d = 5, f = ri(5, 20) * 10;
            const ans = I - t * d - f;
            return numQ(`Recibes ${money(I)} a la semana. Gastas ${money(t)} diarios en transporte durante ${d} días y ${money(f)} en comida a la semana. ¿Cuánto <b>ahorras</b> a la semana?`, ans, `${M(`${I} - ${d}(${t}) - ${f} = ${ans}`)}. Ahorras ${money(ans)}.`, 'Ahorro = ingreso − todos los gastos.', { label: 'Ahorro ($) =' });
          }
          if (k === 1) {
            const F = ri(10, 30) * 10, c = ri(2, 15);
            return exprQ(`Un gimnasio cobra ${money(F)} de inscripción más ${money(c)} por cada visita. Escribe la expresión del costo total para ${M('v')} visitas.`, 'expr', `${F} + ${c}v`, `${M(`C = ${F} + ${c}v`)}.`, 'Costo fijo + costo por visita × número de visitas.', { placeholder: 'ej. 200 + 5v' });
          }
          const F = ri(10, 30) * 10, c = ri(2, 15), v = ri(4, 20);
          return numQ(`Tu plan cuesta ${money(F)} fijos más ${money(c)} por cada hora extra ${M('h')}: ${M(`C = ${F} + ${c}h`)}. ¿Cuánto pagas si usas ${v} horas extra?`, F + c * v, `${M(`C = ${F} + ${c}(${v}) = ${F + c * v}`)}.`, 'Sustituye h en la fórmula.', { label: 'Costo ($) =' });
        },
      },
      {
        title: 'Ajuste proporcional de recetas',
        theory: `
<p>Las recetas usan <b>proporcionalidad directa</b>: si duplicas las porciones, duplicas cada ingrediente.</p>
<div class="def"><b>Factor de escala</b> = porciones deseadas ÷ porciones originales<br>Cantidad nueva = cantidad original × factor</div>
<div class="ex"><b>Ejemplo:</b> una receta para 4 personas lleva 300 g de harina. ¿Para 10 personas?<br>
Factor: [[10/4 = 2.5]] → [[300 * 2.5 = 750]] g.</div>
<div class="ex"><b>Modelo algebraico:</b> por persona se usan [[300/4 = 75]] g, así que para [[n]] personas: [[H = 75n]].</div>
<div class="tip">💡 Primero calcula cuánto se necesita para <b>una</b> porción (valor unitario).</div>`,
        gen() {
          const k = ri(0, 1), p = pick([2, 4, 5, 6, 8]), per = pick([25, 30, 40, 50, 60, 75]), Q = per * p;
          const ing = pick(['harina (g)', 'azúcar (g)', 'leche (ml)', 'arroz (g)', 'mantequilla (g)']);
          if (k === 0) {
            let n; do { n = ri(2, 16); } while (n === p);
            return numQ(`Una receta para ${p} personas lleva ${Q} de ${ing.split(' ')[0]} ${ing.split(' ')[1]}. ¿Cuánto se necesita para <b>${n} personas</b>?`, per * n, `Por persona: ${M(`${Q}/${p} = ${per}`)}. Para ${n}: ${M(`${per} * ${n} = ${per * n}`)}.`, 'Calcula primero la cantidad por persona.', { label: 'Cantidad =' });
          }
          return exprQ(`Una receta para ${p} personas lleva ${Q} de ${ing.split(' ')[0]} ${ing.split(' ')[1]}. Escribe la expresión de la cantidad necesaria para ${M('n')} personas.`, 'expr', `${per}n`, `Por persona: ${per}. Expresión: ${M(`${per}n`)}.`, 'Cantidad por persona × n.', { placeholder: 'ej. 40n' });
        },
      },
      {
        title: 'Precios finales, porcentajes y ecuaciones',
        theory: `
<div class="def"><b>Porcentaje:</b> [[p%]] de una cantidad = cantidad × [[p/100]].</div>
<ul><li><b>Descuento</b> del [[d%]]: precio final = [[P(1 - d/100)]].</li>
<li><b>Aumento o IVA</b> del 16%: precio final = [[P(1.16)]].</li></ul>
<div class="ex"><b>Ejemplo:</b> unos tenis de $1,200 con 25% de descuento: [[1200(0.75) = 900]]. Si después se aplica IVA: [[900(1.16) = 1044]].</div>
<h4>Encontrar el precio original con una ecuación</h4>
<div class="ex">Pagaste $680 por una chamarra con 15% de descuento. ¿Cuánto costaba?<br>[[0.85x = 680]] → [[x = 680/0.85 = 800]] pesos.</div>
<div class="tip">⚠️ Un descuento del 20% seguido de otro del 10% <b>no</b> es un 30%: es [[0.8 * 0.9 = 0.72]], o sea 28%.</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const P0 = ri(8, 60) * 50, d = pick([10, 15, 20, 25, 30, 40, 50]), f = Math.round(P0 * (1 - d / 100) * 100) / 100;
            return numQ(`Un artículo cuesta ${money(P0)} y tiene ${d}% de descuento. ¿Cuál es el <b>precio final</b>?`, f, `${M(`${P0}(1 - ${d / 100}) = ${P0}(${(1 - d / 100).toFixed(2)}) = ${f}`)}.`, `Multiplica por (1 − ${d}/100).`, { label: 'Precio ($) =', tol: 0.011 });
          }
          if (k === 1) {
            const P0 = ri(4, 40) * 50, f = Math.round(P0 * 1.16 * 100) / 100;
            return numQ(`Un producto cuesta ${money(P0)} <b>antes de IVA</b> (16%). ¿Cuál es el precio con IVA?`, f, `${M(`${P0}(1.16) = ${f}`)}.`, 'Multiplica por 1.16.', { label: 'Precio ($) =', tol: 0.011 });
          }
          const x = ri(6, 50) * 100, d = pick([10, 15, 20, 25, 30, 40]), paid = Math.round(x * (1 - d / 100) * 100) / 100;
          return numQ(`Pagaste ${money(paid)} por un producto que tenía ${d}% de descuento. Plantea una ecuación y encuentra el <b>precio original</b>.`, x, `${M(`${(1 - d / 100).toFixed(2)}x = ${paid}`)} → ${M(`x = ${x}`)}.`, `Si se descontó el ${d}%, pagaste el ${100 - d}% del precio original.`, { label: 'Precio original ($) =', tol: 0.011 });
        },
      },
    ],
  },
  ];

  /** Examen de la unidad: n preguntas repartidas entre sus temas */
  function buildExam(unit, n) {
    const qs = [];
    const order = shuffle(unit.topics.map((_, i) => i));
    for (let i = 0; i < n; i++) {
      const ti = order[i % order.length];
      const q = unit.topics[ti].gen();
      q.topic = ti;
      qs.push(q);
    }
    return shuffle(qs);
  }

  /* ---------------- materias (cursos) ---------------- */
  const COURSES = [];
  /** Registra una materia. base: número que se suma a cada unidad para que su id sea único (0, 100, 200…) */
  function addCourse(c) {
    c.units.forEach((u, i) => { u.num = i + 1; u.id = c.base + i + 1; u.course = c.id; });
    COURSES.push(c);
    COURSES.sort((a, b) => a.base - b.base);
  }
  addCourse({ id: 'algebra', base: 0, grade: '10th', title: 'Introducción al Álgebra', icon: '🔤', units: UNITS });

  const allUnits = () => COURSES.flatMap((c) => c.units);
  const unitById = (id) => allUnits().find((u) => u.id === +id);
  const courseById = (id) => COURSES.find((c) => c.id === id);
  /** La materia se elige por el grado del grupo: "11th A" → materia de 11th */
  const courseForGroup = (g) => COURSES.find((c) => String(g || '').trim().toLowerCase().startsWith(c.grade.toLowerCase())) || COURSES[0];

  // fracción simplificada como texto: fr(6, -8) → "-3/4"
  function fr(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; }
  const eqQ = (q, ans, sol, hint, extra = {}) => ({ q, fields: [{ kind: 'eq', ans, label: extra.label || '' }], sol, hint, placeholder: extra.placeholder || 'ej. y = 2x + 3' });
  const numsQ = (q, labels, answers, sol, hint, tol) => ({ q, fields: labels.map((label, i) => ({ kind: 'num', ans: answers[i], label, tol })), sol, hint });
  // (x - h)^2 con signo correcto
  const sq = (v, h) => (h === 0 ? `${v}^2` : `(${v} ${h > 0 ? '-' : '+'} ${Math.abs(h)})^2`);
  const sh = (v, h) => (h === 0 ? v : `(${v} ${h > 0 ? '-' : '+'} ${Math.abs(h)})`);
  const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

  global.CONTENT = {
    UNITS, COURSES, addCourse, allUnits, unitById, courseById, courseForGroup, buildExam,
    H: { ri, nz, pick, shuffle, gcd, M, money, vp, poly, P, pmul, padd, mono, par, bin, numQ, exprQ, choiceQ, eqQ, numsQ, fr, sq, sh, round },
  };
})(typeof window !== 'undefined' ? window : globalThis);
