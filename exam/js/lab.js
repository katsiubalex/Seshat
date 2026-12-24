/* Тренажёр графика работ: расчёт без экрана и рисунок. Бригада j делает свою работу на участках 1…m. w: [работа, человек]; d: дней на участке по бригадам. */
(function (root) {
  const COL = ['var(--gold)', 'var(--blue)', 'var(--waste)'];
  root.Lab = {
    MODE: { seq: 'Последовательно', par: 'Параллельно', flow: 'Потоком', two: 'Два потока' },
    /* начала работ s[участок][бригада]; mode числом — сколько участков ведут одновременно, на каждом полный комплект бригад; off — заданные вручную дни выхода бригад, дальше бригада идёт без перерыва */
    starts(m, d, mode, off) {
      const S = d.reduce((a, b) => a + b, 0), pre = d.map((_, j) => d.slice(0, j).reduce((a, b) => a + b, 0));
      if (off) return Array.from({ length: m }, (_, i) => d.map((t, j) => off[j] + i * t));
      if (mode > 0) return Array.from({ length: m }, (_, i) => pre.map(p => Math.floor(i / mode) * S + p));
      if (mode === 'seq') return Array.from({ length: m }, (_, i) => pre.map(p => i * S + p));
      if (mode === 'par') return Array.from({ length: m }, () => pre.slice());
      if (mode === 'two') { const h = Math.ceil(m / 2), f = this.starts(h, d, 'flow'); return Array.from({ length: m }, (_, i) => f[i < h ? i : m - 1 - i]); }
      /* поток: следующая бригада выходит как можно раньше, но не догоняет предыдущую ни на одном участке */
      const o = [0]; for (let j = 1; j < d.length; j++) o[j] = Math.max(...Array.from({ length: m }, (_, i) => o[j - 1] + (i + 1) * d[j - 1] - i * d[j]));
      return this.starts(m, d, 0, o);
    },
    plan(m, d, w, mode, off) {
      const s = this.starts(m, d, mode, off), T = Math.max(...s.map(r => Math.max(...r.map((x, j) => x + d[j])))), men = Array(T).fill(0), clash = [];
      s.forEach((r, i) => r.forEach((x, j) => { for (let k = x; k < x + d[j]; k++) men[k] += w[j][1]; if (j && x < r[j - 1] + d[j - 1]) clash.push([i, j]); }));
      return { s, T, men, R: Math.max(...men), clash, work: m * d.reduce((a, t, j) => a + t * w[j][1], 0) };
    },
    /* top — людей во всю высоту графика: с общим масштабом одинаковый труд занимает одинаковую площадь */
    svg(p, d, w, max, top) {
      const m = p.s.length, X = 26, k = 306 / max, rh = Math.max(12, Math.min(26, 150 / m)), H = m * rh, B = H + 74, st = [1, 2, 4, 5, 10, 20].find(x => max / x <= 9) || 40, mh = top || Math.max(p.R, 1);
      let o = '';
      for (let t = 0; t <= max; t += st) o += `<path class="ft" stroke-opacity=".35" d="M${X + t * k} 0V${B}"/><text class="fx" text-anchor="middle" x="${X + t * k}" y="${B + 14}">${t}</text>`;
      p.s.forEach((r, i) => {
        o += `<text class="fx" x="4" y="${i * rh + rh / 2 + 4}">${i + 1}</text>`;
        r.forEach((x, j) => { const bad = p.clash.some(c => c[0] === i && c[1] === j), W = d[j] * k; o += `<rect x="${X + x * k + .5}" y="${i * rh + 2}" width="${Math.max(1, W - 1)}" height="${rh - 4}" rx="2" fill="${COL[j]}" fill-opacity="${bad ? .45 : .85}"${bad ? ' stroke="var(--bad)" stroke-width="3"' : ''}/>`; });
      });
      p.men.forEach((n, t) => { const h = 44 * n / mh; o += `<rect x="${X + t * k}" y="${B - h}" width="${k + .3}" height="${h}" fill="var(--k)" fill-opacity=".3"/>`; });
      o += `<path class="fl" stroke-width="1.5" d="M${X} ${B}H336"/><text class="fx" x="${X}" y="${H + 20}">людей в день, наибольшее ${p.R}</text>`;
      return `<svg class="fig" viewBox="0 0 340 ${B + 18}" role="img" aria-label="График: участков ${m}, срок ${p.T} дн., людей не больше ${p.R}">${o}</svg>`;
    },
    /* условие и обозначения цветов: кто и сколько работает на одном участке; стоит перед графиком в каждом тренажёре */
    site: (d, w, one) => `<b>На ${one || 'одном участке'} по очереди:</b><ul>${w.map((x, j) => `<li><i style="background:${COL[j]}"></i><span class="g">${x[0]}</span><span class="num">${d[j]} дн.</span><span class="num">${x[1]} чел.</span></li>`).join('')}</ul><p>Сразу занято не больше ${Math.max(...w.map(x => x[1]))} человек.</p>`,
    /* решение задачи тренажёра: пустая строка, если принято, иначе что именно не так */
    judge(q, p, mode, m) {
      if (p.clash.length) return `На участке ${p.clash[0][0] + 1} бригады мешают друг другу: предыдущая работа ещё не закончена.`;
      if (q.mode && q.mode !== mode) return q.no;
      if (q.T && p.T > q.T) return `Срок ${p.T} дн., а нужно не больше ${q.T}.`;
      if (q.R && p.R > q.R) return `Нужно ${p.R} чел. одновременно, а можно не больше ${q.R}.`;
      return q.m && q.m !== m ? q.no : '';
    }
  };
})(window);
