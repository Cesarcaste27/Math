/* =========================================================
   11th · TRIGONOMETRÍA Y GEOMETRÍA ANALÍTICA
   ========================================================= */
(function (global) {
  'use strict';
  const C = global.CONTENT;
  const { ri, nz, pick, shuffle, M, poly, numQ, choiceQ, eqQ, numsQ, fr, sq, sh, round, exprQ } = C.H;
  const rad = (d) => (d * Math.PI) / 180;
  const pt = (x, y) => M(`(${x}, ${y})`);
  const lin = (A, B, Cc) => poly([[A, 'x'], [B, 'y'], [Cc, '']]) + ' = 0';
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]];
  const SIN = { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1' };
  const COS = { 0: '1', 30: '√3/2', 45: '√2/2', 60: '1/2', 90: '0' };
  const TAN = { 0: '0', 30: '√3/3', 45: '1', 60: '√3' };
  const signed = (v) => (v < 0 ? `(${v})` : `${v}`);

  const units = [
  /* ================= U1 ================= */
  {
    title: 'Puntos, rectas y construcciones', icon: '📍', color: '#ff3d7f', color2: '#ff9a3d',
    intro: 'El plano cartesiano convierte la geometría en números: ubicaremos puntos, mediremos distancias y estudiaremos rectas y circunferencias.',
    topics: [
      {
        title: 'Puntos, coordenadas y distancias',
        theory: `
<p>Cada punto del plano se identifica con un par ordenado [[P(x, y)]]: primero la abscisa (horizontal) y luego la ordenada (vertical). Los ejes dividen el plano en <b>cuatro cuadrantes</b>.</p>
<table class="tbl"><tr><th>Cuadrante</th><th>Signos</th><th>Ejemplo</th></tr>
<tr><td>I</td><td>(+, +)</td><td>(3, 5)</td></tr><tr><td>II</td><td>(−, +)</td><td>(−2, 4)</td></tr>
<tr><td>III</td><td>(−, −)</td><td>(−1, −6)</td></tr><tr><td>IV</td><td>(+, −)</td><td>(5, −3)</td></tr></table>
<div class="def"><b>Distancia entre dos puntos</b> (teorema de Pitágoras):<br>[[d = √((x_2 - x_1)^2 + (y_2 - y_1)^2)]]</div>
<div class="def"><b>Punto medio</b> de un segmento: [[M = ((x_1 + x_2)/2, (y_1 + y_2)/2)]]</div>
<div class="ex"><b>Ejemplo:</b> A(1, 2) y B(7, 10): [[d = √(6^2 + 8^2) = √100 = 10]]; punto medio [[M = (4, 6)]].</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const [a, b, c] = pick(TRIPLES), sw = Math.random() < 0.5, dx = sw ? b : a, dy = sw ? a : b;
            const x1 = nz(-6, 6), y1 = nz(-6, 6), x2 = x1 + pick([1, -1]) * dx, y2 = y1 + pick([1, -1]) * dy;
            return numQ(`Calcula la distancia entre ${M('A')}${pt(x1, y1)} y ${M('B')}${pt(x2, y2)}.`, c, `${M(`d = √((${x2} - ${signed(x1)})^2 + (${y2} - ${signed(y1)})^2) = √(${dx * dx} + ${dy * dy}) = ${c}`)}.`, 'd = √((x₂ − x₁)² + (y₂ − y₁)²)', { label: 'd =' });
          }
          if (k === 1) {
            const x1 = nz(-8, 8), y1 = nz(-8, 8), x2 = x1 + 2 * nz(-5, 5), y2 = y1 + 2 * nz(-5, 5);
            return numsQ(`Encuentra el <b>punto medio</b> del segmento con extremos ${pt(x1, y1)} y ${pt(x2, y2)}.`, ['x =', 'y ='], [(x1 + x2) / 2, (y1 + y2) / 2], `${M(`M = ((${x1} + ${signed(x2)})/2, (${y1} + ${signed(y2)})/2) = (${(x1 + x2) / 2}, ${(y1 + y2) / 2})`)}.`, 'Promedia las x y promedia las y.');
          }
          const x = nz(-9, 9), y = nz(-9, 9);
          const q = x > 0 ? (y > 0 ? 'I' : 'IV') : (y > 0 ? 'II' : 'III');
          return choiceQ(`¿En qué cuadrante está el punto ${pt(x, y)}?`, `Cuadrante ${q}`, ['Cuadrante I', 'Cuadrante II', 'Cuadrante III', 'Cuadrante IV'], `Signos (${x > 0 ? '+' : '−'}, ${y > 0 ? '+' : '−'}): cuadrante <b>${q}</b>.`, 'Fíjate en el signo de cada coordenada.');
        },
      },
      {
        title: 'Rectas, segmentos y posiciones relativas',
        theory: `
<p>Una <b>recta</b> se extiende sin fin en ambas direcciones; un <b>segmento</b> es la parte de recta entre dos puntos.</p>
<div class="def"><b>Pendiente</b> (inclinación) de la recta que pasa por [[(x_1, y_1)]] y [[(x_2, y_2)]]:<br>[[m = (y_2 - y_1)/(x_2 - x_1)]]</div>
<ul><li>[[m > 0]]: la recta sube · [[m < 0]]: baja · [[m = 0]]: horizontal · vertical: pendiente no definida.</li></ul>
<h4>Posiciones relativas de dos rectas</h4>
<table class="tbl"><tr><th>Posición</th><th>Condición</th></tr>
<tr><td><b>Paralelas</b></td><td>misma pendiente: [[m_1 = m_2]]</td></tr>
<tr><td><b>Perpendiculares</b></td><td>[[m_1 * m_2 = -1]]</td></tr>
<tr><td><b>Secantes (oblicuas)</b></td><td>pendientes distintas y no perpendiculares</td></tr></table>
<div class="tip">💡 Para la recta [[Ax + By + C = 0]] la pendiente es [[m = -A/B]].</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const x1 = nz(-7, 7), y1 = nz(-7, 7), x2 = x1 + nz(-6, 6), y2 = y1 + nz(-8, 8);
            return numQ(`Calcula la <b>pendiente</b> de la recta que pasa por ${pt(x1, y1)} y ${pt(x2, y2)}. (Puedes escribir una fracción, ej. 3/4)`, (y2 - y1) / (x2 - x1), `${M(`m = (${y2} - ${signed(y1)})/(${x2} - ${signed(x1)}) = ${fr(y2 - y1, x2 - x1)}`)}.`, 'm = (y₂ − y₁)/(x₂ − x₁)', { label: 'm =' });
          }
          const A = nz(-5, 5), B = nz(-5, 5), k = pick([2, 3, -2]), t = ri(0, 2);
          let A2, B2, ans;
          if (t === 0) { A2 = A * k; B2 = B * k; ans = 'Paralelas'; }
          else if (t === 1) { A2 = -B; B2 = A; ans = 'Perpendiculares'; }
          else { do { A2 = nz(-5, 5); B2 = nz(-5, 5); } while (A * B2 === A2 * B || A * A2 + B * B2 === 0); ans = 'Secantes (ni paralelas ni perpendiculares)'; }
          const C1 = nz(-9, 9); let C2; do { C2 = nz(-9, 9); } while (t === 0 && C2 === C1 * k);
          return choiceQ(`¿Cuál es la posición relativa de las rectas ${M(lin(A, B, C1))} y ${M(lin(A2, B2, C2))}?`, ans, ['Paralelas', 'Perpendiculares', 'Secantes (ni paralelas ni perpendiculares)', 'Coincidentes'], `Pendientes: ${M(`m_1 = ${fr(-A, B)}`)}, ${M(`m_2 = ${fr(-A2, B2)}`)}. Son <b>${ans.toLowerCase()}</b>.`, 'Calcula m = −A/B para cada recta.');
        },
      },
      {
        title: 'Circunferencia, tangentes y secantes',
        theory: `
<p>Una <b>circunferencia</b> es el conjunto de puntos que están a la misma distancia (el <b>radio</b> [[r]]) de un punto fijo (el <b>centro</b>).</p>
<ul><li><b>Cuerda:</b> segmento que une dos puntos de la circunferencia. El <b>diámetro</b> es la cuerda más larga: [[2r]].</li>
<li><b>Recta secante:</b> corta a la circunferencia en 2 puntos.</li>
<li><b>Recta tangente:</b> la toca en 1 solo punto y es <b>perpendicular al radio</b> en ese punto.</li>
<li><b>Recta exterior:</b> no la toca.</li></ul>
<div class="def">Si [[d]] es la distancia del centro a la recta: [[d < r]] secante · [[d = r]] tangente · [[d > r]] exterior.</div>
<div class="ex"><b>Longitud de una tangente</b> desde un punto exterior P: como el radio y la tangente forman un ángulo recto, [[t = √(d^2 - r^2)]], donde [[d]] es la distancia de P al centro.</div>
<div class="tip">💡 Perímetro: [[L = 2πr]] · Área: [[A = πr^2]].</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const r = ri(3, 12), t = ri(0, 2), d = t === 0 ? r - ri(1, r - 1) : t === 1 ? r : r + ri(1, 6);
            const ans = ['Secante (2 puntos)', 'Tangente (1 punto)', 'Exterior (no la toca)'][t];
            return choiceQ(`Una circunferencia tiene radio ${r} cm y una recta está a ${d} cm de su centro. ¿Qué tipo de recta es?`, ans, ['Secante (2 puntos)', 'Tangente (1 punto)', 'Exterior (no la toca)', 'Diámetro'], `Comparamos ${M(`d = ${d}`)} con ${M(`r = ${r}`)}: es <b>${ans.toLowerCase()}</b>.`, 'Compara la distancia al centro con el radio.');
          }
          if (k === 1) {
            const [r, t, d] = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]]);
            return numQ(`Desde un punto P situado a ${d} cm del centro de una circunferencia de radio ${r} cm se traza una tangente. ¿Cuánto mide el segmento tangente?`, t, `${M(`t = √(${d}^2 - ${r}^2) = √${d * d - r * r} = ${t}`)} cm.`, 'Radio y tangente son perpendiculares: usa Pitágoras.', { label: 't (cm) =' });
          }
          const r = ri(2, 15), what = pick(['perímetro', 'área']);
          const v = what === 'área' ? Math.PI * r * r : 2 * Math.PI * r;
          return numQ(`Calcula el <b>${what}</b> de una circunferencia de radio ${r} cm (usa π ≈ 3.1416, redondea a 2 decimales).`, round(v), `${what === 'área' ? M(`A = π(${r})^2`) : M(`L = 2π(${r})`)} ≈ ${round(v)}.`, what === 'área' ? 'A = πr²' : 'L = 2πr', { label: what + ' =', tol: 0.1 });
        },
      },
      {
        title: 'Construcción de figuras y lugares geométricos',
        theory: `
<p>Un <b>lugar geométrico</b> es el conjunto de todos los puntos que cumplen una misma condición. Muchas figuras se definen así:</p>
<table class="tbl"><tr><th>Condición que cumplen los puntos</th><th>Lugar geométrico</th></tr>
<tr><td>Están a la misma distancia de un punto fijo</td><td><b>Circunferencia</b></td></tr>
<tr><td>Equidistan de dos puntos fijos A y B</td><td><b>Mediatriz</b> del segmento AB</td></tr>
<tr><td>Equidistan de los lados de un ángulo</td><td><b>Bisectriz</b></td></tr>
<tr><td>Equidistan de un punto (foco) y una recta (directriz)</td><td><b>Parábola</b></td></tr>
<tr><td>La <b>suma</b> de distancias a dos focos es constante</td><td><b>Elipse</b></td></tr>
<tr><td>La <b>diferencia</b> de distancias a dos focos es constante</td><td><b>Hipérbola</b></td></tr></table>
<h4>Área de un triángulo con coordenadas</h4>
<div class="def">Con vértices [[(x_1,y_1), (x_2,y_2), (x_3,y_3)]]:<br>[[A = |x_1(y_2 - y_3) + x_2(y_3 - y_1) + x_3(y_1 - y_2)| / 2]]</div>
<div class="tip">💡 Con regla y compás se construyen la mediatriz, la bisectriz, perpendiculares y paralelas: ¡todo son lugares geométricos!</div>`,
        gen() {
          if (Math.random() < 0.55) {
            const pool = [
              ['están a 5 cm de un punto fijo O', 'Circunferencia'],
              ['equidistan de dos puntos fijos A y B', 'Mediatriz'],
              ['equidistan de los dos lados de un ángulo', 'Bisectriz'],
              ['equidistan de un punto fijo y de una recta fija', 'Parábola'],
              ['cumplen que la suma de sus distancias a dos puntos fijos es constante', 'Elipse'],
              ['cumplen que la diferencia de sus distancias a dos puntos fijos es constante', 'Hipérbola'],
            ];
            const [cond, ans] = pick(pool);
            return choiceQ(`¿Cuál es el lugar geométrico de los puntos que ${cond}?`, ans, pool.map((p) => p[1]), `Es la definición de <b>${ans.toLowerCase()}</b>.`, 'Revisa la tabla de lugares geométricos.');
          }
          let x1, y1, x2, y2, x3, y3, D;
          do { x1 = ri(-6, 6); y1 = ri(-6, 6); x2 = ri(-6, 6); y2 = ri(-6, 6); x3 = ri(-6, 6); y3 = ri(-6, 6); D = x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2); } while (D === 0);
          return numQ(`Calcula el <b>área</b> del triángulo con vértices ${pt(x1, y1)}, ${pt(x2, y2)} y ${pt(x3, y3)}.`, Math.abs(D) / 2, `${M(`A = |${x1}(${y2} - ${signed(y3)}) + ${x2}(${y3} - ${signed(y1)}) + ${x3}(${y1} - ${signed(y2)})|/2 = ${Math.abs(D)}/2 = ${Math.abs(D) / 2}`)} u².`, 'Usa la fórmula del área con coordenadas.', { label: 'Área =' });
        },
      },
    ],
  },
  /* ================= U2 ================= */
  {
    title: 'Razones e identidades trigonométricas', icon: '📐', color: '#7b2ff7', color2: '#f107a3',
    intro: 'Las razones trigonométricas relacionan los ángulos con los lados de un triángulo: con ellas medimos alturas y distancias imposibles de medir directamente.',
    topics: [
      {
        title: 'Razones trigonométricas en triángulos rectángulos',
        theory: `
<p>En un triángulo rectángulo, para un ángulo agudo [[θ]]: <b>CO</b> = cateto opuesto, <b>CA</b> = cateto adyacente, <b>H</b> = hipotenusa.</p>
<table class="tbl"><tr><th>Razón</th><th>Definición</th><th>Recíproca</th></tr>
<tr><td>Seno</td><td>[[sen θ = CO/H]]</td><td>[[csc θ = H/CO]]</td></tr>
<tr><td>Coseno</td><td>[[cos θ = CA/H]]</td><td>[[sec θ = H/CA]]</td></tr>
<tr><td>Tangente</td><td>[[tan θ = CO/CA]]</td><td>[[cot θ = CA/CO]]</td></tr></table>
<div class="tip">💡 Regla para recordar: <b>SOH-CAH-TOA</b> (Seno = Opuesto/Hipotenusa, Coseno = Adyacente/Hipotenusa, Tangente = Opuesto/Adyacente).</div>
<div class="ex"><b>Ejemplo:</b> catetos 6 y 8, hipotenusa 10. Para el ángulo opuesto al 6: [[sen θ = 6/10 = 3/5]], [[cos θ = 8/10 = 4/5]], [[tan θ = 6/8 = 3/4]].</div>
<div class="ex"><b>Encontrar un lado:</b> hipotenusa 20 y [[θ = 35°]]: [[CO = 20 sen 35° ≈ 11.47]].<br><b>Encontrar un ángulo:</b> [[θ = arctan(CO/CA)]] (tecla tan⁻¹ en modo DEG).</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const [a, b, c] = pick(TRIPLES), f = pick(['sen', 'cos', 'tan']);
            const ans = { sen: a / c, cos: b / c, tan: a / b }[f], txt = { sen: fr(a, c), cos: fr(b, c), tan: fr(a, b) }[f];
            return numQ(`En un triángulo rectángulo, el cateto opuesto al ángulo ${M('θ')} mide ${a}, el adyacente ${b} y la hipotenusa ${c}. Calcula ${M(f + ' θ')} (como fracción).`, ans, `${M(`${f} θ = ${txt}`)}.`, 'SOH-CAH-TOA.', { label: f + ' θ =' });
          }
          if (k === 1) {
            const h = ri(8, 40), th = pick([20, 25, 35, 40, 50, 55, 65, 70]), f = pick(['sen', 'cos']);
            const v = round(h * (f === 'sen' ? Math.sin(rad(th)) : Math.cos(rad(th))));
            return numQ(`La hipotenusa de un triángulo rectángulo mide ${h} cm y uno de sus ángulos agudos mide ${th}°. ¿Cuánto mide el cateto <b>${f === 'sen' ? 'opuesto' : 'adyacente'}</b> a ese ángulo? (2 decimales)`, v, `${M(`${f === 'sen' ? 'CO' : 'CA'} = ${h} * ${f}(${th}°) ≈ ${v}`)} cm.`, f === 'sen' ? 'CO = H · sen θ' : 'CA = H · cos θ', { label: 'cm =', tol: 0.05 });
          }
          const o = ri(3, 20), a = ri(3, 20), v = round((Math.atan(o / a) * 180) / Math.PI, 1);
          return numQ(`Los catetos de un triángulo rectángulo miden ${o} (opuesto a ${M('θ')}) y ${a} (adyacente). ¿Cuánto mide ${M('θ')} en grados? (1 decimal)`, v, `${M(`θ = arctan(${o}/${a}) ≈ ${v}°`)}.`, 'Usa tan⁻¹ en la calculadora con modo DEG.', { label: 'θ (°) =', tol: 0.15 });
        },
      },
      {
        title: 'Ángulos, radianes y circunferencia unitaria',
        theory: `
<p>Los ángulos se miden en <b>grados</b> o en <b>radianes</b>. Una vuelta completa es [[360° = 2π]] rad.</p>
<div class="def">[[180° = π rad]] → grados a radianes: multiplica por [[π/180]] · radianes a grados: multiplica por [[180/π]].</div>
<table class="tbl"><tr><th>Grados</th><td>30°</td><td>45°</td><td>60°</td><td>90°</td><td>180°</td><td>270°</td><td>360°</td></tr>
<tr><th>Radianes</th><td>[[π/6]]</td><td>[[π/4]]</td><td>[[π/3]]</td><td>[[π/2]]</td><td>[[π]]</td><td>[[3π/2]]</td><td>[[2π]]</td></tr></table>
<h4>Circunferencia unitaria</h4>
<p>Es la circunferencia de radio 1 con centro en el origen. El punto que corresponde al ángulo [[θ]] es [[P(cos θ, sen θ)]]. Así se definen seno y coseno para <b>cualquier ángulo</b>.</p>
<ul><li>Cuadrante I (0° a 90°): sen +, cos + · II (90° a 180°): sen +, cos −</li><li>III (180° a 270°): sen −, cos − · IV (270° a 360°): sen −, cos +</li></ul>
<div class="tip">💡 Escribe radianes con π, por ejemplo <code>2π/3</code> o <code>2*π/3</code>.</div>`,
        gen() {
          const k = ri(0, 3), D = pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]);
          if (k === 0) return numQ(`Convierte ${D}° a radianes (puedes escribir π, ej. <code>3π/4</code>).`, rad(D), `${M(`${D} * π/180 = ${fr(D, 180) === '1' ? '' : fr(D, 180)}π`)} rad.`, 'Multiplica por π/180 y simplifica.', { label: 'rad =', tol: 0.002 });
          if (k === 1) { const f = fr(D, 180), txt = (f.includes('/') ? f.replace('/', 'π/') : f + 'π').replace(/^1π/, 'π'); return numQ(`Convierte ${M(txt)} rad a grados.`, D, `${M(`${txt} * 180/π = ${D}°`)}.`, 'Multiplica por 180/π (sustituye π por 180°).', { label: 'grados =' }); }
          if (k === 2) {
            let a; do { a = ri(1, 359); } while (a % 90 === 0);
            const extra = pick([0, 0, 360]), q = ['I', 'II', 'III', 'IV'][Math.floor(a / 90)];
            return choiceQ(`¿En qué cuadrante termina un ángulo de ${a + extra}°?`, `Cuadrante ${q}`, ['Cuadrante I', 'Cuadrante II', 'Cuadrante III', 'Cuadrante IV'], `${extra ? `${a + extra}° − 360° = ${a}°, ` : ''}${a}° está en el cuadrante <b>${q}</b>.`, 'I: 0°–90°, II: 90°–180°, III: 180°–270°, IV: 270°–360°.');
          }
          const th = pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]), f = pick(['cos', 'sen']);
          const v = f === 'cos' ? Math.cos(rad(th)) : Math.sin(rad(th));
          return numQ(`En la circunferencia unitaria, ¿cuál es la coordenada <b>${f === 'cos' ? 'x' : 'y'}</b> del punto que corresponde a ${th}°? (puedes escribir √, ej. <code>-√3/2</code>)`, v, `${M(`${f === 'cos' ? 'x = cos' : 'y = sen'}(${th}°) ≈ ${round(v, 4)}`)}.`, 'P(cos θ, sen θ). Usa el ángulo de referencia y el signo del cuadrante.', { label: (f === 'cos' ? 'x' : 'y') + ' =', tol: 0.002 });
        },
      },
      {
        title: 'Valores notables y cálculo de medidas',
        theory: `
<table class="tbl"><tr><th>[[θ]]</th><th>0°</th><th>30°</th><th>45°</th><th>60°</th><th>90°</th></tr>
<tr><td>[[sen θ]]</td><td>0</td><td>[[1/2]]</td><td>[[√2/2]]</td><td>[[√3/2]]</td><td>1</td></tr>
<tr><td>[[cos θ]]</td><td>1</td><td>[[√3/2]]</td><td>[[√2/2]]</td><td>[[1/2]]</td><td>0</td></tr>
<tr><td>[[tan θ]]</td><td>0</td><td>[[√3/3]]</td><td>1</td><td>[[√3]]</td><td>no definida</td></tr></table>
<div class="tip">💡 Truco: [[sen θ]] para 0°, 30°, 45°, 60°, 90° es [[√0/2, √1/2, √2/2, √3/2, √4/2]].</div>
<h4>Cálculo de medidas</h4>
<p><b>Ángulo de elevación:</b> el que se forma al mirar hacia arriba desde la horizontal. <b>Ángulo de depresión:</b> al mirar hacia abajo.</p>
<div class="ex">Desde 30 m de la base de un edificio se ve su azotea con un ángulo de elevación de 60°: [[h = 30 tan 60° = 30√3 ≈ 51.96]] m.</div>
<div class="ex">Una escalera de 6 m forma 70° con el piso: alcanza una altura [[h = 6 sen 70° ≈ 5.64]] m.</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const f = pick(['sen', 'cos', 'tan']), table = { sen: SIN, cos: COS, tan: TAN }[f], th = +pick(Object.keys(table));
            const v = round(f === 'sen' ? Math.sin(rad(th)) : f === 'cos' ? Math.cos(rad(th)) : Math.tan(rad(th)), 10);
            return numQ(`Escribe el valor exacto de ${M(`${f}(${th}°)`)} (puedes usar √, ej. <code>√3/2</code>).`, v, `${M(`${f}(${th}°) = ${table[th]}`)}.`, 'Usa la tabla de valores notables.', { label: '=', tol: 0.002 });
          }
          if (Math.random() < 0.5) {
            const d = ri(10, 80), th = pick([25, 30, 35, 40, 45, 50, 55, 60]), h = round(d * Math.tan(rad(th)));
            return numQ(`Desde un punto a ${d} m de la base de una torre, se observa su punta con un ángulo de elevación de ${th}°. ¿Qué altura tiene la torre? (2 decimales)`, h, `${M(`h = ${d} * tan(${th}°) ≈ ${h}`)} m.`, 'tan θ = altura / distancia.', { label: 'h (m) =', tol: 0.05 });
          }
          const L = ri(3, 12), th = pick([55, 60, 65, 70, 75, 80]), h = round(L * Math.sin(rad(th)));
          return numQ(`Una escalera de ${L} m se apoya en una pared formando un ángulo de ${th}° con el piso. ¿A qué altura toca la pared? (2 decimales)`, h, `${M(`h = ${L} * sen(${th}°) ≈ ${h}`)} m.`, 'La escalera es la hipotenusa: h = L · sen θ.', { label: 'h (m) =', tol: 0.05 });
        },
      },
      {
        title: 'Identidades trigonométricas fundamentales',
        theory: `
<p>Una <b>identidad trigonométrica</b> es una igualdad que se cumple para todo ángulo donde ambos lados estén definidos.</p>
<table class="tbl"><tr><th>Tipo</th><th>Identidades</th></tr>
<tr><td><b>Recíprocas</b></td><td>[[csc x = 1/sen x]] · [[sec x = 1/cos x]] · [[cot x = 1/tan x]]</td></tr>
<tr><td><b>Cociente</b></td><td>[[tan x = sen x / cos x]] · [[cot x = cos x / sen x]]</td></tr>
<tr><td><b>Pitagóricas</b></td><td>[[sen^2 x + cos^2 x = 1]] · [[1 + tan^2 x = sec^2 x]] · [[1 + cot^2 x = csc^2 x]]</td></tr></table>
<div class="ex"><b>Ejemplo:</b> si [[sen θ = 3/5]] y [[θ]] está en el cuadrante I: [[cos θ = √(1 - 9/25) = 4/5]] y [[tan θ = (3/5)/(4/5) = 3/4]].</div>
<div class="ex"><b>Simplificar:</b> [[sen x * cot x = sen x * (cos x / sen x) = cos x]]</div>
<div class="tip">💡 Estrategia: escribe todo en términos de seno y coseno.</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const [a, b, c] = pick(TRIPLES), q2 = Math.random() < 0.5, ask = pick(['cos', 'tan']);
            const cos = (q2 ? -b : b) / c, tan = (a / c) / cos;
            return numQ(`Si ${M(`sen θ = ${fr(a, c)}`)} y ${M('θ')} está en el <b>cuadrante ${q2 ? 'II' : 'I'}</b>, calcula ${M(ask + ' θ')}.`, ask === 'cos' ? cos : tan, `${M(`cos θ = ${q2 ? '-' : ''}√(1 - (${fr(a, c)})^2) = ${fr(q2 ? -b : b, c)}`)}; ${M(`tan θ = sen θ / cos θ = ${fr(q2 ? -a : a, b)}`)}.`, `Usa sen² + cos² = 1 y el signo del cuadrante ${q2 ? 'II (coseno negativo)' : 'I (todo positivo)'}.`, { label: ask + ' θ =' });
          }
          const pool = [
            ['sen x * cot x', 'cos x', ['sen x', 'tan x', '1']],
            ['(1 - cos^2 x)/sen x', 'sen x', ['cos x', '1', 'sen^2 x']],
            ['tan x * cos x', 'sen x', ['cos x', 'sec x', '1']],
            ['sec^2 x - tan^2 x', '1', ['0', 'sec x', 'cos^2 x']],
            ['sen x * csc x', '1', ['sen^2 x', '0', 'tan x']],
            ['(sen^2 x + cos^2 x)/cos x', 'sec x', ['cos x', '1', 'csc x']],
            ['csc x * tan x', 'sec x', ['csc x', 'cos x', 'cot x']],
            ['cos x * tan x * csc x', '1', ['sen x', 'cos x', 'tan x']],
            ['cot x * sec x', 'csc x', ['sec x', 'sen x', '1']],
          ];
          const [e, ans, ds] = pick(pool);
          return choiceQ(`Simplifica: ${M(e)}`, ans, ds, `Escribiendo todo en senos y cosenos se obtiene ${M(ans)}.`, 'Escribe todo en términos de seno y coseno.', true);
        },
      },
      {
        title: 'Demostraciones por transformación de un miembro',
        theory: `
<p>Para <b>demostrar</b> una identidad se transforma <b>un solo miembro</b> (normalmente el más complicado) usando identidades conocidas hasta llegar exactamente al otro miembro. <b>No</b> se pasan términos de un lado a otro.</p>
<div class="ex"><b>Demuestra:</b> [[sec x - cos x = sen x * tan x]]<br>
[[sec x - cos x = 1/cos x - cos x]] (recíproca)<br>
[[= (1 - cos^2 x)/cos x]] (común denominador)<br>
[[= sen^2 x / cos x]] (pitagórica)<br>
[[= sen x * (sen x / cos x) = sen x * tan x]] ✔ (cociente)</div>
<div class="tip">💡 Estrategias: (1) pasar a senos y cosenos, (2) sumar fracciones, (3) factorizar, (4) usar [[sen^2 x + cos^2 x = 1]] en cualquiera de sus formas.</div>
<div class="tip">⚠️ Para mostrar que algo <b>no</b> es identidad basta un contraejemplo: [[sen x + cos x = 1]] falla con [[x = 45°]].</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const T = ['sen^2 x + cos^2 x = 1', '1 + tan^2 x = sec^2 x', '1 + cot^2 x = csc^2 x', 'tan x = sen x / cos x', 'cos x * sec x = 1', 'tan x * cot x = 1', 'sec x - cos x = sen x * tan x', 'cos x * tan x = sen x'];
            const F = ['sen x + cos x = 1', 'tan^2 x + 1 = csc^2 x', 'sen^2 x - cos^2 x = 1', 'sec x = 1/sen x', 'tan x = cos x / sen x', 'sen x * cos x = 1', '1 + cot^2 x = sec^2 x', 'csc x * sen x = 0'];
            const t = pick(T);
            return choiceQ('¿Cuál de las siguientes igualdades <b>sí es una identidad</b>?', t, shuffle(F).slice(0, 3), `${M(t)} es una identidad; las demás fallan con algún ángulo (prueba con 45°).`, 'Prueba cada igualdad con un ángulo, por ejemplo 30° o 45°.', true);
          }
          const pool = [
            ['(1 + tan^2 x) cos^2 x', '1', ['sec^2 x', 'tan^2 x', 'cos^2 x']],
            ['sec x - cos x', 'sen x * tan x', ['sen x', 'cos x * tan x', 'tan^2 x']],
            ['(sec^2 x - 1)/tan x', 'tan x', ['sec x', '1', 'cot x']],
            ['sen x / csc x', 'sen^2 x', ['1', 'cos^2 x', 'tan x']],
            ['cos^2 x - cos^4 x', 'sen^2 x * cos^2 x', ['sen^2 x', 'cos^2 x', '1']],
            ['(1 - sen^2 x) sec x', 'cos x', ['sen x', 'sec x', '1']],
          ];
          const [e, ans, ds] = pick(pool);
          return choiceQ(`Al transformar el primer miembro ${M(e)}, ¿a qué expresión se llega?`, ans, ds, `${M(e + ' = ' + ans)}.`, 'Pasa todo a senos y cosenos y usa la identidad pitagórica.', true);
        },
      },
    ],
  },
  /* ================= U3 ================= */
  {
    title: 'Relaciones algebraicas de dos variables', icon: '📈', color: '#00b4d8', color2: '#4361ee',
    intro: 'Las ecuaciones con x y y describen curvas en el plano. Aprenderás a analizarlas antes de graficarlas.',
    topics: [
      {
        title: 'Polinomios de dos variables',
        theory: `
<p>Un <b>polinomio en dos variables</b> es una suma de términos [[a x^m y^n]]. El <b>grado de un término</b> es [[m + n]] y el <b>grado del polinomio</b> es el mayor grado de sus términos.</p>
<div class="ex">[[P(x,y) = 3x^2y - 5xy^3 + 2x - 7]]: grados 3, 4, 1, 0 → grado del polinomio: <b>4</b>.</div>
<div class="def"><b>Evaluar</b> [[P(2, -1)]]: [[3(4)(-1) - 5(2)(-1) + 2(2) - 7 = -12 + 10 + 4 - 7 = -5]].</div>
<p>Se suman y restan reduciendo términos semejantes (misma parte literal), igual que en una variable.</p>
<div class="tip">💡 Muchas curvas del plano son polinomios igualados a cero: [[x^2 + y^2 - 25 = 0]] es una circunferencia.</div>`,
        gen() {
          const k = ri(0, 2);
          const lits = shuffle([['x^2y', 3], ['xy^2', 3], ['x^3y^2', 5], ['xy', 2], ['y^3', 3], ['x', 1], ['x^2y^3', 5], ['', 0]]);
          if (k === 0) {
            const t = lits.slice(0, ri(3, 4)), g = Math.max(...t.map((x) => x[1]));
            return numQ(`¿Cuál es el grado del polinomio ${M(poly(t.map(([l]) => [nz(-9, 9), l])))}?`, g, `El término de mayor grado tiene grado <b>${g}</b>.`, 'Grado de cada término = suma de exponentes de x y y.');
          }
          if (k === 1) {
            const e = `${nz(-5, 5)}x^2y ${pick(['+', '-'])} ${ri(1, 6)}xy ${pick(['+', '-'])} ${ri(1, 9)}`.replace(/^1x/, 'x');
            const x = nz(-3, 3), y = nz(-3, 3), v = global.ME.evalStr(e, { x, y });
            return numQ(`Evalúa ${M('P(x, y) = ' + e)} en ${M(`(${x}, ${y})`)}.`, v, `Sustituyendo: ${M(`P(${x}, ${y}) = ${v}`)}.`, 'Sustituye x y y entre paréntesis.', { label: 'P =' });
          }
          const L = ['x^2y', 'xy^2', 'xy', 'y^2'];
          const A = L.map(() => nz(-8, 8)), B = L.map(() => nz(-8, 8)), s = pick([1, -1]);
          const ans = poly(L.map((l, i) => [A[i] + s * B[i], l]));
          return exprQ(`${s > 0 ? 'Suma' : 'Resta'}: ${M(`(${poly(L.map((l, i) => [A[i], l]))}) ${s > 0 ? '+' : '-'} (${poly(L.map((l, i) => [B[i], l]))})`)}`, 'simp', ans, `Reduciendo términos semejantes: ${M(ans)}.`, 'Suma los coeficientes de los términos con la misma parte literal.');
        },
      },
      {
        title: 'Relaciones de dos variables y sus gráficas',
        theory: `
<p>Una <b>relación</b> entre [[x]] y [[y]] es una ecuación; su <b>gráfica</b> es el conjunto de todos los puntos [[(x, y)]] que la cumplen.</p>
<div class="def">Un punto pertenece a la gráfica si, al sustituir sus coordenadas, la igualdad se cumple.</div>
<div class="ex">¿(3, 4) pertenece a [[x^2 + y^2 = 25]]? [[9 + 16 = 25]] ✔ Sí.</div>
<table class="tbl"><tr><th>Forma de la ecuación</th><th>Gráfica</th></tr>
<tr><td>[[y = mx + b]] (grado 1)</td><td>Recta</td></tr>
<tr><td>[[y = ax^2 + bx + c]] o [[x = ay^2 + ...]]</td><td>Parábola</td></tr>
<tr><td>[[x^2 + y^2 = r^2]]</td><td>Circunferencia</td></tr>
<tr><td>[[x^2/a^2 + y^2/b^2 = 1]]</td><td>Elipse</td></tr>
<tr><td>[[x^2/a^2 - y^2/b^2 = 1]] o [[xy = k]]</td><td>Hipérbola</td></tr></table>
<div class="tip">💡 Para graficar: haz una tabla de valores de [[x]], calcula [[y]] y une los puntos.</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const R = pick([
              () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return { eq: `x^2 + y^2 = ${c * c}`, f: (x, y) => x * x + y * y === c * c, good: [pick([a, -a]), pick([b, -b])] }; },
              () => { const a = nz(-3, 3), b = nz(-6, 6), x = nz(-3, 3); return { eq: `y = ${poly([[a, 'x^2'], [b, '']])}`, f: (X, Y) => Y === a * X * X + b, good: [x, a * x * x + b] }; },
              () => { const k2 = pick([6, 12, 24, 36]), x = pick([2, 3, -2, -3]); return { eq: `xy = ${k2}`, f: (X, Y) => X * Y === k2, good: [x, k2 / x] }; },
            ])();
            const ok = Math.random() < 0.5; let [x, y] = R.good; if (!ok) y += nz(-2, 2);
            const belongs = R.f(x, y);
            return choiceQ(`¿El punto ${pt(x, y)} pertenece a la gráfica de ${M(R.eq)}?`, belongs ? 'Sí pertenece' : 'No pertenece', ['Sí pertenece', 'No pertenece'], `Al sustituir, la igualdad ${belongs ? 'se cumple' : 'no se cumple'}: <b>${belongs ? 'sí' : 'no'}</b> pertenece.`, 'Sustituye x y y en la ecuación.');
          }
          if (k === 1) {
            const a = nz(-3, 3), b = nz(-5, 5), c = nz(-6, 6), x = nz(-3, 3), e = `y = ${poly([[a, 'x^2'], [b, 'x'], [c, '']])}`;
            return numQ(`En la relación ${M(e)}, ¿cuánto vale ${M('y')} cuando ${M(`x = ${x}`)}?`, a * x * x + b * x + c, `${M(`y = ${a}(${x})^2 + ${b}(${x}) + ${c} = ${a * x * x + b * x + c}`)}.`, 'Sustituye x.', { label: 'y =' });
          }
          const a = ri(2, 6), b = ri(2, 6);
          const opts = [[`y = ${a}x - ${b}`, 'Recta'], [`y = ${a}x^2 - ${b}`, 'Parábola'], [`x^2 + y^2 = ${a * a}`, 'Circunferencia'], [`x^2/${a * a + b} + y^2/${b * b} = 1`, 'Elipse'], [`x^2/${a * a} - y^2/${b * b} = 1`, 'Hipérbola']];
          const [e, ans] = pick(opts);
          return choiceQ(`¿Qué tipo de gráfica tiene ${M(e)}?`, ans, opts.map((o) => o[1]), `${M(e)} es una <b>${ans.toLowerCase()}</b>.`, 'Fíjate en los exponentes y en los signos de x² y y².');
        },
      },
      {
        title: 'Simetría, extensión e intersecciones',
        theory: `
<p>Antes de graficar una relación conviene analizar:</p>
<h4>1) Intersecciones con los ejes</h4>
<ul><li>Con el eje [[x]]: hacer [[y = 0]] y despejar [[x]].</li><li>Con el eje [[y]]: hacer [[x = 0]] y despejar [[y]].</li></ul>
<div class="ex">[[y = x^2 - 9]]: con eje x → [[x = ±3]]; con eje y → [[y = -9]].</div>
<h4>2) Simetría</h4>
<table class="tbl"><tr><th>Respecto a…</th><th>Prueba: la ecuación no cambia si…</th></tr>
<tr><td>Eje [[y]]</td><td>cambias [[x]] por [[-x]]</td></tr><tr><td>Eje [[x]]</td><td>cambias [[y]] por [[-y]]</td></tr>
<tr><td>Origen</td><td>cambias [[x]] por [[-x]] y [[y]] por [[-y]]</td></tr></table>
<h4>3) Extensión</h4>
<p>Son los valores que pueden tomar [[x]] (dominio) y [[y]] (rango). En [[y = √(x - 4)]] el radicando no puede ser negativo: [[x ≥ 4]].</p>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const a = ri(1, 9), yi = Math.random() < 0.5;
            return numQ(`Para ${M(`y = x^2 - ${a * a}`)}, ${yi ? `¿en qué punto corta al eje ${M('y')}? (escribe el valor de y)` : `¿cuál es la intersección <b>positiva</b> con el eje ${M('x')}?`}`, yi ? -a * a : a, yi ? `Con ${M('x = 0')}: ${M(`y = -${a * a}`)}.` : `Con ${M('y = 0')}: ${M(`x^2 = ${a * a}`)} → ${M(`x = ±${a}`)}.`, yi ? 'Haz x = 0.' : 'Haz y = 0 y despeja x.', { label: yi ? 'y =' : 'x =' });
          }
          if (k === 1) {
            const c = ri(1, 9);
            const opts = [[`y = x^2 + ${c}`, 'Eje y'], [`x = y^2 - ${c}`, 'Eje x'], [`x^2 + y^2 = ${c * c}`, 'Ejes x, y y el origen'], [`xy = ${c}`, 'Solo el origen'], [`y = x^3`, 'Solo el origen']];
            const [e, ans] = pick(opts);
            return choiceQ(`¿Respecto a qué es simétrica la gráfica de ${M(e)}?`, ans, ['Eje y', 'Eje x', 'Ejes x, y y el origen', 'Solo el origen'], `Aplicando las pruebas de simetría: <b>${ans.toLowerCase()}</b>.`, 'Cambia x por −x y/o y por −y y observa si la ecuación cambia.');
          }
          const a = nz(-8, 8), up = Math.random() < 0.5;
          return numQ(`Para ${M(up ? `y = √(x ${a > 0 ? '-' : '+'} ${Math.abs(a)})` : `y = √(${a} - x)`)}, ¿cuál es el ${up ? '<b>menor</b>' : '<b>mayor</b>'} valor que puede tomar ${M('x')}?`, a, `El radicando debe ser ≥ 0: ${M(up ? `x ≥ ${a}` : `x ≤ ${a}`)}.`, 'El número dentro de la raíz no puede ser negativo.', { label: 'x =' });
        },
      },
    ],
  },
  /* ================= U4 ================= */
  {
    title: 'Geometría analítica de la recta', icon: '📏', color: '#ff6b00', color2: '#ffd000',
    intro: 'La recta es la figura más sencilla del plano. Aprenderás sus distintas ecuaciones y a usarlas para modelar situaciones.',
    topics: [
      {
        title: 'Formas punto-pendiente y pendiente-ordenada',
        theory: `
<div class="def"><b>Punto-pendiente:</b> recta con pendiente [[m]] que pasa por [[(x_1, y_1)]]: [[y - y_1 = m(x - x_1)]]</div>
<div class="def"><b>Pendiente-ordenada al origen:</b> [[y = mx + b]], donde [[b]] es la intersección con el eje [[y]].</div>
<div class="def"><b>Forma general:</b> [[Ax + By + C = 0]], con [[m = -A/B]] y [[b = -C/B]].</div>
<div class="ex"><b>Ejemplo:</b> pasa por (2, −1) con [[m = 3]]: [[y + 1 = 3(x - 2)]] → [[y = 3x - 7]] → [[3x - y - 7 = 0]].</div>
<div class="ex"><b>Por dos puntos</b> (1, 2) y (3, 8): [[m = 6/2 = 3]], luego [[y - 2 = 3(x - 1)]] → [[y = 3x - 1]].</div>
<div class="tip">💡 Puedes escribir tus respuestas en cualquiera de las formas, por ejemplo <code>y = 3x - 7</code> o <code>3x - y - 7 = 0</code>: la plataforma reconoce que son la misma recta.</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const x1 = nz(-6, 6), y1 = nz(-6, 6), m = nz(-5, 5);
            return eqQ(`Escribe la ecuación de la recta con pendiente ${M(`m = ${m}`)} que pasa por ${pt(x1, y1)}.`, `y - ${signed(y1)} = ${m}(x - ${signed(x1)})`, `${M(`y ${y1 > 0 ? '-' : '+'} ${Math.abs(y1)} = ${m}(x ${x1 > 0 ? '-' : '+'} ${Math.abs(x1)})`)} → ${M(`y = ${poly([[m, 'x'], [y1 - m * x1, '']])}`)}.`, 'y − y₁ = m(x − x₁)');
          }
          if (k === 1) {
            const x1 = nz(-5, 5), y1 = nz(-6, 6), m = nz(-4, 4), dx = nz(-4, 4), x2 = x1 + dx, y2 = y1 + m * dx;
            return eqQ(`Escribe la ecuación de la recta que pasa por ${pt(x1, y1)} y ${pt(x2, y2)}.`, `y = ${m}x + ${y1 - m * x1}`, `${M(`m = ${m * dx}/${dx} = ${m}`)}; ${M(`y = ${poly([[m, 'x'], [y1 - m * x1, '']])}`)}.`, 'Calcula la pendiente y usa punto-pendiente.');
          }
          const A = nz(-6, 6), B = nz(-6, 6), Cc = nz(-12, 12), ask = pick(['m', 'b']);
          return numQ(`Para la recta ${M(lin(A, B, Cc))}, ¿cuánto vale ${ask === 'm' ? 'la pendiente ' + M('m') : 'la ordenada al origen ' + M('b')}?`, ask === 'm' ? -A / B : -Cc / B, `Despejando ${M('y')}: ${M(`y = ${fr(-A, B)}x + ${fr(-Cc, B)}`)}.`, 'Despeja y para llegar a y = mx + b.', { label: ask + ' =' });
        },
      },
      {
        title: 'Forma simétrica por intersecciones',
        theory: `
<p>Si una recta corta al eje [[x]] en [[(a, 0)]] y al eje [[y]] en [[(0, b)]] (con [[a, b ≠ 0]]), su ecuación <b>simétrica</b> es:</p>
<div class="def">[[x/a + y/b = 1]]</div>
<div class="ex">Corta los ejes en (4, 0) y (0, −3): [[x/4 + y/(-3) = 1]] → multiplicando por 12: [[3x - 4y - 12 = 0]].</div>
<p><b>De la forma general a la simétrica:</b> en [[Ax + By + C = 0]], las intersecciones son [[a = -C/A]] y [[b = -C/B]].</p>
<div class="tip">💡 Esta forma es ideal para graficar: ¡solo marca los dos puntos sobre los ejes y únelos!</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const a = nz(-9, 9), b = nz(-9, 9);
            return eqQ(`Escribe la ecuación de la recta que corta al eje ${M('x')} en ${M(`(${a}, 0)`)} y al eje ${M('y')} en ${M(`(0, ${b})`)}.`, `x/${signed(a)} + y/${signed(b)} = 1`, `${M(`x/${signed(a)} + y/${signed(b)} = 1`)} → ${M(lin(b, a, -a * b))}.`, 'x/a + y/b = 1', { placeholder: 'ej. x/4 + y/3 = 1' });
          }
          const a = nz(-8, 8), b = nz(-8, 8), A = b, B = a, Cc = -a * b, ask = pick(['x', 'y']);
          return numQ(`¿En qué valor corta la recta ${M(lin(A, B, Cc))} al eje ${M(ask)}?`, ask === 'x' ? a : b, `Haciendo ${M(ask === 'x' ? 'y = 0' : 'x = 0')}: ${M(`${ask} = ${ask === 'x' ? a : b}`)}.`, ask === 'x' ? 'Haz y = 0 y despeja x.' : 'Haz x = 0 y despeja y.', { label: ask + ' =' });
        },
      },
      {
        title: 'Paralelismo, perpendicularidad y modelado lineal',
        theory: `
<div class="def">Rectas <b>paralelas</b>: misma pendiente. Rectas <b>perpendiculares</b>: [[m_2 = -1/m_1]] (pendiente inversa y de signo contrario).</div>
<div class="ex">Recta paralela a [[y = 2x + 5]] que pasa por (1, 3): [[y - 3 = 2(x - 1)]] → [[y = 2x + 1]].<br>
Perpendicular a la misma por (1, 3): [[m = -1/2]] → [[y - 3 = -1/2(x - 1)]].</div>
<h4>Modelado lineal</h4>
<p>Cuando una cantidad cambia a <b>razón constante</b>, se modela con una recta: [[y = mx + b]], donde [[m]] es la razón de cambio y [[b]] el valor inicial.</p>
<div class="ex">Un taxi cobra $50 por 2 km y $86 por 8 km. [[m = (86 - 50)/(8 - 2) = 6]] por km; [[b = 50 - 6(2) = 38]]. Modelo: [[C = 6d + 38]]. Para 15 km: [[C = 128]].</div>`,
        gen() {
          if (Math.random() < 0.55) {
            const m = nz(-4, 4), b = nz(-8, 8), x1 = nz(-5, 5), y1 = nz(-5, 5), perp = Math.random() < 0.5;
            const m2 = perp ? `-1/${signed(m)}` : `${m}`;
            return eqQ(`Escribe la ecuación de la recta <b>${perp ? 'perpendicular' : 'paralela'}</b> a ${M(`y = ${poly([[m, 'x'], [b, '']])}`)} que pasa por ${pt(x1, y1)}.`, `y - ${signed(y1)} = (${m2})(x - ${signed(x1)})`, `Pendiente ${perp ? 'perpendicular: ' + M(`m = ${fr(-1, m)}`) : M(`m = ${m}`)}. ${M(`y - ${signed(y1)} = ${perp ? fr(-1, m) : m}(x - ${signed(x1)})`)}.`, perp ? 'm₂ = −1/m₁' : 'Las paralelas tienen la misma pendiente.');
          }
          const fix = ri(2, 8) * 10, per = ri(3, 15), x1 = ri(1, 5), x2 = x1 + ri(2, 6), x3 = x2 + ri(3, 10);
          const ctx = pick([['Un taxi cobra', 'km', 'recorrido de'], ['Una imprenta cobra', 'cientos de volantes', 'pedido de'], ['Un plomero cobra', 'horas', 'trabajo de']]);
          return numQ(`${ctx[0]} $${fix + per * x1} por ${x1} ${ctx[1]} y $${fix + per * x2} por ${x2} ${ctx[1]}. Si el costo es lineal, ¿cuánto cobra por un ${ctx[2]} ${x3} ${ctx[1]}?`, fix + per * x3, `${M(`m = (${fix + per * x2} - ${fix + per * x1})/(${x2} - ${x1}) = ${per}`)}; ${M(`b = ${fix}`)}; ${M(`C = ${per}(${x3}) + ${fix} = ${fix + per * x3}`)}.`, 'Encuentra la pendiente (costo por unidad) y el costo fijo.', { label: '$' });
        },
      },
    ],
  },
  /* ================= U5 ================= */
  {
    title: 'Propiedades y ecuaciones de la parábola', icon: '🎯', color: '#06d6a0', color2: '#118ab2',
    intro: 'La parábola aparece en antenas, faros, puentes y en la trayectoria de un balón. Conocerás sus elementos y ecuaciones.',
    topics: [
      {
        title: 'Parábolas verticales y sus elementos',
        theory: `
<p>Una <b>parábola</b> es el lugar geométrico de los puntos que equidistan de un punto fijo (<b>foco</b>) y una recta fija (<b>directriz</b>).</p>
<div class="def"><b>Parábola vertical</b> con vértice [[V(h, k)]]: [[(x - h)^2 = 4p(y - k)]]</div>
<table class="tbl"><tr><th>Elemento</th><th>Valor</th></tr>
<tr><td>Vértice</td><td>[[(h, k)]]</td></tr><tr><td>Foco</td><td>[[(h, k + p)]]</td></tr>
<tr><td>Directriz</td><td>[[y = k - p]]</td></tr><tr><td>Eje de simetría</td><td>[[x = h]]</td></tr>
<tr><td>Lado recto (longitud)</td><td>[[|4p|]]</td></tr></table>
<p>Si [[p > 0]] abre hacia <b>arriba</b>; si [[p < 0]], hacia <b>abajo</b>.</p>
<div class="ex">[[(x - 2)^2 = 12(y + 1)]]: [[4p = 12 → p = 3]]. Vértice (2, −1), foco (2, 2), directriz [[y = -4]], lado recto 12.</div>`,
        gen() {
          const h = ri(-6, 6), k = ri(-6, 6), p = nz(-4, 4), e = `${sq('x', h)} = ${4 * p}${sh('y', k)}`;
          const t = ri(0, 3);
          if (t === 0) return numsQ(`Encuentra el <b>vértice</b> de la parábola ${M(e)}.`, ['h =', 'k ='], [h, k], `Vértice ${pt(h, k)}.`, 'Compara con (x − h)² = 4p(y − k): cuidado con los signos.');
          if (t === 1) return numsQ(`Encuentra el <b>foco</b> de la parábola ${M(e)}.`, ['x =', 'y ='], [h, k + p], `${M(`4p = ${4 * p}`)} → ${M(`p = ${p}`)}. Foco ${pt(h, k + p)}.`, 'Foco = (h, k + p).');
          if (t === 2) return numQ(`¿Cuál es la ecuación de la <b>directriz</b> de ${M(e)}? Escribe el valor de ${M('y')}.`, k - p, `${M(`p = ${p}`)}; directriz ${M(`y = ${k} - ${signed(p)} = ${k - p}`)}.`, 'Directriz: y = k − p.', { label: 'y =' });
          return numQ(`¿Cuánto mide el <b>lado recto</b> de la parábola ${M(e)}?`, Math.abs(4 * p), `Lado recto = ${M(`|4p| = ${Math.abs(4 * p)}`)}.`, 'Lado recto = |4p|.', { label: 'LR =' });
        },
      },
      {
        title: 'Parábolas horizontales y obtención de ecuaciones',
        theory: `
<div class="def"><b>Parábola horizontal</b> con vértice [[V(h, k)]]: [[(y - k)^2 = 4p(x - h)]]</div>
<p>Abre hacia la <b>derecha</b> si [[p > 0]] y hacia la <b>izquierda</b> si [[p < 0]]. Foco [[(h + p, k)]], directriz [[x = h - p]], eje [[y = k]].</p>
<h4>Obtener la ecuación</h4>
<ol><li>Identifica el vértice.</li><li>Calcula [[p]] = distancia (con signo) del vértice al foco.</li><li>Sustituye en la forma ordinaria. Si se pide la forma general, desarrolla.</li></ol>
<div class="ex">Vértice (1, 3) y foco (4, 3): el foco está a la derecha, [[p = 3]]. Ecuación: [[(y - 3)^2 = 12(x - 1)]] → general: [[y^2 - 6y - 12x + 21 = 0]].</div>
<div class="tip">💡 Si el vértice y el foco tienen la misma [[y]], la parábola es horizontal; si tienen la misma [[x]], es vertical.</div>`,
        gen() {
          const h = ri(-5, 5), k = ri(-5, 5), p = nz(-4, 4);
          if (Math.random() < 0.6) {
            const vert = Math.random() < 0.4;
            const ans = vert ? `${sq('x', h)} = ${4 * p}${sh('y', k)}` : `${sq('y', k)} = ${4 * p}${sh('x', h)}`;
            return eqQ(`Escribe la ecuación de la parábola con vértice ${pt(h, k)} y foco ${vert ? pt(h, k + p) : pt(h + p, k)}.`, ans, `${vert ? 'Vertical' : 'Horizontal'}, ${M(`p = ${p}`)}: ${M(ans)}.`, 'Calcula p como la distancia con signo del vértice al foco.', { placeholder: 'ej. (y - 3)^2 = 12(x - 1)' });
          }
          const e = `${sq('y', k)} = ${4 * p}${sh('x', h)}`;
          return numsQ(`Encuentra el <b>foco</b> de la parábola ${M(e)}.`, ['x =', 'y ='], [h + p, k], `Vértice ${pt(h, k)}, ${M(`p = ${p}`)}, foco ${pt(h + p, k)}.`, 'Horizontal: foco (h + p, k).');
        },
      },
      {
        title: 'Modelos parabólicos y estimación de parámetros',
        theory: `
<h4>Antenas y faros</h4>
<p>Todo rayo que llega paralelo al eje de una parábola se refleja hacia el <b>foco</b>. Por eso el receptor de una antena se coloca en el foco.</p>
<div class="ex">Una antena mide 2 m de ancho y 0.25 m de profundidad. Con vértice en el origen: [[x^2 = 4py]] y el punto (1, 0.25) está en ella: [[1 = 4p(0.25)]] → [[p = 1]]. El receptor va a 1 m del vértice.</div>
<div class="def">En general: ancho [[w]], profundidad [[d]] → [[p = (w/2)^2/(4d) = w^2/(16d)]]</div>
<h4>Tiro parabólico</h4>
<p>La altura de un objeto lanzado hacia arriba es [[h(t) = -5t^2 + v_0 t + h_0]] (con [[g ≈ 10]] m/s²). El <b>vértice</b> da la altura máxima:</p>
<div class="def">[[t_max = v_0/10]] y [[h_max = h_0 + v_0^2/20]]</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const w = ri(2, 12), d = pick([0.25, 0.5, 0.75, 1, 1.5, 2]), p = round((w * w) / (16 * d));
            return numQ(`Una antena parabólica mide ${w} m de ancho y ${d} m de profundidad. ¿A qué distancia del vértice debe ir el receptor (foco)? (2 decimales)`, p, `${M(`p = w^2/(16d) = ${w * w}/${16 * d} ≈ ${p}`)} m.`, 'Pon el vértice en el origen; el borde (w/2, d) está en x² = 4py.', { label: 'p (m) =', tol: 0.011 });
          }
          const v = ri(10, 40), h0 = ri(0, 20), hm = round(h0 + (v * v) / 20), tm = v / 10;
          if (k === 1) return numQ(`Se lanza una pelota hacia arriba: ${M(`h(t) = -5t^2 + ${v}t + ${h0}`)} (metros). ¿Cuál es la <b>altura máxima</b>?`, hm, `${M(`t = ${v}/10 = ${tm}`)}; ${M(`h(${tm}) = ${hm}`)} m.`, 'El vértice está en t = −b/(2a).', { label: 'h máx (m) =', tol: 0.011 });
          return numQ(`Para ${M(`h(t) = -5t^2 + ${v}t + ${h0}`)}, ¿en qué instante ${M('t')} (segundos) alcanza la altura máxima?`, tm, `${M(`t = -b/(2a) = -${v}/(2(-5)) = ${tm}`)} s.`, 't = −b/(2a).', { label: 't (s) =', tol: 0.011 });
        },
      },
    ],
  },
  /* ================= U6 ================= */
  {
    title: 'Ecuaciones de la circunferencia', icon: '⭕', color: '#ef476f', color2: '#7209b7',
    intro: 'De la definición de circunferencia (misma distancia al centro) obtendremos sus ecuaciones.',
    topics: [
      {
        title: 'Ecuación ordinaria de la circunferencia',
        theory: `
<p>Aplicando la fórmula de distancia entre un punto [[(x, y)]] y el centro [[C(h, k)]]:</p>
<div class="def"><b>Forma ordinaria:</b> [[(x - h)^2 + (y - k)^2 = r^2]]</div>
<p>Con centro en el origen: [[x^2 + y^2 = r^2]].</p>
<div class="ex">Centro (3, −2), radio 5: [[(x - 3)^2 + (y + 2)^2 = 25]].</div>
<div class="ex">De [[(x + 1)^2 + (y - 4)^2 = 49]]: centro (−1, 4), radio 7.</div>
<div class="tip">⚠️ Cuidado con los signos: [[(x + 1)]] significa [[h = -1]]. Y el lado derecho es [[r^2]], no [[r]].</div>`,
        gen() {
          const h = ri(-7, 7), k = ri(-7, 7), r = ri(1, 9), e = `${sq('x', h)} + ${sq('y', k)} = ${r * r}`;
          if (Math.random() < 0.5) return eqQ(`Escribe la ecuación de la circunferencia con centro ${pt(h, k)} y radio ${r}.`, e, `${M(e)}.`, '(x − h)² + (y − k)² = r²', { placeholder: 'ej. (x - 3)^2 + (y + 2)^2 = 25' });
          return numsQ(`Encuentra el centro y el radio de ${M(e)}.`, ['h =', 'k =', 'r ='], [h, k, r], `Centro ${pt(h, k)}, ${M(`r = √${r * r} = ${r}`)}.`, 'Cambia el signo de los números dentro de los paréntesis; el radio es la raíz del lado derecho.');
        },
      },
      {
        title: 'Forma general e intersección con rectas',
        theory: `
<div class="def"><b>Forma general:</b> [[x^2 + y^2 + Dx + Ey + F = 0]]<br>Centro [[(-D/2, -E/2)]], radio [[r = √((D/2)^2 + (E/2)^2 - F)]]</div>
<div class="ex">[[x^2 + y^2 - 6x + 4y - 12 = 0]]. Completando cuadrados: [[(x - 3)^2 + (y + 2)^2 = 12 + 9 + 4 = 25]]. Centro (3, −2), radio 5.</div>
<h4>Intersección con una recta</h4>
<p>Se resuelve el sistema (sustitución). Geométricamente, comparamos la distancia [[d]] del centro a la recta con el radio:</p>
<ul><li>[[d < r]]: 2 puntos (secante) · [[d = r]]: 1 punto (tangente) · [[d > r]]: ningún punto.</li></ul>
<div class="def">Distancia de [[(x_0, y_0)]] a [[Ax + By + C = 0]]: [[d = |Ax_0 + By_0 + C|/√(A^2 + B^2)]]</div>`,
        gen() {
          const h = ri(-6, 6), k = ri(-6, 6), r = ri(1, 8), D = -2 * h, E = -2 * k, F = h * h + k * k - r * r;
          if (Math.random() < 0.6) return numsQ(`Encuentra el centro y el radio de ${M(poly([[1, 'x^2'], [1, 'y^2'], [D, 'x'], [E, 'y'], [F, '']]) + ' = 0')}.`, ['h =', 'k =', 'r ='], [h, k, r], `Centro ${M(`(-D/2, -E/2) = (${h}, ${k})`)}; ${M(`r = √(${h * h} + ${k * k} - ${signed(F)}) = ${r}`)}.`, 'Centro (−D/2, −E/2); completa cuadrados para el radio.');
          const t = ri(0, 2), dist = [ri(0, r - 1), r, r + ri(1, 4)][t], horiz = Math.random() < 0.5;
          const c = (horiz ? k : h) + pick([1, -1]) * dist, line = horiz ? `y = ${c}` : `x = ${c}`;
          const ans = ['2 puntos', '1 punto (tangente)', 'Ningún punto'][t];
          return choiceQ(`¿En cuántos puntos corta la recta ${M(line)} a la circunferencia ${M(`${sq('x', h)} + ${sq('y', k)} = ${r * r}`)}?`, ans, ['2 puntos', '1 punto (tangente)', 'Ningún punto', 'Infinitos puntos'], `Distancia del centro ${pt(h, k)} a la recta: ${dist}; radio ${r} → <b>${ans}</b>.`, 'Compara la distancia del centro a la recta con el radio.');
        },
      },
    ],
  },
  /* ================= U7 ================= */
  {
    title: 'Elipse, coplanaridad y leyes de Kepler', icon: '🪐', color: '#3a86ff', color2: '#8338ec',
    intro: 'Los planetas giran alrededor del Sol en órbitas elípticas. Estudiaremos la elipse y las leyes que descubrió Kepler.',
    topics: [
      {
        title: 'Elipse, focos, ejes y coplanaridad',
        theory: `
<p>Una <b>elipse</b> es el lugar geométrico de los puntos cuya <b>suma de distancias</b> a dos puntos fijos (<b>focos</b>) es constante e igual a [[2a]].</p>
<table class="tbl"><tr><th>Elemento</th><th>Significado</th></tr>
<tr><td>[[a]]</td><td>semieje mayor (eje mayor = [[2a]])</td></tr>
<tr><td>[[b]]</td><td>semieje menor (eje menor = [[2b]])</td></tr>
<tr><td>[[c]]</td><td>distancia del centro a cada foco (distancia focal = [[2c]])</td></tr>
<tr><td>Relación</td><td>[[a^2 = b^2 + c^2]]</td></tr>
<tr><td>Excentricidad</td><td>[[e = c/a]], con [[0 < e < 1]] (más cerca de 0 = más redonda)</td></tr></table>
<div class="ex">[[x^2/25 + y^2/16 = 1]]: [[a = 5]], [[b = 4]], [[c = √(25 - 16) = 3]]. Focos [[(±3, 0)]], [[e = 3/5]].</div>
<h4>Coplanaridad</h4>
<p>Puntos o rectas son <b>coplanares</b> si están en un mismo plano. Tres puntos no alineados siempre determinan un plano; dos rectas que se cortan o que son paralelas son coplanares. La órbita de un planeta es <b>plana</b>: el planeta, el Sol y toda la elipse están en el mismo plano.</p>`,
        gen() {
          if (Math.random() < 0.25) {
            const pool = [
              ['Tres puntos no alineados…', 'Siempre determinan un plano', ['Nunca son coplanares', 'Forman una recta', 'Determinan infinitos planos']],
              ['Dos rectas que se cortan en un punto…', 'Son coplanares', ['Nunca son coplanares', 'Son paralelas', 'Son alabeadas']],
              ['Cuatro puntos cualesquiera del espacio…', 'No siempre son coplanares', ['Siempre son coplanares', 'Siempre están alineados', 'Nunca son coplanares']],
              ['La órbita de un planeta alrededor del Sol…', 'Está contenida en un plano', ['Está en tres planos distintos', 'Es una recta', 'No tiene forma definida']],
            ];
            const [q, a, ds] = pick(pool);
            return choiceQ(q, a, ds, `<b>${a}</b>.`, 'Recuerda la definición de coplanaridad.');
          }
          const [a, b, c] = pick([[5, 4, 3], [5, 3, 4], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12], [17, 15, 8], [25, 24, 7]]);
          const e = `x^2/${a * a} + y^2/${b * b} = 1`, t = ri(0, 2);
          if (t === 0) return numQ(`Para la elipse ${M(e)}, ¿a qué distancia del centro están los focos (valor de ${M('c')})?`, c, `${M(`c = √(a^2 - b^2) = √(${a * a} - ${b * b}) = ${c}`)}.`, 'c² = a² − b²', { label: 'c =' });
          if (t === 1) return numQ(`¿Cuánto mide el <b>eje mayor</b> de la elipse ${M(e)}?`, 2 * a, `${M(`a = √${a * a} = ${a}`)} → eje mayor ${M(`2a = ${2 * a}`)}.`, 'Eje mayor = 2a, donde a² es el denominador mayor.', { label: '2a =' });
          return numQ(`Calcula la <b>excentricidad</b> de ${M(e)} (fracción o decimal).`, c / a, `${M(`c = ${c}`)}, ${M(`e = c/a = ${c}/${a}`)}.`, 'e = c/a', { label: 'e =', tol: 0.002 });
        },
      },
      {
        title: 'Ecuaciones y modelos elípticos',
        theory: `
<div class="def"><b>Eje mayor horizontal</b>, centro [[(h, k)]]: [[(x - h)^2/a^2 + (y - k)^2/b^2 = 1]]<br>
<b>Eje mayor vertical:</b> [[(x - h)^2/b^2 + (y - k)^2/a^2 = 1]] (siempre [[a > b]])</div>
<div class="ex">Centro (2, −1), [[a = 5]], [[b = 3]], eje mayor horizontal: [[(x - 2)^2/25 + (y + 1)^2/9 = 1]].</div>
<h4>Modelos</h4>
<ul><li><b>Galerías de los susurros:</b> en un techo elíptico, un sonido emitido en un foco se escucha claramente en el otro foco.</li>
<li><b>Litotricia:</b> los médicos rompen cálculos renales con ondas emitidas desde un foco de un reflector elíptico.</li>
<li><b>Arcos y puentes</b> semielípticos.</li></ul>
<div class="ex">Una sala elíptica mide 26 m de largo y 10 m de ancho: [[a = 13]], [[b = 5]], [[c = 12]]. Las personas deben pararse a [[2c = 24]] m de distancia.</div>`,
        gen() {
          if (Math.random() < 0.6) {
            const h = ri(-5, 5), k = ri(-5, 5), b = ri(2, 5), a = b + ri(1, 4), vert = Math.random() < 0.5;
            const ans = vert ? `${sq('x', h)}/${b * b} + ${sq('y', k)}/${a * a} = 1` : `${sq('x', h)}/${a * a} + ${sq('y', k)}/${b * b} = 1`;
            return eqQ(`Escribe la ecuación de la elipse con centro ${pt(h, k)}, semieje mayor ${M(`a = ${a}`)} ${vert ? '<b>vertical</b>' : '<b>horizontal</b>'} y semieje menor ${M(`b = ${b}`)}.`, ans, `${M(ans)}.`, vert ? 'Vertical: a² va debajo de (y − k)².' : 'Horizontal: a² va debajo de (x − h)².', { placeholder: 'ej. (x - 2)^2/25 + (y + 1)^2/9 = 1' });
          }
          const [a, b, c] = pick([[5, 4, 3], [5, 3, 4], [10, 8, 6], [13, 5, 12], [13, 12, 5], [17, 8, 15]]);
          return numQ(`Una galería de los susurros tiene forma elíptica: mide ${2 * a} m de largo y ${2 * b} m de ancho. ¿A qué distancia entre sí deben colocarse dos personas en los focos?`, 2 * c, `${M(`a = ${a}`)}, ${M(`b = ${b}`)}, ${M(`c = √(${a * a} - ${b * b}) = ${c}`)} → ${M(`2c = ${2 * c}`)} m.`, 'Calcula c con c² = a² − b² y luego 2c.', { label: 'm =' });
        },
      },
      {
        title: 'Leyes de Kepler y modelos orbitales',
        theory: `
<table class="tbl"><tr><th>Ley</th><th>Enunciado</th></tr>
<tr><td><b>1.ª (de las órbitas)</b></td><td>Los planetas describen órbitas <b>elípticas</b> con el Sol en uno de sus focos.</td></tr>
<tr><td><b>2.ª (de las áreas)</b></td><td>La recta Sol–planeta barre <b>áreas iguales en tiempos iguales</b>: el planeta va más rápido cerca del Sol (perihelio) y más lento lejos (afelio).</td></tr>
<tr><td><b>3.ª (de los periodos)</b></td><td>[[T^2 = a^3]], con [[T]] en años y [[a]] (semieje mayor) en unidades astronómicas (UA).</td></tr></table>
<div class="ex">Marte: [[a = 1.52]] UA → [[T = √(1.52^3) ≈ 1.87]] años.</div>
<div class="def">Si [[q]] = perihelio (distancia mínima) y [[Q]] = afelio (máxima): [[a = (q + Q)/2]] y [[e = (Q - q)/(Q + q)]].</div>`,
        gen() {
          const k = ri(0, 2);
          if (k === 0) {
            const pool = [
              ['¿Qué forma tienen las órbitas de los planetas según la 1.ª ley de Kepler?', 'Elipses con el Sol en un foco', ['Circunferencias con el Sol en el centro', 'Parábolas', 'Elipses con el Sol en el centro']],
              ['Según la 2.ª ley de Kepler, ¿dónde se mueve más rápido un planeta?', 'En el perihelio (más cerca del Sol)', ['En el afelio (más lejos del Sol)', 'Siempre a la misma velocidad', 'En el centro de la elipse']],
              ['¿Qué relaciona la 3.ª ley de Kepler?', 'El periodo con el semieje mayor de la órbita', ['La masa con la velocidad', 'El área con la excentricidad', 'El radio del planeta con su masa']],
            ];
            const [q, a, ds] = pick(pool);
            return choiceQ(q, a, ds, `<b>${a}</b>.`, 'Revisa la tabla de las leyes de Kepler.');
          }
          if (k === 1) {
            const a = pick([0.39, 0.72, 1.52, 2.5, 4, 5.2, 9.54, 19.2, ri(2, 30)]), T = round(Math.pow(a, 1.5));
            return numQ(`Un cuerpo orbita al Sol con semieje mayor ${M(`a = ${a}`)} UA. Según la 3.ª ley de Kepler, ¿cuál es su periodo en años? (2 decimales)`, T, `${M(`T = √(${a}^3) ≈ ${T}`)} años.`, 'T² = a³ → T = √(a³).', { label: 'T (años) =', tol: 0.02 });
          }
          const q = ri(5, 40) / 10, Q = q + ri(2, 40) / 10, a = round((q + Q) / 2, 3), e = round((Q - q) / (Q + q), 3), ask = pick(['a', 'e']);
          return numQ(`Un cometa tiene perihelio ${q} UA y afelio ${Q} UA. Calcula ${ask === 'a' ? 'su semieje mayor ' + M('a') : 'la excentricidad ' + M('e')} de su órbita (3 decimales).`, ask === 'a' ? a : e, ask === 'a' ? `${M(`a = (${q} + ${Q})/2 = ${a}`)} UA.` : `${M(`e = (${Q} - ${q})/(${Q} + ${q}) ≈ ${e}`)}.`, ask === 'a' ? 'a = (q + Q)/2' : 'e = (Q − q)/(Q + q)', { label: ask + ' =', tol: 0.002 });
        },
      },
    ],
  },
  /* ================= U8 ================= */
  {
    title: 'Hipérbola y aplicaciones de las cónicas', icon: '🛰️', color: '#ffbe0b', color2: '#fb5607',
    intro: 'Cerramos con la hipérbola y con una visión de conjunto: todas las cónicas son cortes de un cono.',
    topics: [
      {
        title: 'Hipérbola, elementos y ecuaciones ordinarias',
        theory: `
<p>Una <b>hipérbola</b> es el lugar geométrico de los puntos cuya <b>diferencia de distancias</b> a dos focos es constante ([[2a]]).</p>
<div class="def"><b>Eje focal horizontal:</b> [[(x - h)^2/a^2 - (y - k)^2/b^2 = 1]]<br><b>Eje focal vertical:</b> [[(y - k)^2/a^2 - (x - h)^2/b^2 = 1]]<br>Relación: [[c^2 = a^2 + b^2]] · excentricidad [[e = c/a > 1]]</div>
<p>Centro en el origen y eje horizontal: vértices [[(±a, 0)]], focos [[(±c, 0)]], <b>asíntotas</b> [[y = ±(b/a)x]].</p>
<div class="ex">[[x^2/9 - y^2/16 = 1]]: [[a = 3]], [[b = 4]], [[c = 5]]. Vértices (±3, 0), focos (±5, 0), asíntotas [[y = ±(4/3)x]].</div>
<div class="tip">💡 En la hipérbola, [[a^2]] va bajo el término <b>positivo</b> (no necesariamente el mayor).</div>`,
        gen() {
          const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]);
          const e = `x^2/${a * a} - y^2/${b * b} = 1`, t = ri(0, 3);
          if (t === 0) return numQ(`Para la hipérbola ${M(e)}, ¿cuánto vale ${M('c')} (distancia del centro a cada foco)?`, c, `${M(`c = √(${a * a} + ${b * b}) = ${c}`)}.`, 'En la hipérbola c² = a² + b².', { label: 'c =' });
          if (t === 1) return numQ(`¿Cuál es la pendiente positiva de las asíntotas de ${M(e)}?`, b / a, `${M(`m = b/a = ${fr(b, a)}`)}.`, 'Asíntotas: y = ±(b/a)x.', { label: 'm =' });
          if (t === 2) return numQ(`¿En qué valor positivo de ${M('x')} está el vértice de ${M(e)}?`, a, `${M(`a = √${a * a} = ${a}`)}: vértices ${M(`(±${a}, 0)`)}.`, 'Los vértices están en (±a, 0).', { label: 'x =' });
          const h = ri(-4, 4), k = ri(-4, 4), vert = Math.random() < 0.5;
          const ans = vert ? `${sq('y', k)}/${a * a} - ${sq('x', h)}/${b * b} = 1` : `${sq('x', h)}/${a * a} - ${sq('y', k)}/${b * b} = 1`;
          return eqQ(`Escribe la ecuación de la hipérbola con centro ${pt(h, k)}, eje focal <b>${vert ? 'vertical' : 'horizontal'}</b>, ${M(`a = ${a}`)} y ${M(`b = ${b}`)}.`, ans, `${M(ans)}.`, vert ? 'Vertical: el término de y va primero (positivo).' : 'Horizontal: el término de x va primero (positivo).', { placeholder: 'ej. (x - 1)^2/9 - (y + 2)^2/16 = 1' });
        },
      },
      {
        title: 'Secciones cónicas y sus aplicaciones',
        theory: `
<p>Las <b>cónicas</b> se obtienen al cortar un cono doble con un plano: <b>circunferencia</b>, <b>elipse</b>, <b>parábola</b> e <b>hipérbola</b>.</p>
<h4>Identificarlas en la forma general [[Ax^2 + Cy^2 + Dx + Ey + F = 0]]</h4>
<table class="tbl"><tr><th>Condición</th><th>Cónica</th></tr>
<tr><td>[[A = C]] (mismo signo)</td><td>Circunferencia</td></tr>
<tr><td>[[A ≠ C]], mismo signo ([[AC > 0]])</td><td>Elipse</td></tr>
<tr><td>Signos contrarios ([[AC < 0]])</td><td>Hipérbola</td></tr>
<tr><td>[[A = 0]] o [[C = 0]] (solo un cuadrado)</td><td>Parábola</td></tr></table>
<table class="tbl"><tr><th>Cónica</th><th>Aplicaciones</th></tr>
<tr><td>Parábola</td><td>Antenas, faros, hornos solares, puentes colgantes</td></tr>
<tr><td>Elipse</td><td>Órbitas, galerías de susurros, litotricia</td></tr>
<tr><td>Hipérbola</td><td>Navegación LORAN/GPS, torres de enfriamiento, telescopios</td></tr>
<tr><td>Circunferencia</td><td>Ruedas, engranes, cobertura de antenas</td></tr></table>`,
        gen() {
          if (Math.random() < 0.6) {
            const A = ri(1, 9), t = ri(0, 3);
            let Cc, ans;
            if (t === 0) { Cc = A; ans = 'Circunferencia'; } else if (t === 1) { do { Cc = ri(1, 9); } while (Cc === A); ans = 'Elipse'; } else if (t === 2) { Cc = -ri(1, 9); ans = 'Hipérbola'; } else { Cc = 0; ans = 'Parábola'; }
            const e = poly([[A, 'x^2'], [Cc, 'y^2'], [nz(-9, 9), 'x'], [nz(-9, 9), 'y'], [nz(-20, 20), '']]) + ' = 0';
            return choiceQ(`¿Qué cónica representa ${M(e)}?`, ans, ['Circunferencia', 'Elipse', 'Hipérbola', 'Parábola'], `${M(`A = ${A}`)}, ${M(`C = ${Cc}`)} → <b>${ans}</b>.`, 'Compara los coeficientes de x² y y².');
          }
          const pool = [['el receptor de una antena satelital', 'Parábola'], ['la órbita de un satélite alrededor de la Tierra', 'Elipse'], ['el sistema de navegación LORAN, que usa diferencias de tiempo entre señales', 'Hipérbola'], ['un horno solar que concentra los rayos en un punto', 'Parábola'], ['una sala de los susurros', 'Elipse'], ['la forma de una torre de enfriamiento de una central', 'Hipérbola'], ['la zona de cobertura de una antena que transmite igual en todas direcciones', 'Circunferencia']];
          const [ctx, ans] = pick(pool);
          return choiceQ(`¿Qué cónica se aplica en ${ctx}?`, ans, ['Circunferencia', 'Elipse', 'Hipérbola', 'Parábola'], `Se usa una <b>${ans.toLowerCase()}</b>.`, 'Revisa la tabla de aplicaciones.');
        },
      },
      {
        title: 'Modelado, estimación y comprobación',
        theory: `
<p>Para modelar con cónicas:</p>
<ol><li><b>Elige un sistema de coordenadas</b> conveniente (vértice o centro en el origen).</li>
<li><b>Identifica la cónica</b> y los datos (vértices, focos, puntos conocidos).</li>
<li><b>Estima los parámetros</b> ([[p]], [[a]], [[b]], [[c]]) sustituyendo puntos conocidos.</li>
<li><b>Comprueba</b> sustituyendo otro punto en la ecuación.</li></ol>
<div class="ex"><b>Arco parabólico:</b> un arco mide 20 m de base y 8 m de altura. Con vértice en (0, 8): [[y = 8 - kx^2]]; el punto (10, 0) da [[k = 0.08]]. Altura a 5 m del centro: [[y = 8 - 0.08(25) = 6]] m.</div>
<div class="ex"><b>Comprobar</b> si (4, 3) está en [[x^2/32 + y^2/18 = 1]]: [[16/32 + 9/18 = 0.5 + 0.5 = 1]] ✔.</div>`,
        gen() {
          if (Math.random() < 0.5) {
            const H = ri(4, 20), W = 2 * ri(4, 15), x = ri(1, W / 2 - 1), y = round(H - (H / ((W / 2) ** 2)) * x * x);
            return numQ(`Un arco parabólico tiene ${W} m de base y ${H} m de altura máxima. ¿Qué altura tiene a ${x} m del centro? (2 decimales)`, y, `${M(`y = ${H} - kx^2`)} con ${M(`k = ${H}/${(W / 2) ** 2}`)}; en ${M(`x = ${x}`)}: ${M(`y ≈ ${y}`)} m.`, 'Vértice (0, H) y pasa por (W/2, 0): y = H − kx².', { label: 'y (m) =', tol: 0.02 });
          }
          const [a, b] = pick([[5, 4], [10, 6], [13, 12], [5, 3]]), on = Math.random() < 0.5;
          const pts = { 5: { 4: [3, 16 / 5], 3: [4, 9 / 5] }, 10: { 6: [8, 18 / 5] }, 13: { 12: [5, 144 / 13] } };
          let [x, y] = pts[a][b]; y = round(y, 2); if (!on) y = round(y + pick([1, -1]), 2);
          const val = (x * x) / (a * a) + (y * y) / (b * b), ok = Math.abs(val - 1) < 0.01;
          return choiceQ(`¿El punto ${pt(x, y)} está (aproximadamente) sobre la elipse ${M(`x^2/${a * a} + y^2/${b * b} = 1`)}?`, ok ? 'Sí' : 'No', ['Sí', 'No'], `${M(`${x}^2/${a * a} + ${y}^2/${b * b} ≈ ${round(val, 3)}`)} → <b>${ok ? 'sí' : 'no'}</b>.`, 'Sustituye el punto y revisa si da 1.');
        },
      },
    ],
  },
  ];

  C.addCourse({ id: 'trigo', base: 100, grade: '11th', title: 'Trigonometría y Geometría Analítica', icon: '📐', units });
})(typeof window !== 'undefined' ? window : globalThis);
