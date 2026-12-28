/* Трубы на готовой схеме: обрыв и пересечения. Работает после всех рисунков, поэтому правило действует и для новых схем.
   1. Волна `brk` обрывает трубу: конец трубы подрезается до волны, цвет и толщина у обрыва берутся с самой трубы.
   2. Две трубы, которые проходят одна над другой без соединения, не сливаются: у нижней остаётся разрыв.
   Соединение узнаётся по концу трубы: если она кончается на другой, это тройник, его не трогают. */
(function (root) {
  const F = root.Figures, N = '-?[\\d.]+', num = s => (s.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number), r2 = v => +v.toFixed(2);
  /* путь → куски [x, y, X, Y, кривая?]; команды M L H V Q C T и их относительные формы */
  const parse = d => {
    const o = []; let x = 0, y = 0, sx = 0, sy = 0, cx, cy, cur;
    for (const [, k, a] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
      const v = num(a), K = k.toUpperCase(), rel = k !== K, n = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, T: 2, Z: 0 }[K];
      if (n === undefined) return null;
      if (K === 'Z') { cur.push([x, y, sx, sy]); x = sx; y = sy; continue; }
      for (let i = 0; i < v.length; i += n) {
        const p = v.slice(i, i + n), ox = rel ? x : 0, oy = rel ? y : 0;
        const X = K === 'V' ? x : p[K === 'H' ? 0 : n - 2] + ox, Y = K === 'H' ? y : p[K === 'V' ? 0 : n - 1] + oy;
        if (K === 'M' && !i) { o.push(cur = []); sx = X; sy = Y; }
        else if ('QCT'.includes(K)) {
          const c = K === 'T' ? [2 * x - cx, 2 * y - cy] : p.slice(0, -2).map((q, j) => q + (j % 2 ? oy : ox));
          cur.push([x, y, X, Y, c]); cx = c[c.length - 2]; cy = c[c.length - 1];
        } else cur.push([x, y, X, Y]);
        if (!'QT'.includes(K)) { cx = X; cy = Y; }
        x = X; y = Y;
      }
    }
    return o;
  };
  const build = o => o.filter(s => s.length).map(s => `M${r2(s[0][0])} ${r2(s[0][1])}` + s.map(([x, y, X, Y, c]) => c ? `${c.length > 2 ? 'C' : 'Q'}${c.map(r2).join(' ')} ${r2(X)} ${r2(Y)}` : Y === y ? `H${r2(X)}` : X === x ? `V${r2(Y)}` : `L${r2(X)} ${r2(Y)}`).join('')).join('');
  /* элементы схемы с местом в тексте и сдвигом группы */
  const scan = s => {
    const st = [[1, 1, 0, 0]], pipes = [], cuts = []; let ink = null, id = 0;
    for (const m of s.matchAll(/<g\b([^>]*)>|<\/g>|<path\b([^>]*?) d="([^"]*)"([^>]*)>/g)) {
      const T = st[st.length - 1];
      if (m[0] === '</g>') { st.pop(); continue; }
      if (m[0][1] === 'g') {
        let q = T && [...T]; const t = (m[1].match(/transform="([^"]*)"/) || [])[1];
        for (const [, k, a] of (t || '').matchAll(/(\w+)\(([^)]*)\)/g)) {
          const v = num(a); if (!q) break;
          if (k === 'translate') { q[2] += q[0] * v[0]; q[3] += q[1] * (v[1] || 0); } else if (k === 'scale') { q[0] *= v[0]; q[1] *= v[1] === undefined ? v[0] : v[1]; } else q = null;
        }
        q = q || null; st.push(q); if (q) q.g = ++id; continue;
      }
      if (!T) continue;
      const a = m[2] + m[4], d = m[3], w = +(a.match(/stroke-width[:=]"?([\d.]+)/) || [])[1], col = (a.match(/stroke[:=]"?(var\([^)]*\)|#\w+)/) || [])[1];
      const at = { i: m.index, n: m[0].length, d, w, T, g: T.g || 0 };
      if (/class="fwo"/.test(a) && w || !/class=/.test(a) && /fill="none"/.test(a) && col === 'var(--ink)' && w >= 3.5) ink = at;
      else if (ink && ink.d === d && col && w < ink.w) { if (!ink.col) { ink.col = col; ink.p = parse(d); if (ink.p) pipes.push(ink); } }
      else if (/^\s*fill="none"/.test(a) && /^var\(--r-/.test(col) && w >= 1.8 && w < 5) { const l = { ...at, col, p: parse(d), line: 1 }; if (l.p) pipes.push(l); }
      else if (/class="fax" stroke-linecap/.test(a)) {
        const v = num(d); if (v.length === 10 && v[0] === v[4]) { const b = s.slice(0, m.index).match(new RegExp(`<path fill="([^"]*)" d="[^"]*Z"/><path fill="none" stroke="var\\(--ink\\)" stroke-width="1.5" d="M(${N}) (${N})H${N}M${N} (${N})H${N}"/>$`)); if (b) cuts.push({ i: m.index - b[0].length, n: b[0].length + m[0].length, X: +b[2], x: v[0], y: v[5], w: +b[4] - +b[3] + 1.5, col: b[1], T, g: T.g || 0 }); }
      }
    }
    return { pipes, cuts };
  };
  const wave = (x, y, w, dir, col, X) => {
    const r = w / 2 - .75, h = r + 5, q = n => 1.8 * n * (1 - n / h), D = q(r), v = r - .75, e = q(v), z = X - dir;
    return `<path fill="${col}" d="M${r2(z)} ${r2(y - v)}H${r2(x + e)}Q${r2(x + .9 * v)} ${r2(y - v / 2)} ${x} ${y}Q${r2(x - .9 * v)} ${r2(y + v / 2)} ${r2(x - e)} ${r2(y + v)}H${r2(z)}Z"/><path fill="none" stroke="var(--ink)" stroke-width="1.5" d="M${r2(X)} ${r2(y - r)}H${r2(x + D)}M${r2(X)} ${r2(y + r)}H${r2(x - D)}"/><path class="fax" stroke-linecap="round" d="M${x} ${r2(y - h)}Q${r2(x + h * .9)} ${r2(y - h / 2)} ${x} ${y}Q${r2(x - h * .9)} ${r2(y + h / 2)} ${x} ${r2(y + h)}"/>`;
  };
  const glob = (T, [x, y, X, Y, c]) => [T[0] * x + T[2], T[1] * y + T[3], T[0] * X + T[2], T[1] * Y + T[3], c];
  const fix = (s, log, joined) => {
    const { pipes, cuts } = scan(s), rep = [];
    for (const b of cuts) {
      /* волна у края рисунка: завиток должен поместиться */
      const m = (b.w / 2 + 4.25) * .45 + 1.25, [k, , o] = b.T; if (k > 0) b.x = r2(Math.min(Math.max(b.x, m - o / k), (340 - o) / k - m));
      /* конец трубы у волны: горизонтальный кусок, который начинается или кончается рядом; с какой стороны идёт труба, видно по нему */
      const near = [];
      for (const p of pipes) if (p.g === b.g && !p.line) for (const q of p.p) for (const [e, j] of [[q[0], 0], [q[q.length - 1], 2]]) {
        if (!e || e[4] || Math.abs(e[1] - e[3]) > .3 || Math.abs(e[1] - b.y) > 1.5 || Math.abs(e[j] - b.x) > 16) continue;
        near.push({ p, e, j, dir: Math.sign(e[j] - e[2 - j]), far: Math.abs(e[j] - b.x) });
      }
      near.sort((m, n) => m.far - n.far); const own = near[0];
      if (!own || !own.dir) { log && log.push(`обрыв без трубы ${b.x},${b.y}`); continue; }
      const dir = own.dir, R = own.p.w / 2 - .75, D = 1.8 * R * (1 - R / (R + 5)); let end = own.e[own.j];
      for (const n of near) if (n.dir === dir) {
        const lim = b.x - dir * (D + .3); if ((n.e[n.j] - lim) * dir <= 0) continue;
        if ((lim - n.e[2 - n.j]) * dir < 1) { log && log.push(`короткая труба у обрыва ${b.x},${b.y}`); continue; }
        n.e[n.j] = r2(lim); n.p.ch = 1; if (n === own) end = n.e[n.j];
      }
      rep.push([b.i, b.n, wave(b.x, b.y, own.p.w, dir, own.p.col, r2((end - (b.x - dir * (D + 1))) * dir > 0 ? b.x - dir * (D + 1) : end - dir * .3))]);
    }
    /* пересечения: режется та труба, что нарисована раньше; если на ней нет места, другая */
    const G = [];
    pipes.forEach((p, a) => p.p.forEach((q, qi) => q.forEach((e, k) => G.push({ p, a, q, e, g: glob(p.T, e), w: p.w * Math.abs(p.T[0]) }))));
    const gaps = new Map();
    if (!joined) for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
      const A = G[i], B = G[j]; if (A.g[4] || B.g[4] || A.p === B.p && A.q === B.q && Math.abs(A.q.indexOf(A.e) - A.q.indexOf(B.e)) < 2) continue;
      const [x, y, X, Y] = A.g, [u, v, U, V] = B.g, dx = X - x, dy = Y - y, ex = U - u, ey = V - v, den = dx * ey - dy * ex, la = Math.hypot(dx, dy), lb = Math.hypot(ex, ey);
      if (Math.abs(den) < .3 * la * lb) continue;
      const t = ((u - x) * ey - (v - y) * ex) / den, z = ((u - x) * dy - (v - y) * dx) / den; if (t <= 0 || t >= 1 || z <= 0 || z >= 1) continue;
      const ra = Math.min(t, 1 - t) * la, rb = Math.min(z, 1 - z) * lb; if (ra < B.w / 2 + 1 || rb < A.w / 2 + 1) continue; /* тройник */
      const ha = B.w / 2 + 2.2, hb = A.w / 2 + 2.2, C = ra > ha + 1 ? [A, t, ha / la] : rb > hb + 1 ? [B, z, hb / lb] : null;
      log && log.push(`${C ? 'разрыв' : 'НЕТ МЕСТА'} ${r2(x + dx * t)},${r2(y + dy * t)}`);
      if (C) { gaps.has(C[0].e) || gaps.set(C[0].e, []); gaps.get(C[0].e).push([C[1] - C[2], C[1] + C[2]]); C[0].p.ch = 1; }
    }
    for (const p of pipes) if (p.ch) {
      const o = [];
      for (const q of p.p) { let cur = []; o.push(cur);
        for (const e of q) { const g = (gaps.get(e) || []).sort((a, b) => a[0] - b[0]), [x, y, X, Y] = e, at = t => [x + (X - x) * t, y + (Y - y) * t]; let t0 = 0;
          if (!g.length) { cur.push(e); continue; }
          for (const [a, b] of g) { if (a > t0 + .001) cur.push([...at(t0), ...at(a)]); o.push(cur = []); t0 = Math.max(t0, b); }
          if (t0 < .999) cur.push([...at(t0), X, Y]); } }
      const nd = build(o); let i = p.i;
      /* контур, цвет и штрих реагента идут подряд с одним путём */
      for (const m of s.slice(p.i).matchAll(/<path\b[^>]*? d="([^"]*)"[^>]*>/g)) { if (m[1] !== p.d || p.i + m.index !== i) break; rep.push([i, m[0].length, m[0].replace(` d="${p.d}"`, ` d="${nd}"`)]); i += m[0].length; }
    }
    rep.sort((a, b) => b[0] - a[0]).forEach(([i, n, t]) => { s = s.slice(0, i) + t + s.slice(i + n); });
    return s;
  };
  F.pipes = fix;
  /* без разрывов: v23b — план кольцевой сети, zv207h и zv207t7 — обводная линия, там трубы на перекрёстках соединены; v30c — фиолетовая черта там не труба, а уровень раствора */
  const JOINED = new Set(['v23b', 'v30c', 'zv207h', 'zv207t7']);
  for (const id in F.F) F.F[id].s = fix(F.F[id].s, null, JOINED.has(id));
  for (const id in F.V || {}) F.V[id][1] = fix(F.V[id][1], null, JOINED.has(id));
})(typeof window !== 'undefined' ? window : globalThis);
