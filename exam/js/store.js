/* Прогресс: Telegram CloudStorage, запасной вариант в браузере, затем память. */
(function (root) {
  const tg = root.Telegram && root.Telegram.WebApp;
  const inTg = !!(tg && tg.initData);
  const cloud = inTg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.9') ? tg.CloudStorage : null;
  const PRE = 'sx_', mem = {};
  /* обзор вёрстки all.html: прогресс не читается и не записывается */
  const demo = !inTg && /[?&]demo=/.test((root.location || {}).search || '');
  let ls = null; if (!demo) try { ls = root['local' + 'Storage']; ls.setItem(PRE + 't', '1'); ls.removeItem(PRE + 't'); } catch (e) { ls = null; }
  const day = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
  const blank = () => ({ meta: { ts: 0, c: 'opv', streak: 0, last: 0, today: 0, theme: 'auto', ex: {} }, p: {}, go: { ts: 0, l: [] } });
  let st = blank();
  const put = (k, v) => { const s = JSON.stringify(v); mem[k] = s; try { ls && ls.setItem(PRE + k, s); } catch (e) { } if (cloud) try { cloud.setItem(PRE + k, s, () => { }); } catch (e) { } };
  const parse = s => { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  const getLocal = k => { try { return parse(ls ? ls.getItem(PRE + k) : mem[k]); } catch (e) { return null; } };
  const getCloud = ks => new Promise(r => { if (!cloud) return r({}); const t = setTimeout(() => r({}), 2500); try { cloud.getItems(ks.map(k => PRE + k), (e, v) => { clearTimeout(t); r(e ? {} : v || {}); }); } catch (e) { clearTimeout(t); r({}); } });
  const VER = 2, IV = [0, 1, 3, 7, 14, 30];
  const Store = {
    tg, inTg, demo, day, get s() { return st; },
    async load(ids) {
      const old = ['k1', 'k2'], ks = ['meta', 'go', ...ids.map(i => 'p_' + i), ...old.map(i => 'p_' + i)], cv = await getCloud(ks);
      const pick = k => { const a = getLocal(k), b = parse(cv[PRE + k]); return a && b ? ((b.ts || 0) > (a.ts || 0) ? b : a) : a || b; };
      Object.assign(st.meta, pick('meta') || {});
      st.go = pick('go') || st.go;
      ids.forEach(i => { st.p[i] = pick('p_' + i) || { ts: 0, q: {} }; });
      /* коллоквиумы 1 и 2 стали одним курсом evv: прогресс переносится, старые записи не удаляются */
      if (st.p.evv && !st.p.evv.ts) old.forEach((k, i) => { const o = pick('p_' + k); if (!o) return; Object.entries(o.q).forEach(([n, r]) => { st.p.evv.q[`${i + 1}.${n}`] = r; }); st.p.evv.ts = Math.max(st.p.evv.ts, o.ts || 1); });
      if (old.includes(st.meta.c)) st.meta.c = 'evv';
      const ex = old.map(k => st.meta.ex[k]).filter(Boolean).sort();
      if (ex.length) { st.meta.ex.evv = st.meta.ex.evv || ex.find(d => day(new Date(d + 'T12:00')) >= day()) || ex.pop(); old.forEach(k => delete st.meta.ex[k]); }
      /* прежнее поле даты могло сохранить недописанный год, например 0202 */
      Object.keys(st.meta.ex).forEach(k => { if (!/^20\d\d-\d\d-\d\d$/.test(st.meta.ex[k])) delete st.meta.ex[k]; });
      /* состав заданий изменился: старые отметки ошибок указывали бы на другие задания */
      ids.forEach(i => { const p = st.p[i]; if (p.v !== VER) { Object.values(p.q).forEach(r => { r[3] = 0; }); p.v = VER; } });
      if (st.meta.last < day() - 1) st.meta.streak = 0;
      if (st.meta.last !== day()) st.meta.today = 0;
    },
    saveMeta() { st.meta.ts = Date.now(); put('meta', st.meta); },
    /* начатые уроки, см. lesson.js */
    saveGo(l) { st.go = { ts: Date.now(), l }; put('go', st.go); },
    /* запись вопроса: [пройден, ступень, день повторения, маска ошибок] */
    rec(c, n) { return st.p[c].q[n] || null; },
    /* fixed: ошибка была, но в конце занятия задание решено верно; интервал начинается заново, повторение завтра, а не сегодня */
    result(c, n, ok, wrong = 0, fixed = false) {
      const r = st.p[c].q[n] || [0, 0, 0, 0]; if (fixed) r[1] = 0;
      r[1] = ok ? Math.min(IV.length - 1, r[1] + 1) : 0; r[2] = day() + (ok ? IV[r[1]] : 0); r[3] = wrong;
      st.p[c].q[n] = r; st.p[c].ts = Date.now(); put('p_' + c, st.p[c]);
    },
    done(c, n, wrong, fixed) {
      const f = st.p[c].q[n] || [0, 0, 0, 0]; f[0] = 1; st.p[c].q[n] = f;
      this.result(c, n, !wrong, wrong, fixed); this.tick();
    },
    tick() { const d = day(), m = st.meta; if (m.last !== d) { m.streak = m.last === d - 1 ? m.streak + 1 : 1; m.last = d; m.today = 0; } m.today++; this.saveMeta(); },
    due(c) { const d = day(); return Object.entries(st.p[c].q).filter(([, r]) => r[2] <= d).map(([n]) => n); },
    reset(c) { st.p[c] = { ts: Date.now(), v: VER, q: {} }; put('p_' + c, st.p[c]); this.saveGo(st.go.l.filter(e => e.c !== c)); }
  };
  root.Store = Store;
})(window);
