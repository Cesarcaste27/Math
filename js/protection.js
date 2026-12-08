/* =========================================================
   PROTECCIÓN DE CONTENIDO
   Un navegador NO puede bloquear al 100% las capturas de pantalla
   (ni las fotos con otro celular). Esta capa combina disuasión y
   detección:
   - Oculta el contenido cuando la ventana pierde el foco
     (la herramienta Recortes de Windows y muchas apps de captura
     toman el foco antes de capturar).
   - Intercepta Impr Pant, Win+Shift+S, Cmd+Shift+3/4/5, Ctrl+P, etc.
   - Bloquea copiar / pegar / clic derecho / arrastrar / imprimir.
   - Marca de agua con nombre, correo y hora: si aparece una
     captura, se sabe quién la tomó.
   - Registra cada intento para que el docente lo vea.
   - Permiso temporal con un código de UN SOLO USO generado por el
     docente.
   ========================================================= */
(function (global) {
  'use strict';
  const CFG = global.APP_CONFIG.protection;
  let user = null, permitUntil = 0, permitTimer = null, examUnit = null, wmTimer = null, started = false;

  const $ = (id) => document.getElementById(id);
  const permitted = () => Date.now() < permitUntil;

  function log(type, detail) {
    global.DB.logEvent(type, examUnit, detail);
    if (examUnit && global.App) global.App.onExamIncident(type);
  }

  function shield(on, reason) {
    if (!CFG.enabled) return;
    const s = $('shield');
    if (!s) return;
    if (on && permitted()) return;
    s.classList.toggle('show', !!on);
    if (reason) $('shield-reason').textContent = reason;
    document.body.classList.toggle('shielded', !!on);
  }

  function flash(msg) {
    shield(true, msg);
    clearTimeout(flash.t);
    flash.t = setTimeout(() => { if (document.hasFocus()) unshield(); }, 2500);
  }

  const IS_MAC = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
  let sticky = false;
  function stickyShield(msg) {
    clearTimeout(flash.t);
    sticky = true;
    shield(true, msg);
  }
  function unshield() {
    if (sticky) return;          // solo se quita con un clic
    shield(false);
  }

  async function wipeClipboard() {
    try { await navigator.clipboard.writeText('🔒 Captura bloqueada · ' + global.APP_CONFIG.appName); } catch (e) { /* sin permiso */ }
  }

  function onKey(e) {
    if (!CFG.enabled || !user) return;
    const k = (e.key || '').toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    // Detección anticipada: el sistema operativo se queda con la tecla
    // 3/4/5 (Mac) o S (Windows) y el navegador nunca la ve, pero SÍ ve
    // Cmd+Shift / la tecla Windows un instante antes. Se tapa la pantalla
    // en ese momento y se queda tapada hasta que el alumno haga clic.
    const macCombo = IS_MAC && ((k === 'shift' && e.metaKey) || (k === 'meta' && e.shiftKey));
    const winKey = !IS_MAC && (k === 'meta' || k === 'os');
    if ((macCombo || winKey) && !permitted()) {
      stickyShield('📸 Pantalla protegida contra capturas');
      log('posible_captura', IS_MAC ? 'Cmd+Shift' : 'Tecla Windows');
      return;
    }
    const isShot = k === 'printscreen' || e.keyCode === 44 ||
      (e.metaKey && e.shiftKey && ['3', '4', '5', 's'].includes(k)) ||
      (e.ctrlKey && e.shiftKey && k === 's') ||
      (k === 's' && e.shiftKey && e.getModifierState && e.getModifierState('OS'));
    if (isShot) {
      if (permitted()) return;
      e.preventDefault();
      wipeClipboard();
      flash('📸 Captura de pantalla detectada');
      log('intento_captura', e.type + ':' + (e.key || e.keyCode));
      return;
    }
    if (ctrl && ['p', 's', 'u'].includes(k)) { e.preventDefault(); log('atajo_bloqueado', 'Ctrl+' + k.toUpperCase()); flash('Acción no permitida'); return; }
    if (k === 'f12' || (ctrl && e.shiftKey && ['i', 'j', 'c'].includes(k))) { e.preventDefault(); log('herramientas_desarrollador', k); return; }
    if (CFG.blockCopyPaste && ctrl && ['c', 'x', 'a'].includes(k) && !isEditable(e.target)) { e.preventDefault(); }
  }

  function isEditable(el) { return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'); }

  function buildWatermark() {
    if (!CFG.watermark || !user) return;
    const wm = $('watermark');
    const now = new Date().toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
    const text = `${user.name} · ${user.email} · ${now}`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='220'><text x='0' y='120' fill='rgba(60,20,120,0.10)' font-family='sans-serif' font-size='15' font-weight='700' transform='rotate(-24 210 110)'>${text.replace(/[<>&'"]/g, '')}</text></svg>`;
    wm.style.backgroundImage = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
    wm.classList.add('show');
  }

  function updatePermitBanner() {
    const b = $('permit-banner');
    if (permitted()) {
      const s = Math.ceil((permitUntil - Date.now()) / 1000);
      b.innerHTML = `📸 Capturas permitidas por <b>${s}s</b>`;
      b.classList.add('show');
      document.body.classList.add('permit');
    } else {
      b.classList.remove('show');
      document.body.classList.remove('permit');
      clearInterval(permitTimer); permitTimer = null;
    }
  }

  const P = {
    init(u) {
      user = u;
      if (!CFG.enabled || started) { buildWatermark(); return; }
      started = true;
      buildWatermark();
      clearInterval(wmTimer); wmTimer = setInterval(buildWatermark, 60000);
      document.addEventListener('keydown', onKey, true);
      document.addEventListener('keyup', (e) => { if ((e.key === 'PrintScreen' || e.keyCode === 44) && user && !permitted()) { wipeClipboard(); flash('📸 Captura de pantalla detectada'); log('intento_captura', 'keyup:PrintScreen'); } }, true);
      document.addEventListener('contextmenu', (e) => { if (user && !isEditable(e.target)) e.preventDefault(); });
      document.addEventListener('dragstart', (e) => { if (user) e.preventDefault(); });
      ['copy', 'cut'].forEach((ev) => document.addEventListener(ev, (e) => {
        if (!user || !CFG.blockCopyPaste || permitted()) return;
        if (isEditable(e.target) && !e.target.closest('.exam')) return;
        e.preventDefault(); log('intento_copiar', ev);
      }));
      document.addEventListener('paste', (e) => {
        if (!user || !CFG.blockCopyPaste) return;
        if (e.target.closest && e.target.closest('.answer-zone')) { e.preventDefault(); log('intento_pegar', 'respuesta'); flash('Pegar respuestas no está permitido'); }
      });
      if (CFG.blurOnFocusLoss) {
        window.addEventListener('blur', () => { if (user) { shield(true, 'Vuelve a la plataforma para continuar'); if (examUnit && !permitted()) log('salio_de_ventana', 'blur'); } });
        window.addEventListener('focus', () => unshield());
        document.addEventListener('visibilitychange', () => {
          if (!user) return;
          if (document.hidden) { shield(true, 'Vuelve a la plataforma para continuar'); if (examUnit && !permitted()) log('cambio_de_pestana', 'hidden'); }
        });
      }
      const sh = document.getElementById('shield'); if (sh) sh.addEventListener('click', () => { window.focus(); sticky = false; shield(false); });
      window.addEventListener('beforeprint', () => { if (user) log('intento_imprimir'); });
    },
    stop() { user = null; sticky = false; shield(false); const w = $('watermark'); if (w) w.classList.remove('show'); },
    setExam(unit) { examUnit = unit; },
    isPermitted: permitted,
    async redeem(code) {
      const secs = await global.DB.redeemScreenshotCode(code);
      if (!secs) return 0;
      permitUntil = Date.now() + secs * 1000;
      sticky = false;
      shield(false);
      updatePermitBanner();
      clearInterval(permitTimer); permitTimer = setInterval(updatePermitBanner, 500);
      return secs;
    },
  };
  global.Protection = P;
})(window);
