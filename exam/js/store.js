/* Прогресс: Telegram CloudStorage, запасной вариант в браузере, затем память. */
(function (root) {
  const tg = root.Telegram && root.Telegram.WebApp;
  const inTg = !!(tg && tg.initData);
  const cloud = inTg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.9') ? tg.CloudStorage : null;
  const PRE = 'sx_', mem = {};
  let ls = null; try { ls = root['local' + 'Storage']; ls.setItem(PRE + 't', '1'); ls.removeItem(PRE + 't'); } catch (e) { ls = null; }
  const day = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
  const blank = () => ({ meta: { ts: 0, c: 'opv', streak: 0, last: 0, today: 0, theme: 'auto', ex: {} }, p: {} });
  let st = blank();
  const put = (k, v) => { const s = JSON.stringify(v); mem[k] = s; try { ls && ls.setItem(PRE + k, s); } catch (e) { } if (cloud) try { cloud.setItem(PRE + k, s, () => { }); } catch (e) { } };
  const parse = s => { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  const getLocal = k => { try { return parse(ls ? ls.getItem(PRE + k) : mem[k]); } catch (e) { return null; } };
  const getCloud = ks => new Promise(r => { if (!cloud) return r({}); const t = setTimeout(() => r({}), 2500); try { cloud.getItems(ks.map(k => PRE + k), (e, v) => { clearTimeout(t); r(e ? {} : v || {}); }); } catch (e) { clearTimeout(t); r({}); } });
  const IV = [0, 1, 3, 7, 14, 30];
  const Store = {
    tg, inTg, day, get s() { return st; },
    async load(ids) {
      const ks = ['meta', ...ids.map(i => 'p_' + i)], cv = await getCloud(ks);
      const pick = k => { const a = getLocal(k), b = parse(cv[PRE + k]); return a && b ? ((b.ts || 0) > (a.ts || 0) ? b : a) : a || b; };
      Object.assign(st.meta, pick('meta') || {});
      ids.forEach(i => { st.p[i] = pick('p_' + i) || { ts: 0, q: {} }; });
      if (st.meta.last < day() - 1) st.meta.streak = 0;
      if (st.meta.last !== day()) st.meta.today = 0;
    },
    saveMeta() { st.meta.ts = Date.now(); put('meta', st.meta); },
    /* запись вопроса: [пройден, ступень, день повторения, маска ошибок] */
    rec(c, n) { return st.p[c].q[n] || null; },
    result(c, n, ok, wrong = 0) {
      const r = st.p[c].q[n] || [0, 0, 0, 0];
      r[1] = ok ? Math.min(IV.length - 1, r[1] + 1) : 0; r[2] = day() + (ok ? IV[r[1]] : 0); r[3] = wrong;
      st.p[c].q[n] = r; st.p[c].ts = Date.now(); put('p_' + c, st.p[c]);
    },
    done(c, n, wrong) {
      const f = st.p[c].q[n] || [0, 0, 0, 0]; f[0] = 1; st.p[c].q[n] = f;
      this.result(c, n, !wrong, wrong); this.tick();
    },
    tick() { const d = day(), m = st.meta; if (m.last !== d) { m.streak = m.last === d - 1 ? m.streak + 1 : 1; m.last = d; m.today = 0; } m.today++; this.saveMeta(); },
    due(c) { const d = day(); return Object.entries(st.p[c].q).filter(([, r]) => r[2] <= d).map(([n]) => n); },
    reset(c) { st.p[c] = { ts: Date.now(), q: {} }; put('p_' + c, st.p[c]); }
  };
  root.Store = Store;
})(window);
