/* =========================================================
   PANEL DOCENTE
   ========================================================= */
(function (global) {
  'use strict';
  const CFG = global.APP_CONFIG;
  const C = global.CONTENT;
  let UNITS = C.COURSES[0].units; // unidades de la materia seleccionada
  const DB = global.DB;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const EVENT_NAMES = {
    intento_captura: '📸 Intento de captura',
    intento_copiar: '📋 Intento de copiar',
    intento_pegar: '📥 Intento de pegar',
    intento_imprimir: '🖨️ Intento de imprimir',
    salio_de_ventana: '🪟 Salió de la ventana (en evaluación)',
    cambio_de_pestana: '🗂️ Cambió de pestaña (en evaluación)',
    atajo_bloqueado: '⌨️ Atajo bloqueado',
    herramientas_desarrollador: '🛠️ Herramientas de desarrollador',
    codigo_incorrecto: '🔑 Código de unidad incorrecto',
    captura_autorizada: '✅ Captura autorizada',
    captura_codigo_invalido: '⛔ Código de captura inválido',
    inicio_evaluacion: '🏁 Inició evaluación',
  };
  const SUSPICIOUS = ['intento_captura', 'intento_copiar', 'intento_pegar', 'intento_imprimir', 'salio_de_ventana', 'cambio_de_pestana', 'herramientas_desarrollador'];

  let T = { tab: 'alumnos', group: '', q: '', data: null };
  let H; // helpers de la app

  async function load() {
    const [students, results, unlocks, events] = await Promise.all([DB.getStudents(), DB.getAllResults(), DB.getAllUnlocks(), DB.getEvents()]);
    T.data = { students, results, unlocks, events };
  }

  function statsFor(sid, unit) {
    const rs = T.data.results.filter((r) => r.student_id === sid && r.unit === unit);
    const best = rs.reduce((b, r) => (!b || r.percent > b.percent || (r.percent === b.percent && r.seconds < b.seconds) ? r : b), null);
    const open = T.data.unlocks.some((u) => u.student_id === sid && u.unit === unit);
    return { rs, best, open };
  }
  const alertsFor = (sid) => T.data.events.filter((e) => e.student_id === sid && SUSPICIOUS.includes(e.type)).length;
  const inCourse = (s) => C.courseForGroup(s.group_name).id === T.course;
  const groups = () => [...new Set([...(CFG.groups || []), ...T.data.students.map((s) => s.group_name || '')])].filter((g) => g && C.courseForGroup(g).id === T.course).sort();
  const filtered = () => T.data.students.filter((s) => inCourse(s) && (!T.group || s.group_name === T.group) && (!T.q || (s.full_name + ' ' + s.email).toLowerCase().includes(T.q.toLowerCase())));
  const nameOf = (id) => { const s = T.data.students.find((x) => x.id === id); return s ? s.full_name : '—'; };

  async function render(v, helpers) {
    H = helpers;
    T.course = H.getCourse();
    UNITS = C.courseById(T.course).units;
    if (T.group && C.courseForGroup(T.group).id !== T.course) T.group = '';
    v.innerHTML = `<section class="hello"><div><h1>👩‍🏫 Panel docente</h1><p>Avance de tus alumnos, códigos de desbloqueo y permisos de captura.</p></div>
      <button class="btn ghost" id="t-reload">↻ Actualizar</button></section>
      <div class="course-pick">${C.COURSES.map((c) => `<button class="chip ${c.id === T.course ? 'on' : ''}" data-course="${c.id}">${c.icon} ${H.esc(c.grade)} · ${H.esc(c.title)}</button>`).join('')}</div>
      <nav class="tabs t-tabs">${[['alumnos', '👥 Alumnos'], ['codigos', '🔑 Códigos de unidad'], ['capturas', '📸 Permisos de captura'], ['alertas', '🚨 Alertas']].map(([k, t]) => `<a href="#" data-t="${k}" class="${T.tab === k ? 'on' : ''}">${t}</a>`).join('')}</nav>
      <section id="t-body"><div class="loading"><div class="spinner"></div>Cargando datos…</div></section>`;
    $$('[data-course]', v).forEach((b) => (b.onclick = () => { H.setCourse(b.dataset.course); render(v, H); }));
    $$('[data-t]', v).forEach((a) => (a.onclick = (e) => { e.preventDefault(); T.tab = a.dataset.t; render(v, H); }));
    $('#t-reload', v).onclick = () => { T.data = null; render(v, H); };
    try { if (!T.data) await load(); } catch (e) { $('#t-body').innerHTML = `<div class="card"><p class="txt-bad">${H.esc(e.message)}</p></div>`; return; }
    const body = $('#t-body');
    ({ alumnos: renderStudents, codigos: renderCodes, capturas: renderShots, alertas: renderAlerts })[T.tab](body, v);
  }

  /* ---------------- Alumnos ---------------- */
  function renderStudents(body, v) {
    const list = filtered();
    const allR = T.data.results.filter((r) => list.some((s) => s.id === r.student_id));
    const avg = allR.length ? Math.round(allR.reduce((s, r) => s + r.percent, 0) / allR.length) : 0;
    const avgT = allR.length ? allR.reduce((s, r) => s + r.seconds, 0) / allR.length : 0;
    body.innerHTML = `
      <section class="stats">
        <div class="stat" style="--c:#7b2ff7"><b>${list.length}</b><span>Alumnos</span></div>
        <div class="stat" style="--c:#06d6a0"><b>${allR.length}</b><span>Evaluaciones entregadas</span></div>
        <div class="stat" style="--c:#ff3d7f"><b>${allR.length ? avg + '%' : '—'}</b><span>Promedio de calificaciones</span></div>
        <div class="stat" style="--c:#ff9a3d"><b>${allR.length ? H.fmtTime(avgT) : '—'}</b><span>Tiempo promedio por evaluación</span></div>
      </section>
      <div class="card">
        <div class="row filters">
          <select id="t-group"><option value="">Todos los grupos</option>${groups().map((g) => `<option ${g === T.group ? 'selected' : ''}>${H.esc(g)}</option>`).join('')}</select>
          <input id="t-q" placeholder="🔎 Buscar alumno…" value="${H.esc(T.q)}">
          <button class="btn ghost" id="t-csv">⬇️ Exportar CSV (Excel)</button>
        </div>
        <p class="muted small">Cada celda: mejor calificación · tiempo en contestar. 🔒 = unidad bloqueada para el alumno. Haz clic en un nombre para ver el detalle.</p>
        <div class="table-wrap"><table class="tbl matrix">
          <tr><th>Alumno</th><th>Grupo</th>${UNITS.map((u) => `<th style="--c1:${u.color}" title="${H.esc(u.title)}">U${u.num}</th>`).join('')}<th>Aprobadas</th><th>🚨</th></tr>
          ${list.length ? list.map((s) => {
            let passed = 0;
            const cells = UNITS.map((u) => {
              const st = statsFor(s.id, u.id);
              if (!st.best) return `<td class="cell ${st.open ? 'open' : 'locked'}">${st.open ? '·' : '🔒'}</td>`;
              const ok = st.best.percent >= CFG.passingScore; if (ok) passed++;
              return `<td class="cell ${ok ? 'pass' : 'fail'}"><b>${Math.round(st.best.percent)}%</b><small>${H.fmtTime(st.best.seconds)}</small><small>${st.rs.length} int.</small></td>`;
            }).join('');
            const al = alertsFor(s.id);
            return `<tr><td><a href="#" class="stu" data-id="${s.id}">${H.esc(s.full_name)}</a><br><small class="muted">${H.esc(s.email)}</small></td><td>${H.esc(s.group_name)}</td>${cells}<td><b>${passed}/${UNITS.length}</b></td><td>${al ? `<span class="alert-pill">${al}</span>` : '—'}</td></tr>`;
          }).join('') : `<tr><td colspan="${UNITS.length + 4}" class="center muted">Aún no hay alumnos registrados${T.group ? ' en este grupo' : ''}.</td></tr>`}
        </table></div>
      </div>`;
    $('#t-group').onchange = (e) => { T.group = e.target.value; renderStudents(body, v); };
    $('#t-q').oninput = (e) => { T.q = e.target.value; clearTimeout(renderStudents.t); renderStudents.t = setTimeout(() => { renderStudents(body, v); const q = $('#t-q'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }, 300); };
    $('#t-csv').onclick = () => exportCSV(list);
    $$('.stu', body).forEach((a) => (a.onclick = (e) => { e.preventDefault(); studentDetail(a.dataset.id, body, v); }));
  }

  function studentDetail(id, body, v) {
    const s = T.data.students.find((x) => x.id === id);
    const UNITS = C.courseForGroup(s.group_name).units;
    const evs = T.data.events.filter((e) => e.student_id === id).slice(0, 60);
    const html = `<h3>${H.esc(s.full_name)}</h3><p class="muted">${H.esc(s.email)} · Grupo ${H.esc(s.group_name)} · Registrado ${H.fmtDate(s.created_at)}</p>
      <div class="table-wrap"><table class="tbl">
      <tr><th>Unidad</th><th>Acceso</th><th>Intentos (calificación · tiempo · fecha)</th><th>Estudio</th></tr>
      ${UNITS.map((u) => { const st = statsFor(id, u.id); return `<tr><td><b>${u.num}.</b> ${H.esc(u.title)}</td>
        <td>${st.open ? `🔓 <button class="btn tiny ghost" data-lock="${u.id}">Bloquear</button>` : `🔒 <button class="btn tiny" data-unlock="${u.id}">Desbloquear</button>`}</td>
        <td>${st.rs.length ? st.rs.map((r) => `<div class="attempt"><b class="${r.percent >= CFG.passingScore ? 'txt-ok' : 'txt-bad'}">${Math.round(r.percent)}%</b> · ⏱️ ${H.fmtTime(r.seconds)} · ${H.fmtDate(r.created_at)}${r.detail && r.detail.incidents ? ` · <span class="alert-pill">${r.detail.incidents} incid.</span>` : ''} <button class="btn tiny ghost" data-del="${r.id}" title="Eliminar intento (le devuelve el intento al alumno)">🗑</button></div>`).join('') : '—'}</td>
        <td>${st.rs.length && st.rs[st.rs.length - 1].study_seconds != null ? H.fmtTime(st.rs[st.rs.length - 1].study_seconds) : '—'}</td></tr>`; }).join('')}
      </table></div>
      <h4>Actividad reciente</h4>
      <div class="events">${evs.length ? evs.map((e) => `<div class="ev ${SUSPICIOUS.includes(e.type) ? 'sus' : ''}"><span>${H.fmtDate(e.created_at)}</span><span>${EVENT_NAMES[e.type] || H.esc(e.type)}${e.unit ? ' · U' + e.unit : ''}</span></div>`).join('') : '<p class="muted">Sin actividad registrada.</p>'}</div>`;
    H.modal(html, {
      wide: true,
      onMount(w, close) {
        const act = async (fn, msg) => { try { await fn(); H.toast(msg, 'ok'); await load(); close(); studentDetail(id, body, v); renderStudents(body, v); } catch (e) { H.toast(H.esc(e.message), 'err'); } };
        $$('[data-unlock]', w).forEach((b) => (b.onclick = () => act(() => DB.unlockFor(id, +b.dataset.unlock), 'Unidad desbloqueada')));
        $$('[data-lock]', w).forEach((b) => (b.onclick = () => act(() => DB.lockFor(id, +b.dataset.lock), 'Unidad bloqueada')));
        $$('[data-del]', w).forEach((b) => (b.onclick = async () => { if (await H.confirmBox('Eliminar intento', 'El alumno recuperará ese intento. ¿Continuar?', 'Eliminar')) act(() => DB.deleteResult(+b.dataset.del), 'Intento eliminado'); }));
      },
    });
  }

  function exportCSV(list) {
    const head = ['Nombre', 'Correo', 'Grupo'];
    UNITS.forEach((u) => head.push(`U${u.num} mejor %`, `U${u.num} tiempo (min)`, `U${u.num} intentos`));
    head.push('Unidades aprobadas', 'Alertas');
    const rows = list.map((s) => {
      const r = [s.full_name, s.email, s.group_name]; let passed = 0;
      UNITS.forEach((u) => { const st = statsFor(s.id, u.id); if (st.best && st.best.percent >= CFG.passingScore) passed++; r.push(st.best ? Math.round(st.best.percent) : '', st.best ? (st.best.seconds / 60).toFixed(1) : '', st.rs.length); });
      r.push(passed, alertsFor(s.id));
      return r;
    });
    const csv = '﻿' + [head, ...rows].map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `avance_${T.course}_${T.group || 'todos'}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  /* ---------------- Códigos de unidad ---------------- */
  async function renderCodes(body) {
    let codes = {};
    try { codes = await DB.getUnitCodes(); } catch (e) { H.toast(H.esc(e.message), 'err'); }
    body.innerHTML = `<div class="card">
      <h2>🔑 Códigos de desbloqueo por unidad</h2>
      <p class="muted">Comparte el código con tu grupo cuando quieras abrir una unidad. Puedes cambiarlo cuando quieras (los alumnos que ya desbloquearon conservan el acceso).</p>
      <div class="codes">${UNITS.map((u) => {
        const opened = T.data.unlocks.filter((x) => x.unit === u.id).length;
        return `<div class="code-row" style="--c1:${u.color};--c2:${u.color2}">
          <span class="cr-unit">${u.icon} <b>Unidad ${u.num}</b><small>${H.esc(u.title)}</small></span>
          <input class="code-input" data-unit="${u.id}" value="${H.esc(codes[u.id] || '')}" placeholder="Sin código">
          <button class="btn tiny" data-save="${u.id}">Guardar</button>
          <button class="btn tiny ghost" data-gen="${u.id}">🎲 Generar</button>
          <button class="btn tiny ghost" data-group="${u.id}">Abrir a un grupo…</button>
          <span class="muted small">${opened} alumno(s) con acceso</span>
        </div>`;
      }).join('')}</div></div>`;
    $$('[data-gen]', body).forEach((b) => (b.onclick = () => {
      const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', un = C.unitById(+b.dataset.gen); let c = un.course.slice(0, 3).toUpperCase() + un.num + '-';
      for (let i = 0; i < 5; i++) c += abc[Math.floor(Math.random() * abc.length)];
      $(`input[data-unit="${b.dataset.gen}"]`, body).value = c;
    }));
    $$('[data-save]', body).forEach((b) => (b.onclick = async () => {
      const val = $(`input[data-unit="${b.dataset.save}"]`, body).value.trim();
      if (val.length < 4) return H.toast('El código debe tener al menos 4 caracteres.', 'err');
      try { await DB.setUnitCode(+b.dataset.save, val); H.toast('Código guardado ✅', 'ok'); } catch (e) { H.toast(H.esc(e.message), 'err'); }
    }));
    $$('[data-group]', body).forEach((b) => (b.onclick = () => {
      const unit = +b.dataset.group;
      H.modal(`<h3>Abrir Unidad ${C.unitById(unit).num} a un grupo</h3><p>Desbloquea la unidad a todos los alumnos registrados del grupo, sin necesidad de código.</p>
        <form class="form" id="f-grp"><select name="g" required><option value="">Elige el grupo…</option>${groups().map((g) => `<option>${H.esc(g)}</option>`).join('')}</select><button class="btn">Desbloquear</button></form>`, {
        onMount(w, close) {
          $('#f-grp', w).onsubmit = async (e) => {
            e.preventDefault();
            const studs = T.data.students.filter((s) => s.group_name === e.target.g.value);
            try { for (const s of studs) await DB.unlockFor(s.id, unit); await load(); close(); H.toast(`Unidad ${C.unitById(unit).num} abierta para ${studs.length} alumno(s).`, 'ok'); renderCodes(body); } catch (err) { H.toast(H.esc(err.message), 'err'); }
          };
        },
      });
    }));
  }

  /* ---------------- Permisos de captura ---------------- */
  async function renderShots(body) {
    let codes = [];
    try { codes = await DB.listScreenshotCodes(); } catch (e) { H.toast(H.esc(e.message), 'err'); }
    const now = new Date();
    const status = (c) => (c.used_by ? `✅ Usado por <b>${H.esc(nameOf(c.used_by))}</b><br><small>${H.fmtDate(c.used_at)}</small>` : c.expires_at && new Date(c.expires_at) < now ? '⌛ Vencido' : '🟢 Disponible');
    body.innerHTML = `<div class="card">
      <h2>📸 Códigos de un solo uso para capturas</h2>
      <p class="muted">Las capturas de pantalla están bloqueadas para los alumnos. Genera un código y compártelo con el alumno que necesite tomar una captura: al escribirlo en el botón 📸, tendrá permiso durante los segundos que indiques. Cada código <b>solo funciona una vez</b>.</p>
      <form class="row filters" id="f-shots">
        <label>Cantidad <input type="number" name="n" min="1" max="50" value="5"></label>
        <label>Vigencia del código (min) <input type="number" name="valid" min="1" max="10080" value="60"></label>
        <label>Duración del permiso (seg) <input type="number" name="secs" min="10" max="600" value="60"></label>
        <button class="btn">Generar códigos</button>
      </form>
      <div id="new-codes"></div>
      <div class="row"><h3 style="flex:1">Historial</h3><button class="btn tiny ghost" id="clean">Borrar usados/vencidos</button></div>
      <div class="table-wrap"><table class="tbl"><tr><th>Código</th><th>Permiso</th><th>Vence</th><th>Estado</th></tr>
      ${codes.length ? codes.map((c) => `<tr><td><code class="big-code">${H.esc(c.code)}</code></td><td>${c.seconds} s</td><td>${c.expires_at ? H.fmtDate(c.expires_at) : 'Nunca'}</td><td>${status(c)}</td></tr>`).join('') : '<tr><td colspan="4" class="center muted">Aún no has generado códigos.</td></tr>'}
      </table></div></div>`;
    $('#f-shots', body).onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      const n = Math.min(50, Math.max(1, +f.n.value)), valid = +f.valid.value, secs = Math.min(600, Math.max(10, +f.secs.value));
      try {
        const rows = await DB.createScreenshotCodes(n, valid, secs);
        await renderShots(body);
        $('#new-codes', body).innerHTML = `<div class="new-codes"><b>Nuevos códigos:</b>${rows.map((r) => `<code class="big-code">${r.code}</code>`).join('')}</div>`;
      } catch (err) { H.toast(H.esc(err.message), 'err'); }
    };
    $('#clean', body).onclick = async () => { try { await DB.deleteScreenshotCodes(true); renderShots(body); } catch (e) { H.toast(H.esc(e.message), 'err'); } };
  }

  /* ---------------- Alertas ---------------- */
  function renderAlerts(body) {
    const evs = T.data.events.filter((e) => { const st = T.data.students.find((s) => s.id === e.student_id); return st && inCourse(st) && (!T.group || st.group_name === T.group); });
    const counts = {};
    evs.forEach((e) => { counts[e.type] = (counts[e.type] || 0) + 1; });
    body.innerHTML = `<div class="card">
      <h2>🚨 Registro de actividad</h2>
      <p class="muted">Intentos de captura, copiar/pegar, cambios de ventana durante evaluaciones y más.</p>
      <div class="row filters"><select id="a-group"><option value="">Todos los grupos</option>${groups().map((g) => `<option ${g === T.group ? 'selected' : ''}>${H.esc(g)}</option>`).join('')}</select>
      <select id="a-type"><option value="">Todos los tipos</option>${Object.keys(counts).map((k) => `<option value="${k}">${EVENT_NAMES[k] || k} (${counts[k]})</option>`).join('')}</select></div>
      <div class="table-wrap"><table class="tbl" id="a-table"></table></div></div>`;
    const draw = () => {
      const type = $('#a-type').value;
      const rows = evs.filter((e) => !type || e.type === type).slice(0, 500);
      $('#a-table').innerHTML = `<tr><th>Fecha</th><th>Alumno</th><th>Evento</th><th>Unidad</th><th>Detalle</th></tr>` +
        (rows.length ? rows.map((e) => `<tr class="${SUSPICIOUS.includes(e.type) ? 'sus' : ''}"><td>${H.fmtDate(e.created_at)}</td><td>${H.esc(nameOf(e.student_id))}</td><td>${EVENT_NAMES[e.type] || H.esc(e.type)}</td><td>${e.unit || '—'}</td><td><small>${H.esc(e.detail || '')}</small></td></tr>`).join('') : '<tr><td colspan="5" class="center muted">Sin eventos.</td></tr>');
    };
    $('#a-group').onchange = (e) => { T.group = e.target.value; renderAlerts(body); };
    $('#a-type').onchange = draw;
    draw();
  }

  global.Teacher = { render };
})(window);
