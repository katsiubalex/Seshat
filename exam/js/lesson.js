/* Начатые уроки и подсказки: чистые функции без экрана. Запись урока: { c: курс, n: вопрос, i: шаг, k: шагов в уроке без возвратов, a: шаги с ошибкой, b: маска ошибок }. */
(function (root) {
  const MAX = 8, same = (e, c, n) => e.c === c && e.n === n; /* восемь записей помещаются в одно значение облака Telegram, предел 4096 знаков */
  root.Lesson = {
    has: (c, q) => !!(q && q.l),
    /* beta-урок с пометкой hid ученику не показывается; его слова остаются глоссарием на странице вопроса (gl).
       all: обзор all.html открывает шаги и скрытых уроков */
    hide(courses, all) { if (!all) for (const c of courses) for (const q of c.q) if (q.l && q.l.hid) { q.gl = q.l.s.flatMap(s => s.t || []); delete q.l; } },
    find: (l, c, n) => l.find(e => same(e, c, n)) || null,
    last: (l, c) => l.find(e => e.c === c) || null,
    drop: (l, c, n) => l.filter(e => !same(e, c, n)),
    put(l, e) { return [e, ...this.drop(l, e.c, e.n)].slice(0, MAX); },
    /* задания с ошибкой возвращаются в конец урока; если состав урока изменился, остаётся номер шага и отметки ошибок */
    restore(steps, e) {
      if (!e) return null;
      if (e.k !== steps.length || !e.a.every(j => steps[j])) return { steps, i: Math.min(e.i, steps.length - 1), a: [], b: e.b };
      return { steps: [...steps, ...e.a.map(j => ({ ...steps[j], again: 1 }))], i: Math.min(e.i, e.k + e.a.length), a: e.a.slice(), b: e.b };
    },
    /* маска ошибок после ответа: ошибка ставит отметку, верный ответ на повторе того же задания снимает */
    mark: (m, bit, miss, again) => miss ? m | bit : again ? m & ~bit : m,
    /* проверка и подсказка ко второй попытке */
    near: (x, v) => Math.abs(v - x.a) <= Math.abs(x.a) * x.d / 100 + 1e-9,
    prefix: (x, seq) => { let k = 0; while (k < seq.length && seq[k] === x.o[k]) k++; return k; },
    wrong(x, v) { return x.k === 'Q' ? v !== x.o[0] : x.k === 'O' ? this.prefix(x, v) < x.o.length : x.k === 'N' && !this.near(x, v); },
    hint(x, q, v) {
      if (x.k === 'N') {
        const p = Math.round(Math.log10(v / x.a)), f = x.r ? x.r[0] : x.fm;
        return p && this.near(x, v / 10 ** p) ? `Проверьте единицы: ответ отличается в ${(10 ** Math.abs(p)).toLocaleString('ru-RU')} раз.` : `Формула: ${f}.`;
      }
      if (x.k === 'O') { const k = this.prefix(x, v); return k ? `Начало верное, шагов на своём месте: ${k}. Продолжите с этого места.` : 'Первый шаг другой.'; }
      if (x.g) return 'Этот вариант не подходит. Сравните отмеченное место с соседними.';
      if (!(x.h || []).length) return 'Этот вариант не подходит.';
      /* пункт плана показывается, только если в нём нет готового ответа */
      const w = s => s.toLowerCase().replace(/[^a-zа-яё0-9]+/g, ' ').trim(), i = x.h[0], t = q.th[i];
      return x.c || w(t).includes(w(x.o[0])) ? `Вспомните пункт ${i + 1} плана ответа.` : `Пункт ${i + 1} плана: ${t}`;
    },
    /* схема к заданию: первая, в надписях которой нет ответа; для заданий на порядок схема сама была бы ответом */
    pic(q, x, F) {
      if (x.k === 'O') return null;
      const w = s => ` ${String(s).toLowerCase().replace(/[^a-zа-яё0-9,]+/g, ' ').trim()} `, a = x.k === 'P' ? x.o.map(p => p[1]) : x.k === 'N' ? [String(x.a).replace('.', ',')] : x.k === 'Q' ? [x.o[0]] : [];
      const leak = g => [...F.F[g].s.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => w(m[1])).some(t => t.trim() && a.some(y => w(y).includes(t) || t.includes(w(y))));
      return q.g.find(g => !leak(g)) || null;
    },
    step: e => `шаг ${Math.min(e.i + 1, e.k + e.a.length)} из ${e.k + e.a.length}`
  };
})(window);
