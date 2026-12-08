/* =========================================================
   CALCULADORA flotante (arrastrable) con historial
   ========================================================= */
(function (global) {
  'use strict';
  const KEYS = [
    ['C', 'clear', 'k-red'], ['⌫', 'back', 'k-red'], ['(', '('], [')', ')'], ['÷', '÷', 'k-op'],
    ['x²', '^2', 'k-fn'], ['7', '7'], ['8', '8'], ['9', '9'], ['×', '×', 'k-op'],
    ['xʸ', '^', 'k-fn'], ['4', '4'], ['5', '5'], ['6', '6'], ['−', '-', 'k-op'],
    ['√', '√(', 'k-fn'], ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+', 'k-op'],
    ['π', 'π', 'k-fn'], ['%', '%', 'k-fn'], ['0', '0'], ['.', '.'], ['=', 'eq', 'k-eq'],
    ['sen', 'sen(', 'k-fn'], ['cos', 'cos(', 'k-fn'], ['tan', 'tan(', 'k-fn'], ['n!', '!', 'k-fn'], ['DEG', 'mode', 'k-mode'],
    ['sen⁻¹', 'arcsen(', 'k-fn'], ['cos⁻¹', 'arccos(', 'k-fn'], ['tan⁻¹', 'arctan(', 'k-fn'], ['log', 'log(', 'k-fn'], ['ln', 'ln(', 'k-fn'],
  ];
  let deg = true; // modo grados por defecto
  let el, input, hist, last = null;

  function fmt(v) {
    if (!isFinite(v)) return 'Error';
    const r = Math.round(v * 1e10) / 1e10;
    return String(r);
  }
  function press(val) {
    if (val === 'clear') { input.value = ''; hist.textContent = ''; return; }
    if (val === 'back') { input.value = input.value.slice(0, -1); return; }
    if (val === 'eq') return compute();
    if (val === 'mode') { deg = !deg; el.querySelector('[data-v="mode"]').textContent = deg ? 'DEG' : 'RAD'; hist.textContent = deg ? 'Ángulos en grados' : 'Ángulos en radianes'; return; }
    if (last !== null && /^([0-9.π√(]|sen|cos|tan|arc|log|ln)/.test(val)) { input.value = ''; }
    last = null;
    input.value += val;
    input.focus();
  }
  function compute() {
    const expr = input.value.trim();
    if (!expr) return;
    try {
      const v = global.ME.calc(expr.replace(/Ans/g, last ?? 0), { deg });
      const out = fmt(v);
      addHistory(expr + ' = ' + out);
      hist.textContent = expr + ' =';
      input.value = out;
      last = v;
    } catch (e) {
      hist.textContent = '⚠ ' + e.message;
    }
  }
  function addHistory(line) {
    const list = el.querySelector('.calc-history');
    const li = document.createElement('li');
    li.textContent = line;
    li.onclick = () => { input.value = line.split(' = ')[1]; input.focus(); };
    list.prepend(li);
    while (list.children.length > 8) list.lastChild.remove();
  }
  function makeDraggable(panel, handle) {
    let sx, sy, ox, oy, drag = false;
    handle.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      drag = true; sx = e.clientX; sy = e.clientY;
      const r = panel.getBoundingClientRect(); ox = r.left; oy = r.top;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const x = Math.min(window.innerWidth - 80, Math.max(0, ox + e.clientX - sx));
      const y = Math.min(window.innerHeight - 60, Math.max(0, oy + e.clientY - sy));
      Object.assign(panel.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
    });
    handle.addEventListener('pointerup', () => { drag = false; });
  }

  global.Calculator = {
    mount() {
      if (el) return;
      el = document.createElement('div');
      el.className = 'calc';
      el.innerHTML = `
        <div class="calc-head"><span>🧮 Calculadora</span><button class="calc-x" title="Cerrar">✕</button></div>
        <div class="calc-screen"><div class="calc-hist"></div><input class="calc-input" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="0"></div>
        <div class="calc-keys">${KEYS.map(([t, v, c]) => `<button class="${c || ''}" data-v="${v}">${t}</button>`).join('')}</div>
        <details class="calc-more"><summary>Historial</summary><ul class="calc-history"></ul></details>`;
      document.body.appendChild(el);
      input = el.querySelector('.calc-input'); hist = el.querySelector('.calc-hist');
      el.querySelector('.calc-keys').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) press(b.dataset.v); });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); compute(); } if (e.key === 'Escape') this.toggle(false); });
      el.querySelector('.calc-x').onclick = () => this.toggle(false);
      makeDraggable(el, el.querySelector('.calc-head'));
    },
    toggle(force) {
      this.mount();
      const show = force ?? !el.classList.contains('show');
      el.classList.toggle('show', show);
      if (show) input.focus();
    },
  };
})(window);
