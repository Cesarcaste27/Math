/* =========================================================
   CAPA DE DATOS
   - Con Supabase configurado: datos reales en la nube.
   - Sin Supabase: MODO DEMO con localStorage (un solo equipo).
   ========================================================= */
(function (global) {
  'use strict';
  const CFG = global.APP_CONFIG;

  function randomCode(len = 6) {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O ni 1/I
    const arr = new Uint32Array(len);
    (global.crypto || window.crypto).getRandomValues(arr);
    return Array.from(arr, (v) => abc[v % abc.length]).join('');
  }

  function translateError(e) {
    const m = (e && (e.message || e.error_description || String(e))) || 'Error desconocido';
    if (/Invalid login credentials/i.test(m)) return 'Correo o contraseña incorrectos.';
    if (/already registered|already exists/i.test(m)) return 'Ese correo ya está registrado. Inicia sesión.';
    if (/Password should be at least/i.test(m)) return 'La contraseña debe tener al menos 6 caracteres.';
    if (/Email not confirmed/i.test(m)) return 'Debes confirmar tu correo antes de entrar (revisa tu bandeja).';
    if (/valid email|invalid format/i.test(m)) return 'Escribe un correo válido.';
    if (/row-level security/i.test(m)) return 'No tienes permiso para esta acción (¿la unidad está desbloqueada?).';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'Sin conexión a internet. Intenta de nuevo.';
    return m;
  }

  /* =================== SUPABASE =================== */
  function SupabaseDB() {
    const sb = global.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
    let me = null;
    const ok = ({ data, error }) => { if (error) throw new Error(translateError(error)); return data; };

    return {
      mode: 'supabase',
      async init() { return this.loadUser(); },
      async loadUser() {
        const { data: { session } } = await sb.auth.getSession();
        if (!session) { me = null; return null; }
        const { data: p, error } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
        if (error) throw new Error(translateError(error));
        me = { id: session.user.id, email: session.user.email, name: p ? p.full_name : session.user.email, group: p ? p.group_name : '', role: p ? p.role : 'student' };
        return me;
      },
      async signUp({ name, group, email, password }) {
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: name, group_name: group } } });
        if (error) throw new Error(translateError(error));
        if (!data.session) return { needsConfirm: true };
        return { user: await this.loadUser() };
      },
      async signIn(email, password) {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw new Error(translateError(error));
        return this.loadUser();
      },
      async signOut() { await sb.auth.signOut(); me = null; },
      async resetPassword(email) {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('#')[0] });
        if (error) throw new Error(translateError(error));
      },

      async getUnlocks() { return ok(await sb.from('unlocks').select('unit').eq('student_id', me.id)).map((r) => r.unit); },
      async redeemUnitCode(unit, code) { return !!ok(await sb.rpc('redeem_unit_code', { p_unit: unit, p_code: code })); },
      async saveResult(r) {
        ok(await sb.from('results').insert({ student_id: me.id, unit: r.unit, score: r.score, total: r.total, percent: r.percent, seconds: r.seconds, study_seconds: r.studySeconds, detail: r.detail }));
      },
      async getMyResults() { return ok(await sb.from('results').select('*').eq('student_id', me.id).order('created_at')); },
      async logEvent(type, unit, detail) {
        if (!me) return;
        try { await sb.from('events').insert({ student_id: me.id, type, unit: unit || null, detail: detail ? String(detail).slice(0, 200) : null }); } catch (e) { /* silencioso */ }
      },
      async redeemScreenshotCode(code) { return ok(await sb.rpc('redeem_screenshot_code', { p_code: code })) || 0; },

      /* ---- docente ---- */
      async getStudents() { return ok(await sb.from('profiles').select('*').eq('role', 'student').order('group_name').order('full_name')); },
      async getAllResults() { return ok(await sb.from('results').select('*').order('created_at')); },
      async getAllUnlocks() { return ok(await sb.from('unlocks').select('*')); },
      async getEvents() { return ok(await sb.from('events').select('*').order('created_at', { ascending: false }).limit(1000)); },
      async getUnitCodes() { const rows = ok(await sb.from('unit_codes').select('*')); return Object.fromEntries(rows.map((r) => [r.unit, r.code])); },
      async setUnitCode(unit, code) { ok(await sb.from('unit_codes').upsert({ unit, code: code.trim().toUpperCase(), updated_at: new Date().toISOString() })); },
      async unlockFor(studentId, unit) { ok(await sb.from('unlocks').upsert({ student_id: studentId, unit })); },
      async lockFor(studentId, unit) { ok(await sb.from('unlocks').delete().eq('student_id', studentId).eq('unit', unit)); },
      async deleteResult(id) { ok(await sb.from('results').delete().eq('id', id)); },
      async createScreenshotCodes(n, validMinutes, seconds) {
        const exp = validMinutes ? new Date(Date.now() + validMinutes * 60000).toISOString() : null;
        const rows = Array.from({ length: n }, () => ({ code: randomCode(6), seconds, expires_at: exp }));
        ok(await sb.from('screenshot_codes').insert(rows));
        return rows;
      },
      async listScreenshotCodes() { return ok(await sb.from('screenshot_codes').select('*').order('created_at', { ascending: false }).limit(200)); },
      async deleteScreenshotCodes(onlyUsedOrExpired) {
        let q = sb.from('screenshot_codes').delete();
        q = onlyUsedOrExpired ? q.or(`used_by.not.is.null,expires_at.lt.${new Date().toISOString()}`) : q.neq('code', '');
        ok(await q);
      },
    };
  }

  /* =================== MODO DEMO (localStorage) =================== */
  function LocalDB() {
    const KEY = 'algebra_demo_db', SKEY = 'algebra_demo_session';
    const load = () => {
      let d; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
      d = d || {};
      d.users = d.users || []; d.unlocks = d.unlocks || []; d.results = d.results || []; d.events = d.events || [];
      d.shotCodes = d.shotCodes || []; d.unitCodes = d.unitCodes || { ...CFG.demo.unitCodes };
      if (!d.users.find((u) => u.role === 'teacher')) {
        d.users.push({ id: 'teacher', full_name: 'Docente', group_name: '', email: CFG.demo.teacherEmail.toLowerCase(), pw: hash(CFG.demo.teacherPassword), role: 'teacher', created_at: new Date().toISOString() });
      }
      return d;
    };
    const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));
    function hash(s) { let h = 5381; for (const c of String(s)) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return 'h' + (h >>> 0).toString(36); }
    let me = null;
    const toMe = (u) => (u ? { id: u.id, email: u.email, name: u.full_name, group: u.group_name, role: u.role } : null);
    let seq = Date.now();

    return {
      mode: 'demo',
      async init() { return this.loadUser(); },
      async loadUser() { const id = localStorage.getItem(SKEY); me = toMe(load().users.find((u) => u.id === id)); return me; },
      async signUp({ name, group, email, password }) {
        const d = load(); email = email.trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Escribe un correo válido.');
        if (password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
        if (d.users.find((u) => u.email === email)) throw new Error('Ese correo ya está registrado. Inicia sesión.');
        const u = { id: 'u' + (seq++).toString(36), full_name: name, group_name: group, email, pw: hash(password), role: 'student', created_at: new Date().toISOString() };
        d.users.push(u); save(d); localStorage.setItem(SKEY, u.id);
        return { user: await this.loadUser() };
      },
      async signIn(email, password) {
        const u = load().users.find((x) => x.email === email.trim().toLowerCase() && x.pw === hash(password));
        if (!u) throw new Error('Correo o contraseña incorrectos.');
        localStorage.setItem(SKEY, u.id);
        return this.loadUser();
      },
      async signOut() { localStorage.removeItem(SKEY); me = null; },
      async resetPassword() { throw new Error('En modo demo no se pueden recuperar contraseñas.'); },

      async getUnlocks() { return load().unlocks.filter((r) => r.student_id === me.id).map((r) => r.unit); },
      async redeemUnitCode(unit, code) {
        const d = load();
        const ok = (d.unitCodes[unit] || '').toUpperCase() === String(code).trim().toUpperCase();
        if (ok && !d.unlocks.find((r) => r.student_id === me.id && r.unit === unit)) d.unlocks.push({ student_id: me.id, unit, unlocked_at: new Date().toISOString() });
        if (!ok) d.events.push({ id: seq++, student_id: me.id, type: 'codigo_incorrecto', unit, detail: String(code).slice(0, 40), created_at: new Date().toISOString() });
        save(d); return ok;
      },
      async saveResult(r) {
        const d = load();
        d.results.push({ id: seq++, student_id: me.id, unit: r.unit, score: r.score, total: r.total, percent: r.percent, seconds: r.seconds, study_seconds: r.studySeconds, detail: r.detail, created_at: new Date().toISOString() });
        save(d);
      },
      async getMyResults() { return load().results.filter((r) => r.student_id === me.id); },
      async logEvent(type, unit, detail) {
        if (!me) return; const d = load();
        d.events.push({ id: seq++, student_id: me.id, type, unit: unit || null, detail: detail ? String(detail).slice(0, 200) : null, created_at: new Date().toISOString() });
        if (d.events.length > 3000) d.events = d.events.slice(-3000);
        save(d);
      },
      async redeemScreenshotCode(code) {
        const d = load(); const c = d.shotCodes.find((x) => x.code === String(code).trim().toUpperCase());
        if (!c || c.used_by || (c.expires_at && new Date(c.expires_at) < new Date())) { this.logEvent('captura_codigo_invalido', null, code); return 0; }
        c.used_by = me.id; c.used_at = new Date().toISOString(); save(d);
        this.logEvent('captura_autorizada', null, c.code);
        return c.seconds;
      },

      async getStudents() { return load().users.filter((u) => u.role === 'student'); },
      async getAllResults() { return load().results; },
      async getAllUnlocks() { return load().unlocks; },
      async getEvents() { return load().events.slice().reverse(); },
      async getUnitCodes() { return { ...load().unitCodes }; },
      async setUnitCode(unit, code) { const d = load(); d.unitCodes[unit] = code.trim().toUpperCase(); save(d); },
      async unlockFor(studentId, unit) { const d = load(); if (!d.unlocks.find((r) => r.student_id === studentId && r.unit === unit)) d.unlocks.push({ student_id: studentId, unit, unlocked_at: new Date().toISOString() }); save(d); },
      async lockFor(studentId, unit) { const d = load(); d.unlocks = d.unlocks.filter((r) => !(r.student_id === studentId && r.unit === unit)); save(d); },
      async deleteResult(id) { const d = load(); d.results = d.results.filter((r) => r.id !== id); save(d); },
      async createScreenshotCodes(n, validMinutes, seconds) {
        const d = load(); const exp = validMinutes ? new Date(Date.now() + validMinutes * 60000).toISOString() : null;
        const rows = Array.from({ length: n }, () => ({ code: randomCode(6), seconds, expires_at: exp, created_at: new Date().toISOString(), used_by: null, used_at: null }));
        d.shotCodes.unshift(...rows); save(d); return rows;
      },
      async listScreenshotCodes() { return load().shotCodes; },
      async deleteScreenshotCodes(onlyUsedOrExpired) {
        const d = load(); const now = new Date();
        d.shotCodes = onlyUsedOrExpired ? d.shotCodes.filter((c) => !c.used_by && !(c.expires_at && new Date(c.expires_at) < now)) : [];
        save(d);
      },
    };
  }

  const useSupabase = !!(CFG.supabaseUrl && CFG.supabaseAnonKey && global.supabase);
  global.DB = useSupabase ? SupabaseDB() : LocalDB();
})(window);
