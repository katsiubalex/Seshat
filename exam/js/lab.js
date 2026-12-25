/* Тренажёр графика работ: расчёт без экрана и рисунок. Бригада j делает свою работу на участках 1…m. w: [работа, человек]; d: дней на участке по бригадам. */
(function (root) {
  const COL = ['var(--gold)', 'var(--blue)', 'var(--waste)'];
  /* d[j] — число дней на любом участке или список дней по участкам (матрица) */
  const at = (d, i, j) => Array.isArray(d[j]) ? d[j][i] : d[j], sum = a => a.reduce((x, y) => x + y, 0), days = (d, k, j) => sum(Array.from({ length: k }, (_, i) => at(d, i, j)));
  root.Lab = {
    MODE: { seq: 'Последовательно', par: 'Параллельно', flow: 'Потоком', two: 'Два потока', nir: 'НИР', nofr: 'НОФР', mkr: 'МКР' },
    /* неритмичный поток: МКР — начало по большему из двух окончаний; НИР — бригада без простоев; НОФР — тот же расчёт, где участки и бригады поменялись местами */
    matrix(m, d, mode) {
      const n = d.length, s = Array.from({ length: m }, () => Array(n).fill(0));
      if (mode === 'mkr') { for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) s[i][j] = Math.max(i ? s[i - 1][j] + at(d, i - 1, j) : 0, j ? s[i][j - 1] + at(d, i, j - 1) : 0); return s; }
      const line = (N, M, t) => { const o = [0], pre = (a, i) => sum(Array.from({ length: i }, (_, k) => t(k, a))); for (let a = 1; a < N; a++) o[a] = o[a - 1] + Math.max(...Array.from({ length: M }, (_, i) => pre(a - 1, i + 1) - pre(a, i))); return (i, a) => o[a] + pre(a, i); };
      const f = mode === 'nir' ? line(n, m, (i, j) => at(d, i, j)) : line(m, n, (j, i) => at(d, i, j));
      return s.map((r, i) => r.map((_, j) => mode === 'nir' ? f(i, j) : f(j, i)));
    },
    /* начала работ s[участок][бригада]; mode числом — сколько участков ведут одновременно, на каждом полный комплект бригад; off — заданные вручную дни выхода бригад, дальше бригада идёт без перерыва */
    starts(m, d, mode, off) {
      if (['nir', 'nofr', 'mkr'].includes(mode)) return this.matrix(m, d, mode);
      const S = d.reduce((a, b) => a + b, 0), pre = d.map((_, j) => d.slice(0, j).reduce((a, b) => a + b, 0));
      if (off) return Array.from({ length: m }, (_, i) => d.map((_, j) => off[j] + sum(Array.from({ length: i }, (_, k) => at(d, k, j)))));
      if (mode > 0) return Array.from({ length: m }, (_, i) => pre.map(p => Math.floor(i / mode) * S + p));
      if (mode === 'seq') return Array.from({ length: m }, (_, i) => pre.map(p => i * S + p));
      if (mode === 'par') return Array.from({ length: m }, () => pre.slice());
      if (mode === 'two') { const h = Math.ceil(m / 2), f = this.starts(h, d, 'flow'); return Array.from({ length: m }, (_, i) => f[i < h ? i : m - 1 - i]); }
      /* поток: следующая бригада выходит как можно раньше, но не догоняет предыдущую ни на одном участке */
      const o = [0]; for (let j = 1; j < d.length; j++) o[j] = Math.max(...Array.from({ length: m }, (_, i) => o[j - 1] + days(d, i + 1, j - 1) - days(d, i, j)));
      return this.starts(m, d, 0, o);
    },
    plan(m, d, w, mode, off) {
      const s = this.starts(m, d, mode, off), T = Math.max(...s.map((r, i) => Math.max(...r.map((x, j) => x + at(d, i, j))))), men = Array(T).fill(0), clash = [];
      s.forEach((r, i) => r.forEach((x, j) => { for (let k = x; k < x + at(d, i, j); k++) men[k] += w[j][1]; if (j && x < r[j - 1] + at(d, i, j - 1)) clash.push([i, j]); }));
      /* простои: сколько дней бригады ждут участок и сколько дней начатые участки стоят без работы */
      const n = d.length, gap = (list) => list.slice(1).reduce((a, x, i) => a + x[0] - list[i][1], 0), cell = (i, j) => [s[i][j], s[i][j] + at(d, i, j)];
      const crew = sum(d.map((_, j) => gap(s.map((_, i) => cell(i, j))))), site = sum(s.map((_, i) => gap(Array.from({ length: n }, (_, j) => cell(i, j)))));
      return { s, T, men, R: Math.max(...men), clash, crew, site, work: sum(s.map((_, i) => sum(d.map((_, j) => at(d, i, j) * w[j][1])))) };
    },
    /* top — людей во всю высоту графика: с общим масштабом одинаковый труд занимает одинаковую площадь */
    svg(p, d, w, max, top) {
      const m = p.s.length, X = 26, k = 306 / max, rh = Math.max(12, Math.min(26, 150 / m)), T0 = 16, H = T0 + m * rh, B = H + 74, st = [1, 2, 4, 5, 10, 20].find(x => max / x <= 9) || 40, mh = top || Math.max(p.R, 1);
      let o = `<text class="fx" x="6" y="12">участок</text>`;
      for (let t = 0; t <= max; t += st) o += `<path class="ft" stroke-opacity=".35" d="M${X + t * k} ${T0}V${B + 4}"/><text class="fx fnum" text-anchor="middle" x="${X + t * k}" y="${B + 16}">${t}</text>`;
      p.s.forEach((r, i) => {
        o += `<text class="fx fnum" x="${X - 8}" text-anchor="end" y="${T0 + i * rh + rh / 2 + 4}">${i + 1}</text>`;
        r.forEach((x, j) => { const bad = p.clash.some(c => c[0] === i && c[1] === j), W = at(d, i, j) * k; o += `<rect x="${(X + x * k).toFixed(2)}" y="${T0 + i * rh + 2}" width="${W.toFixed(2)}" height="${rh - 4}" fill="${COL[j]}" fill-opacity="${bad ? .45 : .85}"${bad ? ' stroke="var(--bad)" stroke-width="3"' : ''}/>`; });
      });
      o += `<path class="fmen" d="M${X} ${B}${p.men.map((n, t) => `V${(B - 44 * n / mh).toFixed(1)}H${(X + (t + 1) * k).toFixed(1)}`).join('')}V${B}Z"/>`;
      o += `<path class="fax" d="M${X} ${T0}V${B}H336"/><text class="fx" text-anchor="end" x="336" y="${B + 32}">дни</text><text class="fx" x="${X + 6}" y="${H + 20}">людей в день, наибольшее ${p.R}</text>`;
      const t = `График: участков ${m}, срок ${p.T} дн., людей не больше ${p.R}`;
      return root.Figures ? root.Figures.sheet(t, o, B + 38) : `<svg class="fig" viewBox="0 0 340 ${B + 38}" role="img" aria-label="${t}">${o}</svg>`;
    },
    /* циклограмма тех же работ: время вправо, участки вверх, линия — одна бригада; красным показан участок, где линии пересеклись */
    cyc(p, d, max) {
      const m = p.s.length, X = 34, k = 296 / max, rh = Math.min(40, 170 / m), B = 20 + m * rh, st = [1, 2, 4, 5, 10].find(x => max / x <= 9);
      let o = '<text class="fx" x="6" y="12">участок</text>';
      p.clash.forEach(([i]) => { o += `<rect x="${X}" y="${B - (i + 1) * rh}" width="${296}" height="${rh}" fill="var(--bad)" fill-opacity=".16"/>`; });
      for (let t = 0; t <= max; t += st) o += `<path class="ft" stroke-opacity=".35" d="M${X + t * k} 20V${B + 4}"/><text class="fx fnum" text-anchor="middle" x="${X + t * k}" y="${B + 16}">${t}</text>`;
      for (let i = 0; i < m; i++) o += `<path class="ft" d="M${X} ${B - (i + 1) * rh}H330"/><text class="fx fnum" x="${X - 9}" text-anchor="end" y="${B - (i + .5) * rh + 4}">${i + 1}</text>`;
      d.forEach((_, j) => { o += `<path fill="none" stroke="${COL[j]}" stroke-width="3" d="M${p.s.map((r, i) => `${(X + r[j] * k).toFixed(1)} ${B - i * rh}L${(X + (r[j] + at(d, i, j)) * k).toFixed(1)} ${B - (i + 1) * rh}`).join('L')}"/>`; });
      o += `<path class="fax" d="M${X} 20V${B}H336"/><text class="fx" text-anchor="end" x="336" y="${B + 32}">дни</text>`;
      return root.Figures.sheet(`Циклограмма: участков ${m}, срок ${p.T} дн.`, o, B + 38);
    },
    /* матрица продолжительностей: строки — участки, столбцы — бригады */
    grid: (d, w) => `<b>Сколько дней занимает работа</b><table class="mx"><tr><th>Участок</th>${w.map((x, j) => `<th><i style="background:${COL[j]}"></i>${x[0]}</th>`).join('')}</tr>${d[0].map((_, i) => `<tr><th class="num">${i + 1}</th>${d.map(c => `<td class="num">${c[i]}</td>`).join('')}</tr>`).join('')}</table>`,
    /* условие и обозначения цветов: кто и сколько работает на одном участке; стоит перед графиком в каждом тренажёре */
    site: (d, w, one) => Array.isArray(d[0]) ? root.Lab.grid(d, w) : `<b>На ${one || 'одном участке'} по очереди:</b><ul>${w.map((x, j) => `<li><i style="background:${COL[j]}"></i><span class="g">${x[0]}</span><span class="num">${d[j]} дн.</span><span class="num">${x[1]} чел.</span></li>`).join('')}</ul><p>На ${one || 'одном участке'} занято не больше ${Math.max(...w.map(x => x[1]))} человек.</p>`,
    /* решение задачи тренажёра: пустая строка, если принято, иначе что именно не так */
    judge(q, p, mode, m) {
      if (p.clash.length) return `На участке ${p.clash[0][0] + 1} бригады мешают друг другу: предыдущая работа ещё не закончена.`;
      if (q.mode && q.mode !== mode) return q.no;
      if (q.T && p.T > q.T) return `Срок ${p.T} дн., а нужно не больше ${q.T}.`;
      if (q.R && p.R > q.R) return `Нужно ${p.R} чел. одновременно, а можно не больше ${q.R}.`;
      if (q.crew != null && p.crew > q.crew) return `Бригады ждут участок ${p.crew} дн. в сумме, а простой не допускается.`;
      if (q.site != null && p.site > q.site) return `Начатые участки стоят без работы ${p.site} дн. в сумме, а перерывы не допускаются.`;
      return q.m && q.m !== m ? q.no : '';
    }
  };
})(window);
