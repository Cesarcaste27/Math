/* =========================================================
   Motor matemático: analiza, evalúa y compara expresiones
   algebraicas escritas por el alumno (ej. "3x^2y - 5(x+1)").
   ========================================================= */
(function (global) {
  'use strict';

  function normalize(s) {
    return String(s)
      .replace(/[−–—]/g, '-')
      .replace(/[×·∙•]/g, '*')
      .replace(/÷/g, '/')
      .replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/\*\*/g, '^')
      .replace(/[\[{]/g, '(').replace(/[\]}]/g, ')')
      .replace(/\s+/g, '');
  }

  function tokenize(s) {
    const t = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i;
        while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const str = s.slice(i, j);
        if ((str.match(/\./g) || []).length > 1 || str === '.') throw new Error('Número no válido: ' + str);
        t.push({ k: 'num', v: parseFloat(str) });
        i = j; continue;
      }
      if (c === 'π') { t.push({ k: 'num', v: Math.PI, pi: true }); i++; continue; }
      if (c === '√') { t.push({ k: 'fn', v: 'sqrt' }); i++; continue; }
      if (/[a-zA-Z]/.test(c)) { t.push({ k: 'var', v: c }); i++; continue; }
      if ('+-*/^()'.includes(c)) { t.push({ k: c }); i++; continue; }
      if (c === '%') { t.push({ k: '%' }); i++; continue; }
      throw new Error('Símbolo no reconocido: "' + c + '"');
    }
    return t;
  }

  function parse(str) {
    const src = normalize(str);
    if (!src) throw new Error('Escribe una respuesta');
    const toks = tokenize(src);
    let p = 0;
    const peek = () => toks[p];
    const next = () => toks[p++];
    const startsPrimary = (tk) => tk && (tk.k === 'num' || tk.k === 'var' || tk.k === '(' || tk.k === 'fn');

    function expr() {
      let n = term();
      while (peek() && (peek().k === '+' || peek().k === '-')) {
        const op = next().k;
        const r = term();
        n = { t: op === '+' ? 'add' : 'sub', a: n, b: r };
      }
      return n;
    }
    function term() {
      let n = unary();
      for (;;) {
        const tk = peek();
        if (tk && (tk.k === '*' || tk.k === '/')) {
          next();
          const r = unary();
          n = { t: tk.k === '*' ? 'mul' : 'div', a: n, b: r };
        } else if (startsPrimary(tk)) {
          n = { t: 'mul', a: n, b: postfix(), imp: true };
        } else break;
      }
      return n;
    }
    function unary() {
      const tk = peek();
      if (tk && tk.k === '-') { next(); return { t: 'neg', a: unary() }; }
      if (tk && tk.k === '+') { next(); return unary(); }
      return postfix();
    }
    function postfix() {
      let n = power();
      while (peek() && peek().k === '%') { next(); n = { t: 'div', a: n, b: { t: 'num', v: 100 } }; }
      return n;
    }
    function power() {
      const b = primary();
      if (peek() && peek().k === '^') {
        next();
        const e = unary();
        return { t: 'pow', a: b, b: e };
      }
      return b;
    }
    function primary() {
      const tk = next();
      if (!tk) throw new Error('La expresión está incompleta');
      if (tk.k === 'num') return { t: 'num', v: tk.v };
      if (tk.k === 'var') return { t: 'var', n: tk.v };
      if (tk.k === 'fn') return { t: 'fn', f: tk.v, a: power() };
      if (tk.k === '(') {
        const n = expr();
        if (!peek() || peek().k !== ')') throw new Error('Falta cerrar un paréntesis');
        next();
        return { t: 'par', a: n };
      }
      throw new Error('Revisa el signo "' + tk.k + '"');
    }
    const tree = expr();
    if (p !== toks.length) throw new Error('Revisa la expresión cerca de "' + (toks[p].v ?? toks[p].k) + '"');
    return tree;
  }

  function evaluate(n, env) {
    switch (n.t) {
      case 'num': return n.v;
      case 'var':
        if (!(n.n in env)) throw new Error('Variable sin valor: ' + n.n);
        return env[n.n];
      case 'par': return evaluate(n.a, env);
      case 'neg': return -evaluate(n.a, env);
      case 'add': return evaluate(n.a, env) + evaluate(n.b, env);
      case 'sub': return evaluate(n.a, env) - evaluate(n.b, env);
      case 'mul': return evaluate(n.a, env) * evaluate(n.b, env);
      case 'div': return evaluate(n.a, env) / evaluate(n.b, env);
      case 'pow': return Math.pow(evaluate(n.a, env), evaluate(n.b, env));
      case 'fn': return Math.sqrt(evaluate(n.a, env));
    }
    throw new Error('Expresión no válida');
  }

  function vars(n, set = new Set()) {
    if (!n) return set;
    if (n.t === 'var') set.add(n.n);
    if (n.a) vars(n.a, set);
    if (n.b) vars(n.b, set);
    return set;
  }

  function strip(n) { while (n && n.t === 'par') n = n.a; return n; }

  /** ¿Son a y b la misma expresión? (prueba numérica en varios puntos) */
  function equivalent(a, b) {
    const A = typeof a === 'string' ? parse(a) : a;
    const B = typeof b === 'string' ? parse(b) : b;
    const vs = [...new Set([...vars(A), ...vars(B)])];
    let valid = 0;
    for (let trial = 0; trial < 14 && valid < 7; trial++) {
      const env = {};
      vs.forEach((v) => {
        let x;
        do { x = (Math.random() * 5 - 2.5); } while (Math.abs(x) < 0.3);
        env[v] = Math.round(x * 1000) / 1000;
      });
      const va = evaluate(A, env), vb = evaluate(B, env);
      if (!isFinite(va) && !isFinite(vb)) continue;
      if (!isFinite(va) || !isFinite(vb)) return false;
      if (Math.abs(va - vb) > 1e-6 * Math.max(1, Math.abs(va), Math.abs(vb))) return false;
      valid++;
    }
    return valid >= 3;
  }

  /* ---- Forma simplificada: términos semejantes reducidos ---- */
  function addTerms(n, sign, out) {
    n = strip(n);
    if (n.t === 'add') { addTerms(n.a, sign, out); addTerms(n.b, sign, out); return out; }
    if (n.t === 'sub') { addTerms(n.a, sign, out); addTerms(n.b, -sign, out); return out; }
    out.push(n);
    return out;
  }
  function literalKey(term) {
    // Devuelve la parte literal canónica de un término, o null si no está simplificado
    let n = term;
    let negs = 0;
    while (n.t === 'neg') { n = n.a; negs++; }
    if (negs > 1) return null;
    const factors = [];
    let ok = true;
    (function flat(x, inDen) {
      if (x.t === 'neg') { flat(x.a, inDen); return; }
      if (x.t === 'mul') { flat(x.a, inDen); flat(x.b, inDen); return; }
      if (x.t === 'div') {
        flat(x.a, inDen);
        const d = strip(x.b);
        if (d.t !== 'num') ok = false;
        factors.push({ den: true });
        return;
      }
      factors.push(x);
    })(n, false);
    if (!ok) return null;
    const exps = {};
    let numCount = 0;
    for (const f of factors) {
      if (f.den) continue;
      if (f.t === 'num') { numCount++; continue; }
      if (f.t === 'var') { if (exps[f.n]) return null; exps[f.n] = 1; continue; }
      if (f.t === 'pow') {
        const base = f.a, e = f.b;
        if (base.t !== 'var' || e.t !== 'num' || !Number.isInteger(e.v) || e.v < 2) return null;
        if (exps[base.n]) return null;
        exps[base.n] = e.v;
        continue;
      }
      return null;
    }
    if (numCount > 1) return null;
    if (numCount === 1 && factors[0].t !== 'num') return null; // el coeficiente va primero
    return Object.keys(exps).sort().map((k) => k + exps[k]).join('') || '#';
  }
  function isSimplified(str) {
    const tree = parse(str);
    const terms = addTerms(tree, 1, []);
    const seen = new Set();
    for (const t of terms) {
      const k = literalKey(t);
      if (k === null) return false;
      if (seen.has(k)) return false;
      seen.add(k);
    }
    return true;
  }

  /* ---- Factorización ---- */
  function isSum(n) { n = strip(n); return n.t === 'add' || n.t === 'sub'; }
  function sumFactors(n) {
    n = strip(n);
    if (n.t === 'neg') return sumFactors(n.a);
    if (n.t === 'mul') return sumFactors(n.a) + sumFactors(n.b);
    if (n.t === 'pow') {
      const e = strip(n.b);
      if (isSum(n.a) && e.t === 'num' && Number.isInteger(e.v)) return e.v;
      return 0;
    }
    if (isSum(n)) return 1;
    return 0;
  }
  function isProduct(str) {
    let n = strip(parse(str));
    if (n.t === 'neg') n = strip(n.a);
    return (n.t === 'mul' || n.t === 'pow') && sumFactors(n) >= 1;
  }

  /* ---- Números ---- */
  function parseNumber(str) {
    let s = String(str).trim().replace(/\$/g, '').replace(/\s+/g, '');
    if (/^-?\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.');
    else s = s.replace(/,/g, '');
    const tree = parse(s);
    if (vars(tree).size) throw new Error('Escribe solo un número');
    const v = evaluate(tree, {});
    if (!isFinite(v)) throw new Error('El resultado no es un número');
    return v;
  }

  /**
   * Revisa la respuesta del alumno.
   * field = { kind: 'num'|'expr'|'simp'|'factor', ans, tol?, minFactors? }
   * Devuelve { ok, msg }
   */
  function check(field, input) {
    const raw = String(input ?? '').trim();
    if (!raw) return { ok: false, empty: true, msg: 'Sin respuesta' };
    try {
      if (field.kind === 'num') {
        const v = parseNumber(raw);
        const tol = field.tol ?? 1e-6;
        const ok = Math.abs(v - field.ans) <= tol * Math.max(1, field.tol ? 1 : Math.abs(field.ans));
        return { ok, msg: ok ? '¡Correcto!' : 'Incorrecto' };
      }
      const eq = equivalent(raw, String(field.ans));
      if (!eq) return { ok: false, msg: 'Incorrecto' };
      if (field.kind === 'simp' && !isSimplified(raw)) {
        return { ok: false, partial: true, msg: 'Es equivalente, pero falta reducir o desarrollar por completo.' };
      }
      if (field.kind === 'factor') {
        if (!isProduct(raw)) return { ok: false, partial: true, msg: 'Es equivalente, pero no está factorizado (debe ser un producto).' };
        if (field.minFactors && sumFactors(parse(raw)) < field.minFactors) {
          return { ok: false, partial: true, msg: 'Vas bien, pero la factorización no está completa.' };
        }
      }
      return { ok: true, msg: '¡Correcto!' };
    } catch (e) {
      return { ok: false, error: true, msg: e.message };
    }
  }

  /** Convierte "3x^2y - 5" en HTML bonito */
  function M(s) {
    const esc = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return '<span class="m">' + esc
      .replace(/\^\(([^()]*)\)/g, '<sup>$1</sup>')
      .replace(/\^(-?\d+|[a-z])/g, '<sup>$1</sup>')
      .replace(/\*/g, '·')
      .replace(/-/g, '−') + '</span>';
  }
  /** Reemplaza [[...]] dentro de un texto HTML por matemáticas formateadas */
  function MT(html) { return String(html).replace(/\[\[(.+?)\]\]/g, (_, m) => M(m)); }

  /** Evaluación numérica para la calculadora */
  function calc(str) {
    const tree = parse(str);
    if (vars(tree).size) throw new Error('Solo números');
    return evaluate(tree, {});
  }

  global.ME = { parse, evaluate, equivalent, isSimplified, isProduct, sumFactors, parseNumber, check, M, MT, calc,
    evalStr: (s, env) => evaluate(parse(s), env || {}) };
})(typeof window !== 'undefined' ? window : globalThis);
