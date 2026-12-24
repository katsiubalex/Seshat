/* Начатые уроки: чистые функции без экрана. Запись: { c: курс, n: вопрос, i: шаг, k: шагов в уроке без возвратов, a: шаги с ошибкой, b: маска ошибок }. */
(function (root) {
  const MAX = 8, same = (e, c, n) => e.c === c && e.n === n; /* восемь записей помещаются в одно значение облака Telegram, предел 4096 знаков */
  root.Lesson = {
    find: (l, c, n) => l.find(e => same(e, c, n)) || null,
    last: (l, c) => l.find(e => e.c === c) || null,
    drop: (l, c, n) => l.filter(e => !same(e, c, n)),
    put(l, e) { return [e, ...this.drop(l, e.c, e.n)].slice(0, MAX); },
    /* задания с ошибкой возвращаются в конец урока; если состав урока изменился, место не восстанавливается */
    restore: (steps, e) => e && e.k === steps.length && e.a.every(j => steps[j]) ? { steps: [...steps, ...e.a.map(j => ({ ...steps[j], again: 1 }))], i: Math.min(e.i, e.k + e.a.length), a: e.a.slice(), b: e.b } : null,
    step: e => `шаг ${Math.min(e.i + 1, e.k + e.a.length)} из ${e.k + e.a.length}`
  };
})(window);
