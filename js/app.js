/* =========================================================
   APLICACIÓN PRINCIPAL (alumno)
   ========================================================= */
(function (global) {
  'use strict';
  const CFG = global.APP_CONFIG;
  const C = global.CONTENT;
  const buildExam = C.buildExam;
  const ME = global.ME;
  const DB = global.DB;

  const S = { user: null, unlocks: new Set(), results: [], studyTimer: null, examTick: null };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const unitById = (id) => C.unitById(+id);
  /** Materia que ve el usuario: el alumno, la de su grupo; el docente, la que eligió */
  const myCourse = () => (S.user && S.user.role === 'teacher' ? (C.courseById(S.teacherCourse) || C.COURSES[0]) : C.courseForGroup(S.user && S.user.group));
  const myUnits = () => myCourse().units;
  const isTeacher = () => S.user && S.user.role === 'teacher';

  /* ------------------ utilidades UI ------------------ */
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return `${h} h ${String(m).padStart(2, '0')} min`;
    return `${m} min ${String(s).padStart(2, '0')} s`;
  }
  const clock = (sec) => { sec = Math.max(0, Math.floor(sec)); const m = Math.floor(sec / 60), s = sec % 60; return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; };
  const fmtDate = (d) => (d ? new Date(d).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : '—');

  function toast(msg, type = 'info') {
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    t.innerHTML = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 3200);
    setTimeout(() => t.remove(), 3700);
  }
  function modal(html, opts = {}) {
    const wrap = document.createElement('div');
    wrap.className = 'modal-bg';
    wrap.innerHTML = `<div class="modal ${opts.wide ? 'wide' : ''}"><button class="modal-x" aria-label="Cerrar">✕</button>${html}</div>`;
    document.body.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.addEventListener('click', (e) => { if (e.target === wrap && !opts.sticky) close(); });
    $('.modal-x', wrap).onclick = close;
    if (opts.onMount) opts.onMount(wrap, close);
    const f = $('input', wrap); if (f) setTimeout(() => f.focus(), 50);
    return close;
  }
  function confirmBox(title, text, okText = 'Aceptar') {
    return new Promise((res) => {
      modal(`<h3>${title}</h3><p>${text}</p><div class="row end"><button class="btn ghost" data-r="0">Cancelar</button><button class="btn" data-r="1">${okText}</button></div>`, {
        onMount(w, close) { $$('[data-r]', w).forEach((b) => (b.onclick = () => { close(); res(b.dataset.r === '1'); })); $('.modal-x', w).onclick = () => { close(); res(false); }; },
      });
    });
  }

  /* ------------------ datos ------------------ */
  async function refreshData() {
    if (isTeacher()) { S.unlocks = new Set(C.allUnits().map((u) => u.id)); S.results = []; return; }
    const [u, r] = await Promise.all([DB.getUnlocks(), DB.getMyResults()]);
    S.unlocks = new Set(u.map(Number));
    S.results = r;
  }
  function unitStats(unitId) {
    const rs = S.results.filter((r) => r.unit === unitId);
    const best = rs.reduce((b, r) => (!b || r.percent > b.percent || (r.percent === b.percent && r.seconds < b.seconds) ? r : b), null);
    return { attempts: rs.length, best, last: rs[rs.length - 1], passed: !!best && best.percent >= CFG.passingScore, list: rs };
  }
  const studyKey = (u) => `study_${S.user.id}_${u}`;
  const examKey = (u) => `exam_${S.user.id}_${u}`;
  const getStudy = (u) => +(localStorage.getItem(studyKey(u)) || 0);

  /* ------------------ arranque ------------------ */
  async function start() {
    $('#app').innerHTML = '<div class="loading"><div class="spinner"></div>Cargando…</div>';
    try {
      S.user = await DB.init();
    } catch (e) {
      $('#app').innerHTML = `<div class="card center"><h2>No se pudo conectar</h2><p>${esc(e.message)}</p><button class="btn" onclick="location.reload()">Reintentar</button></div>`;
      return;
    }
    if (!S.user) return renderAuth();
    await enter();
  }
  async function enter() {
    try { await refreshData(); } catch (e) { toast(esc(e.message), 'err'); }
    if (!isTeacher()) global.Protection.init(S.user);
    renderShell();
    window.onhashchange = route;
    if (!location.hash || location.hash === '#/') location.hash = isTeacher() ? '#/docente' : '#/inicio';
    else route();
    startStudyTimer();
  }

  /* ------------------ autenticación ------------------ */
  function renderAuth(tab = 'login') {
    global.Protection.stop();
    const calc = document.querySelector('.calc'); if (calc) calc.classList.remove('show');
    const groups = CFG.groups && CFG.groups.length
      ? `<select name="group" required><option value="">Elige tu grupo…</option>${CFG.groups.map((g) => `<option>${esc(g)}</option>`).join('')}</select>`
      : '<input name="group" placeholder="Grupo (ej. 2A)" required>';
    $('#app').innerHTML = `
    <div class="auth">
      <div class="auth-hero">
        <div class="floaters"><span>x²</span><span>π</span><span>(a+b)²</span><span>√</span><span>∑</span><span>y=mx+b</span><span>÷</span><span>≠</span></div>
        <h1>${esc(CFG.appName)}</h1>
        <p>${esc(CFG.course)}</p>
        <ul class="feat"><li>📚 Teoría de las 7 unidades</li><li>🎲 Ejercicios únicos para cada alumno</li><li>⏱️ Tu tiempo y tu progreso</li><li>🧮 Calculadora integrada</li></ul>
      </div>
      <div class="auth-card">
        <div class="tabs2"><button class="${tab === 'login' ? 'on' : ''}" data-tab="login">Iniciar sesión</button><button class="${tab === 'reg' ? 'on' : ''}" data-tab="reg">Registrarme</button></div>
        ${tab === 'login' ? `
        <form id="f-login" class="form">
          <label>Correo<input name="email" type="email" autocomplete="email" required></label>
          <label>Contraseña<input name="password" type="password" autocomplete="current-password" required></label>
          <button class="btn big">Entrar</button>
          ${DB.mode === 'supabase' ? '<a href="#" id="forgot" class="small-link">¿Olvidaste tu contraseña?</a>' : ''}
        </form>` : `
        <form id="f-reg" class="form">
          <label>Nombre completo<input name="name" required minlength="3" placeholder="Nombre(s) y apellidos"></label>
          <label>Grupo${groups}</label>
          <label>Correo<input name="email" type="email" autocomplete="email" required></label>
          <label>Contraseña (mínimo 6 caracteres)<input name="password" type="password" minlength="6" autocomplete="new-password" required></label>
          <button class="btn big">Crear mi cuenta</button>
        </form>`}
        ${DB.mode === 'demo' ? `<div class="demo-note">🧪 <b>Modo demo</b>: los datos se guardan solo en este navegador. Docente: <code>${esc(CFG.demo.teacherEmail)}</code> / <code>${esc(CFG.demo.teacherPassword)}</code></div>` : ''}
      </div>
    </div>`;
    $$('[data-tab]').forEach((b) => (b.onclick = () => renderAuth(b.dataset.tab)));
    const busy = (f, on) => { const b = $('button.btn', f); b.disabled = on; b.textContent = on ? 'Un momento…' : (f.id === 'f-login' ? 'Entrar' : 'Crear mi cuenta'); };
    const fl = $('#f-login');
    if (fl) fl.onsubmit = async (e) => {
      e.preventDefault(); busy(fl, true);
      try { S.user = await DB.signIn(fl.email.value, fl.password.value); await enter(); } catch (err) { toast(esc(err.message), 'err'); busy(fl, false); }
    };
    const fr = $('#f-reg');
    if (fr) fr.onsubmit = async (e) => {
      e.preventDefault(); busy(fr, true);
      try {
        const r = await DB.signUp({ name: fr.name.value.trim(), group: fr.group.value.trim(), email: fr.email.value.trim(), password: fr.password.value });
        if (r.needsConfirm) { toast('✉️ Te enviamos un correo para confirmar tu cuenta. Después inicia sesión.', 'ok'); renderAuth('login'); return; }
        S.user = r.user; toast('¡Bienvenido(a), ' + esc(S.user.name) + '! 🎉', 'ok'); await enter();
      } catch (err) { toast(esc(err.message), 'err'); busy(fr, false); }
    };
    const fg = $('#forgot');
    if (fg) fg.onclick = async (e) => {
      e.preventDefault();
      const em = $('#f-login').email.value.trim();
      if (!em) return toast('Escribe tu correo primero.', 'err');
      try { await DB.resetPassword(em); toast('Revisa tu correo para cambiar tu contraseña.', 'ok'); } catch (err) { toast(esc(err.message), 'err'); }
    };
  }

  /* ------------------ estructura ------------------ */
  function renderShell() {
    const initials = (S.user.name || '?').split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
    $('#app').innerHTML = `
    <header class="top">
      <a class="brand" href="#/inicio"><span class="logo">x²</span><span>${esc(CFG.appName)}</span></a>
      <nav class="nav">
        <a href="#/inicio" data-nav="inicio">🏠 <span>Inicio</span></a>
        ${isTeacher() ? '<a href="#/docente" data-nav="docente">👩‍🏫 <span>Panel docente</span></a>' : '<a href="#/progreso" data-nav="progreso">📈 <span>Mi progreso</span></a>'}
      </nav>
      <div class="top-actions">
        ${isTeacher() ? '' : '<button class="icon-btn" id="btn-permit" title="Solicitar permiso para tomar captura">📸</button>'}
        <button class="icon-btn" id="btn-calc" title="Calculadora">🧮</button>
        <div class="user-chip" title="${esc(S.user.email)}"><span class="avatar">${esc(initials)}</span><span class="uname">${esc(S.user.name)}${S.user.group ? ' · ' + esc(S.user.group) : ''}</span></div>
        <button class="icon-btn" id="btn-out" title="Cerrar sesión">⏻</button>
      </div>
    </header>
    <main id="view"></main>
    <button class="fab" id="fab-calc" title="Calculadora">🧮</button>
    <footer class="foot">${isTeacher() ? '' : esc(myCourse().title) + ' · '}${esc(CFG.course)} ${DB.mode === 'demo' ? '· <b>modo demo</b>' : ''}</footer>`;
    $('#btn-calc').onclick = $('#fab-calc').onclick = () => global.Calculator.toggle();
    $('#btn-out').onclick = async () => {
      if (getActiveExam() && !(await confirmBox('Tienes una evaluación en curso', 'El cronómetro seguirá corriendo aunque cierres sesión. ¿Salir de todos modos?', 'Salir'))) return;
      await DB.signOut(); S.user = null; location.hash = ''; renderAuth();
    };
    const bp = $('#btn-permit'); if (bp) bp.onclick = askPermit;
  }

  function askPermit() {
    modal(`<h3>📸 Permiso para tomar captura</h3>
      <p>Las capturas de pantalla están bloqueadas. Si tu docente te autorizó, escribe el <b>código de un solo uso</b> que te dio.</p>
      <form id="f-permit" class="form"><input name="code" class="code-input" maxlength="12" placeholder="CÓDIGO" autocomplete="off" required><button class="btn">Activar permiso</button></form>`, {
      onMount(w, close) {
        $('#f-permit', w).onsubmit = async (e) => {
          e.preventDefault();
          try {
            const secs = await global.Protection.redeem(e.target.code.value);
            if (secs) { close(); toast(`✅ Puedes tomar capturas durante ${secs} segundos.`, 'ok'); } else toast('Código inválido, vencido o ya usado.', 'err');
          } catch (err) { toast(esc(err.message), 'err'); }
        };
      },
    });
  }

  function setNav(key) { $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === key)); }

  /* ------------------ router ------------------ */
  function route() {
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    const v = $('#view');
    if (!v) return;
    window.scrollTo(0, 0);
    const active = getActiveExam();
    if (active && !(parts[0] === 'unidad' && +parts[1] === active.unit && parts[2] === 'evaluacion')) {
      location.hash = `#/unidad/${active.unit}/evaluacion`;
      toast('Tienes una evaluación en curso. Termínala antes de salir.', 'err');
      return;
    }
    clearInterval(S.examTick);
    global.Protection.setExam(null);
    if (parts[0] === 'unidad') { setNav(''); return renderUnit(v, +parts[1], parts[2] || 'teoria', +parts[3] || 0); }
    if (parts[0] === 'progreso') { setNav('progreso'); return renderProgress(v); }
    if (parts[0] === 'docente' && isTeacher()) { setNav('docente'); return global.Teacher.render(v, { modal, toast, confirmBox, esc, fmtTime, fmtDate, getCourse: () => S.teacherCourse || 'algebra', setCourse: (c) => { S.teacherCourse = c; } }); }
    setNav('inicio');
    renderHome(v);
  }

  /* ------------------ inicio ------------------ */
  function renderHome(v) {
    const course = myCourse(), UNITS = course.units;
    const passed = UNITS.filter((u) => unitStats(u.id).passed).length;
    const pct = Math.round((passed / UNITS.length) * 100);
    v.innerHTML = `
    <section class="hello">
      <div>
        <h1>¡Hola, ${esc((S.user.name || '').split(' ')[0])}! 👋</h1>
        <p class="course-name">${course.icon} <b>${esc(course.title)}</b></p>
        <p>${isTeacher() ? 'Vista previa docente: todas las unidades están abiertas.' : 'Elige una unidad. Si tiene candado 🔒, pide el código a tu docente.'}</p>
        ${isTeacher() ? `<div class="course-pick">${C.COURSES.map((c) => `<button class="chip ${c.id === course.id ? 'on' : ''}" data-course="${c.id}">${c.icon} ${esc(c.grade)} · ${esc(c.title)}</button>`).join('')}</div>` : ''}
      </div>
      ${isTeacher() ? '' : `<div class="ring" style="--p:${pct}"><div><b>${pct}%</b><small>${passed}/${UNITS.length} unidades</small></div></div>`}
    </section>
    <section class="units">
      ${UNITS.map((u) => {
        const open = S.unlocks.has(u.id), st = unitStats(u.id);
        const badge = !open ? '<span class="badge lock">🔒 Bloqueada</span>' : st.passed ? '<span class="badge ok">✅ Aprobada</span>' : st.attempts ? '<span class="badge warn">🔁 En progreso</span>' : '<span class="badge new">✨ Disponible</span>';
        return `<a class="unit-card ${open ? '' : 'locked'}" href="#/unidad/${u.id}" style="--c1:${u.color};--c2:${u.color2}">
          <div class="uc-top"><span class="uc-num">Unidad ${u.num}</span>${badge}</div>
          <div class="uc-icon">${open ? u.icon : '🔒'}</div>
          <h3>${esc(u.title)}</h3>
          <p>${u.topics.length} temas</p>
          ${st.best ? `<div class="uc-stats"><span>⭐ ${Math.round(st.best.percent)}%</span><span>⏱️ ${fmtTime(st.best.seconds)}</span></div>` : ''}
        </a>`;
      }).join('')}
    </section>`;
    $$('[data-course]', v).forEach((b) => (b.onclick = () => { S.teacherCourse = b.dataset.course; renderHome(v); }));
  }

  /* ------------------ unidad ------------------ */
  function renderUnit(v, id, tab, topicIdx) {
    const u = unitById(id);
    if (!u || (!isTeacher() && u.course !== myCourse().id)) { location.hash = '#/inicio'; return; }
    if (isTeacher()) S.teacherCourse = u.course;
    const head = `<section class="unit-head" style="--c1:${u.color};--c2:${u.color2}">
        <a href="#/inicio" class="back">← Unidades</a>
        <div class="uh-row"><span class="uh-icon">${u.icon}</span><div><small>Unidad ${u.num}</small><h1>${esc(u.title)}</h1><p>${esc(u.intro)}</p></div></div>
      </section>`;
    if (!S.unlocks.has(id)) {
      v.innerHTML = head + `<section class="card lock-card">
        <div class="big-lock">🔒</div><h2>Unidad bloqueada</h2>
        <p>Escribe el código que te compartió tu docente para desbloquear esta unidad.</p>
        <form id="f-unlock" class="unlock-form"><input name="code" class="code-input" placeholder="CÓDIGO" autocomplete="off" required><button class="btn">Desbloquear</button></form>
      </section>`;
      $('#f-unlock').onsubmit = async (e) => {
        e.preventDefault();
        const btn = $('button', e.target); btn.disabled = true;
        try {
          if (await DB.redeemUnitCode(id, e.target.code.value)) {
            S.unlocks.add(id); toast('🔓 ¡Unidad desbloqueada!', 'ok'); confetti(); route();
          } else { toast('Código incorrecto.', 'err'); e.target.code.select(); }
        } catch (err) { toast(esc(err.message), 'err'); }
        btn.disabled = false;
      };
      return;
    }
    const tabs = [['teoria', '📖 Teoría'], ['practica', '✏️ Práctica'], ['evaluacion', '🏁 Evaluación']];
    v.innerHTML = head + `<nav class="tabs" style="--c1:${u.color}">${tabs.map(([k, t]) => `<a href="#/unidad/${id}/${k}" class="${tab === k ? 'on' : ''}">${t}</a>`).join('')}</nav><section id="unit-body"></section>`;
    const body = $('#unit-body');
    if (tab === 'practica') return renderPractice(body, u, topicIdx);
    if (tab === 'evaluacion') return renderExamTab(body, u);
    renderTheory(body, u, topicIdx);
  }

  function renderTheory(body, u, idx) {
    body.innerHTML = `<div class="theory-layout">
      <aside class="toc">${u.topics.map((t, i) => `<a href="#/unidad/${u.id}/teoria/${i}" class="${i === idx ? 'on' : ''}"><span>${u.num}.${i + 1}</span>${esc(t.title)}</a>`).join('')}</aside>
      <article class="card theory" style="--c1:${u.color};--c2:${u.color2}">
        <small class="kicker">Tema ${u.num}.${idx + 1}</small>
        <h2>${esc(u.topics[idx].title)}</h2>
        ${ME.MT(u.topics[idx].theory)}
        <div class="theory-nav">
          ${idx > 0 ? `<a class="btn ghost" href="#/unidad/${u.id}/teoria/${idx - 1}">← Anterior</a>` : '<span></span>'}
          <a class="btn" href="#/unidad/${u.id}/practica/${idx}">✏️ Practicar este tema</a>
          ${idx < u.topics.length - 1 ? `<a class="btn ghost" href="#/unidad/${u.id}/teoria/${idx + 1}">Siguiente →</a>` : `<a class="btn ghost" href="#/unidad/${u.id}/evaluacion">Ir a la evaluación →</a>`}
        </div>
      </article></div>`;
  }

  /* ---------- render de una pregunta ---------- */
  const KEYPAD = ['x', 'y', '^', '²', '(', ')', '−', '/', '√', 'π', '='];
  function questionHTML(q, i, opts = {}) {
    const name = `q${i}`;
    let inner;
    if (q.choices) {
      inner = `<div class="choices">${q.choices.map((c, j) => `<label class="choice"><input type="radio" name="${name}" value="${j}" ${opts.answer == j ? 'checked' : ''}><span>${c}</span></label>`).join('')}</div>`;
    } else {
      inner = q.fields.map((f, j) => `<div class="field">
        ${f.label ? `<span class="flabel">${esc(f.label)}</span>` : ''}
        <input class="ans" data-f="${j}" name="${name}_${j}" autocomplete="off" spellcheck="false" placeholder="${f.kind === 'num' ? 'Número' : esc(q.placeholder || 'Escribe tu respuesta')}" value="${esc(opts.answer && opts.answer[j] || '')}">
        ${f.kind !== 'num' ? `<div class="keypad">${KEYPAD.map((k) => `<button type="button" tabindex="-1" data-ins="${k}">${k}</button>`).join('')}</div>` : ''}
        <div class="preview" data-prev="${j}"></div>
      </div>`).join('');
    }
    return `<div class="q answer-zone" data-q="${i}">
      ${opts.num ? `<div class="qnum">${opts.num}</div>` : ''}
      <div class="qtext">${q.q}</div>${inner}<div class="qfeed"></div></div>`;
  }
  function wireQuestion(root, onChange) {
    $$('.keypad button', root).forEach((b) => b.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const inp = b.closest('.field').querySelector('input');
      const ins = b.dataset.ins === '−' ? '-' : b.dataset.ins === '²' ? '^2' : b.dataset.ins;
      const s = inp.selectionStart ?? inp.value.length;
      inp.value = inp.value.slice(0, s) + ins + inp.value.slice(inp.selectionEnd ?? s);
      inp.focus(); inp.setSelectionRange(s + ins.length, s + ins.length);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }));
    $$('input.ans', root).forEach((inp) => inp.addEventListener('input', () => {
      const prev = inp.closest('.field').querySelector('.preview');
      if (prev) { try { ME.parse(inp.value); prev.innerHTML = inp.value.trim() ? 'Vista previa: ' + ME.M(inp.value.replace(/\*/g, '·')) : ''; prev.classList.remove('bad'); } catch (e) { prev.textContent = inp.value.trim() ? '⚠ ' + e.message : ''; prev.classList.add('bad'); } }
      onChange && onChange();
    }));
    $$('input[type=radio]', root).forEach((r) => r.addEventListener('change', () => onChange && onChange()));
  }
  function readAnswer(qEl, q) {
    if (q.choices) { const c = $('input[type=radio]:checked', qEl); return c ? +c.value : null; }
    return $$('input.ans', qEl).map((i) => i.value);
  }
  function grade(q, ans) {
    if (q.choices) return { ok: ans === q.correct, msg: ans === null ? 'Sin respuesta' : '' };
    const res = q.fields.map((f, j) => ME.check(f, ans ? ans[j] : ''));
    const ok = res.every((r) => r.ok);
    return { ok, msg: res.filter((r) => !r.ok).map((r) => r.msg).join(' · '), res };
  }

  /* ------------------ práctica ------------------ */
  // 5 ejercicios por subtema, uno a la vez: al contestar bien pasa solo al siguiente.
  const PRACTICE_N = 5;
  const AUTO_NEXT_MS = 1800;
  const doneKey = () => `prac_done_${S.user.id}`;
  const getDone = () => { try { return new Set(JSON.parse(localStorage.getItem(doneKey()) || '[]')); } catch (e) { return new Set(); } };
  const markDone = (k) => { const d = getDone(); d.add(k); localStorage.setItem(doneKey(), JSON.stringify([...d])); };

  // 5 ejercicios distintos del mismo tema
  function genSet(topic) {
    const qs = [], seen = new Set();
    for (let tries = 0; qs.length < PRACTICE_N && tries < 60; tries++) {
      const q = topic.gen();
      if (seen.has(q.q) && tries < 50) continue;
      seen.add(q.q); qs.push(q);
    }
    return qs;
  }

  function renderPractice(body, u, idx) {
    const key = u.id + '_' + idx;
    const topic = u.topics[idx];
    const qs = genSet(topic);
    const state = qs.map(() => ({ ok: false, seen: false }));
    let cur = 0, timer = null;
    const done = getDone();
    const tick = ' <b class="tdone" title="Tema completado">✅</b>';
    const tocLink = (t, i) => `<a href="#/unidad/${u.id}/practica/${i}" class="${i === idx ? 'on' : ''}"><span>${u.num}.${i + 1}</span>${esc(t.title)}${done.has(u.id + '_' + i) ? tick : ''}</a>`;
    const nextLink = idx < u.topics.length - 1
      ? `<a class="btn" href="#/unidad/${u.id}/practica/${idx + 1}">Siguiente tema →</a>`
      : `<a class="btn" href="#/unidad/${u.id}/evaluacion">Ir a la evaluación →</a>`;
    body.innerHTML = `<div class="theory-layout">
      <aside class="toc">${u.topics.map(tocLink).join('')}</aside>
      <div class="card practice" style="--c1:${u.color};--c2:${u.color2}">
        <div class="prac-head"><div><small class="kicker">Práctica · Tema ${u.num}.${idx + 1}</small><h2>${esc(topic.title)}</h2></div>
        <div class="score-pills" id="p-score"></div></div>
        <div class="prac-dots" id="p-dots"></div>
        <p class="muted small">Cada ejercicio se genera al azar. Al contestar bien pasas solo al siguiente. Usa <code>^</code> para exponentes (ej. <code>3x^2y</code>). La práctica no cuenta para tu calificación.</p>
        <div id="pq"></div>
        <div class="row" id="p-btns">
          <button class="btn" id="p-check">Comprobar</button>
          <button class="btn ghost" id="p-hint">💡 Pista</button>
          <button class="btn ghost" id="p-sol">👀 Ver solución</button>
        </div>
        <div id="p-done" class="prac-done"></div>
        <div class="row end" id="p-end" hidden>
          <button class="btn ghost" id="p-again">Otros ${PRACTICE_N} ejercicios ↻</button>
          ${nextLink}
        </div>
      </div></div>`;

    const okCount = () => state.filter((x) => x.ok).length;
    const paint = () => {
      $('#p-score').innerHTML = `<span>✅ ${okCount()}/${PRACTICE_N} correctos</span>`;
      $('#p-dots').innerHTML = qs.map((_, i) => `<i class="${state[i].ok ? 'ok' : ''} ${i === cur && okCount() < PRACTICE_N ? 'cur' : ''}">${i + 1}</i>`).join('');
    };

    function show(i) {
      cur = i; clearTimeout(timer);
      const q = qs[i];
      $('#pq').innerHTML = `<div class="pq-item pq-enter">${questionHTML(q, i, { num: i + 1 })}</div>`;
      const qEl = $('#pq .q');
      wireQuestion(qEl);
      qEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#p-check').click(); } });
      const first = $('input.ans', qEl); if (first) first.focus({ preventScroll: true });
      $('#p-btns').hidden = false;
      paint();
    }

    function finish() {
      markDone(key); confetti();
      const clean = state.every((x) => !x.seen);
      $('#pq').innerHTML = '';
      $('#p-btns').hidden = true;
      const box = $('#p-done');
      box.innerHTML = `🏆 ¡Tema completado! Resolviste los ${PRACTICE_N} ejercicios${clean ? ' sin ver ninguna solución' : ''}.`;
      box.classList.add('show');
      $('#p-end').hidden = false;
      paint();
      const a = $(`.toc a[href="#/unidad/${u.id}/practica/${idx}"]`);
      if (a && !$('.tdone', a)) a.insertAdjacentHTML('beforeend', tick);
    }

    $('#p-check').onclick = () => {
      if (timer) return;                       // ya va a cambiar
      const q = qs[cur], st = state[cur], qEl = $('#pq .q'), feed = $('.qfeed', qEl);
      const g = grade(q, readAnswer(qEl, q));
      feed.className = 'qfeed ' + (g.ok ? 'good' : 'bad');
      if (!g.ok) { feed.innerHTML = `❌ ${esc(g.msg || 'Incorrecto')}. Inténtalo de nuevo o pide una pista.`; return; }
      st.ok = true;
      $('.pq-item', $('#pq')).classList.add('solved');
      const last = okCount() === PRACTICE_N;
      feed.innerHTML = `🎉 ¡Correcto! ${q.sol ? '<div class="sol">' + q.sol + '</div>' : ''}<div class="auto-next">${last ? '🏆 ¡Último ejercicio!' : 'Siguiente ejercicio…'}<b><i style="animation-duration:${AUTO_NEXT_MS}ms"></i></b></div>`;
      paint();
      timer = setTimeout(() => {
        timer = null;
        if (!document.body.contains(feed)) return;   // el alumno ya cambió de página
        const nxt = state.findIndex((x) => !x.ok);
        if (nxt === -1) finish(); else show(nxt);
      }, AUTO_NEXT_MS);
    };
    $('#p-hint').onclick = () => { const f = $('#pq .qfeed'); f.className = 'qfeed hint'; f.innerHTML = '💡 ' + (qs[cur].hint || 'Revisa la teoría del tema.'); };
    $('#p-sol').onclick = () => { state[cur].seen = true; const f = $('#pq .qfeed'); f.className = 'qfeed hint'; f.innerHTML = '👀 <div class="sol">' + qs[cur].sol + '</div><small>Ahora escribe la respuesta para continuar.</small>'; };
    $('#p-again').onclick = () => { renderPractice(body, u, idx); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    show(0);
  }

  /* ------------------ evaluación ------------------ */
  function getActiveExam() {
    if (!S.user || isTeacher()) return null;
    for (const u of C.allUnits()) {
      const raw = localStorage.getItem(examKey(u.id));
      if (raw) { try { return JSON.parse(raw); } catch (e) { localStorage.removeItem(examKey(u.id)); } }
    }
    return null;
  }
  const saveExam = (ex) => localStorage.setItem(examKey(ex.unit), JSON.stringify(ex));

  function renderExamTab(body, u) {
    const raw = localStorage.getItem(examKey(u.id));
    if (raw && !isTeacher()) return renderExam(body, u, JSON.parse(raw));
    const st = unitStats(u.id);
    const max = CFG.maxExamAttempts;
    const left = max ? max - st.attempts : Infinity;
    body.innerHTML = `<div class="card exam-intro" style="--c1:${u.color};--c2:${u.color2}">
      <h2>🏁 Evaluación de la unidad ${u.num}</h2>
      <div class="facts">
        <div><b>${CFG.examQuestions}</b><span>preguntas</span></div>
        <div><b>${CFG.passingScore}%</b><span>para aprobar</span></div>
        <div><b>${max ? Math.max(0, left) : '∞'}</b><span>intentos restantes</span></div>
        <div><b>${st.best ? Math.round(st.best.percent) + '%' : '—'}</b><span>mejor calificación</span></div>
      </div>
      <ul class="rules">
        <li>⏱️ Se medirá el <b>tiempo</b> que tardas en contestar. El cronómetro no se detiene aunque recargues la página.</li>
        <li>🎲 Tus preguntas son <b>únicas</b>: otros compañeros tienen números diferentes.</li>
        <li>🚫 No cambies de ventana ni de pestaña: <b>se registra</b> y tu docente lo verá.</li>
        <li>🧮 Puedes usar la calculadora de la plataforma.</li>
      </ul>
      ${isTeacher() ? '<p class="note">Vista previa docente: tus respuestas no se guardan.</p>' : ''}
      ${left > 0 || isTeacher() ? '<button class="btn big" id="start-exam">Comenzar evaluación</button>' : '<p class="note">Ya usaste todos tus intentos. Si necesitas otro, habla con tu docente.</p>'}
      ${st.list.length ? `<h3>Tus intentos</h3><table class="tbl"><tr><th>#</th><th>Fecha</th><th>Calificación</th><th>Tiempo</th></tr>${st.list.map((r, i) => `<tr><td>${i + 1}</td><td>${fmtDate(r.created_at)}</td><td><b class="${r.percent >= CFG.passingScore ? 'txt-ok' : 'txt-bad'}">${Math.round(r.percent)}%</b> (${r.score}/${r.total})</td><td>${fmtTime(r.seconds)}</td></tr>`).join('')}</table>` : ''}
    </div>`;
    const b = $('#start-exam');
    if (b) b.onclick = async () => {
      if (!(await confirmBox('¿Listo(a)?', 'Al comenzar, el cronómetro empezará a correr y no podrás salir de la evaluación hasta entregarla.', 'Comenzar'))) return;
      const ex = { unit: u.id, startedAt: Date.now(), questions: buildExam(u, CFG.examQuestions), answers: {}, incidents: 0 };
      if (!isTeacher()) { saveExam(ex); DB.logEvent('inicio_evaluacion', u.id); }
      renderExam(body, u, ex);
    };
  }

  function renderExam(body, u, ex) {
    global.Protection.setExam(isTeacher() ? null : u.id);
    S.exam = ex;
    body.innerHTML = `<div class="exam" style="--c1:${u.color};--c2:${u.color2}">
      <div class="exam-bar"><span>🏁 Evaluación · Unidad ${u.num}</span><span class="timer" id="timer">00:00</span><span id="answered"></span><button class="btn" id="submit-exam">Entregar</button></div>
      <div class="card">${ex.questions.map((q, i) => questionHTML(q, i, { num: i + 1, answer: ex.answers[i] })).join('')}
      <div class="row end"><button class="btn big" id="submit-exam2">Entregar evaluación</button></div></div></div>`;
    const update = () => {
      $$('.q', body).forEach((qEl, i) => { ex.answers[i] = readAnswer(qEl, ex.questions[i]); });
      if (!isTeacher()) saveExam(ex);
      const n = ex.questions.filter((q, i) => { const a = ex.answers[i]; return q.choices ? a !== null && a !== undefined : a && a.every((x) => String(x).trim()); }).length;
      $('#answered').textContent = `✍️ ${n}/${ex.questions.length}`;
      return n;
    };
    $$('.q', body).forEach((qEl) => wireQuestion(qEl, update));
    update();
    const tick = () => { const t = $('#timer'); if (t) t.textContent = clock((Date.now() - ex.startedAt) / 1000); };
    tick(); clearInterval(S.examTick); S.examTick = setInterval(tick, 1000);
    const submit = async () => {
      const n = update();
      const missing = ex.questions.length - n;
      if (!(await confirmBox('¿Entregar evaluación?', missing ? `Te faltan <b>${missing}</b> pregunta(s) por contestar.` : 'Revisaste todas tus respuestas.', 'Entregar'))) return;
      finishExam(body, u, ex);
    };
    $('#submit-exam').onclick = $('#submit-exam2').onclick = submit;
  }

  async function finishExam(body, u, ex) {
    clearInterval(S.examTick);
    const seconds = Math.round((Date.now() - ex.startedAt) / 1000);
    const graded = ex.questions.map((q, i) => grade(q, ex.answers[i]));
    const score = graded.filter((g) => g.ok).length, total = ex.questions.length;
    const percent = Math.round((score / total) * 1000) / 10;
    const result = {
      unit: u.id, score, total, percent, seconds, studySeconds: getStudy(u.id),
      detail: { incidents: ex.incidents || 0, items: ex.questions.map((q, i) => ({ t: q.topic, ok: graded[i].ok })) },
    };
    if (!isTeacher()) {
      try {
        await DB.saveResult(result);
        localStorage.removeItem(examKey(u.id));
        S.results = await DB.getMyResults();
      } catch (e) {
        toast('No se pudo guardar: ' + esc(e.message) + '. Revisa tu conexión y vuelve a entregar.', 'err');
        renderExam(body, u, ex);
        return;
      }
    }
    global.Protection.setExam(null);
    S.exam = null;
    if (percent >= CFG.passingScore) confetti();
    body.innerHTML = `<div class="card result" style="--c1:${u.color};--c2:${u.color2}">
      <div class="result-top">
        <div class="ring big" style="--p:${percent}"><div><b>${Math.round(percent)}%</b><small>${score}/${total}</small></div></div>
        <div><h2>${percent >= CFG.passingScore ? '🎉 ¡Unidad aprobada!' : '💪 ¡Sigue practicando!'}</h2>
        <p>⏱️ Tiempo: <b>${fmtTime(seconds)}</b></p>
        <p>📖 Tiempo de estudio en la unidad: <b>${fmtTime(result.studySeconds)}</b></p></div>
      </div>
      <h3>Revisión</h3>
      ${ex.questions.map((q, i) => {
        const g = graded[i];
        const given = q.choices ? (ex.answers[i] != null ? q.choices[ex.answers[i]] : '<i>sin respuesta</i>') : (ex.answers[i] || []).map((a) => (String(a).trim() ? ME.M(a) : '<i>sin respuesta</i>')).join(' · ');
        return `<div class="review ${g.ok ? 'good' : 'bad'}"><div class="qnum">${i + 1}</div><div><div>${q.q}</div>
          <div class="small">Tu respuesta: ${given} ${g.ok ? '✅' : '❌'}</div>
          ${g.ok ? '' : `<div class="sol">✔ ${q.sol}</div>`}</div></div>`;
      }).join('')}
      <div class="row end"><a class="btn ghost" href="#/unidad/${u.id}/practica">Practicar más</a><a class="btn" href="#/progreso">Ver mi progreso</a></div>
    </div>`;
  }

  /* ------------------ progreso ------------------ */
  function renderProgress(v) {
    const course = myCourse(), UNITS = course.units;
    const rows = UNITS.map((u) => ({ u, st: unitStats(u.id), open: S.unlocks.has(u.id), study: getStudy(u.id) }));
    const totalTime = S.results.reduce((s, r) => s + (r.seconds || 0), 0);
    const passed = rows.filter((r) => r.st.passed).length;
    const avg = rows.filter((r) => r.st.best).reduce((s, r, _, a) => s + r.st.best.percent / a.length, 0);
    v.innerHTML = `
    <section class="hello"><div><h1>📈 Mi progreso</h1><p>${esc(S.user.name)} · ${esc(S.user.group || '')} · ${course.icon} ${esc(course.title)}</p></div></section>
    <section class="stats">
      <div class="stat" style="--c:#7b2ff7"><b>${passed}/${UNITS.length}</b><span>Unidades aprobadas</span></div>
      <div class="stat" style="--c:#ff3d7f"><b>${avg ? Math.round(avg) + '%' : '—'}</b><span>Promedio (mejor intento)</span></div>
      <div class="stat" style="--c:#06d6a0"><b>${S.results.length}</b><span>Evaluaciones realizadas</span></div>
      <div class="stat" style="--c:#ff9a3d"><b>${fmtTime(totalTime)}</b><span>Tiempo total en evaluaciones</span></div>
    </section>
    <section class="card">
      <h2>Por unidad</h2>
      <div class="bars">${rows.map(({ u, st, open }) => `<div class="bar-row"><span class="bl">${u.icon} U${u.num}</span>
        <div class="bar"><div style="width:${st.best ? st.best.percent : 0}%;background:linear-gradient(90deg,${u.color},${u.color2})"></div><i style="left:${CFG.passingScore}%"></i></div>
        <span class="bv">${!open ? '🔒' : st.best ? Math.round(st.best.percent) + '%' : '—'}</span></div>`).join('')}</div>
      <div class="table-wrap"><table class="tbl">
        <tr><th>Unidad</th><th>Estado</th><th>Mejor calificación</th><th>⏱️ Tiempo en contestar</th><th>Intentos</th><th>📖 Tiempo de estudio</th><th>Última vez</th></tr>
        ${rows.map(({ u, st, open, study }) => `<tr>
          <td><b>${u.num}.</b> ${esc(u.title)}</td>
          <td>${!open ? '🔒 Bloqueada' : st.passed ? '✅ Aprobada' : st.attempts ? '🔁 No aprobada aún' : '✨ Sin evaluar'}</td>
          <td>${st.best ? `<b class="${st.passed ? 'txt-ok' : 'txt-bad'}">${Math.round(st.best.percent)}%</b>` : '—'}</td>
          <td>${st.best ? fmtTime(st.best.seconds) : '—'}</td>
          <td>${st.attempts}${CFG.maxExamAttempts ? ' / ' + CFG.maxExamAttempts : ''}</td>
          <td>${open ? fmtTime(study) : '—'}</td>
          <td>${st.last ? fmtDate(st.last.created_at) : '—'}</td></tr>`).join('')}
      </table></div>
    </section>`;
  }

  /* ------------------ tiempo de estudio ------------------ */
  function startStudyTimer() {
    clearInterval(S.studyTimer);
    if (isTeacher()) return;
    S.studyTimer = setInterval(() => {
      if (document.hidden || !document.hasFocus()) return;
      const m = location.hash.match(/^#\/unidad\/(\d+)/);
      if (!m || !S.unlocks.has(+m[1])) return;
      localStorage.setItem(studyKey(+m[1]), getStudy(+m[1]) + 5);
    }, 5000);
  }

  /* ------------------ confeti ------------------ */
  function confetti() {
    const colors = ['#ff3d7f', '#ffbe0b', '#06d6a0', '#7b2ff7', '#00b4d8', '#fb5607'];
    for (let i = 0; i < 80; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      c.style.cssText = `left:${Math.random() * 100}vw;background:${colors[i % colors.length]};animation-delay:${Math.random() * 0.6}s;transform:rotate(${Math.random() * 360}deg)`;
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3200);
    }
  }

  global.App = {
    start,
    onExamIncident() { if (S.exam) { S.exam.incidents = (S.exam.incidents || 0) + 1; saveExam(S.exam); } },
  };
  document.addEventListener('DOMContentLoaded', start);
})(window);
