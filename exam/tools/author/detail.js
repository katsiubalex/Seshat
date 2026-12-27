/* Подробность сцен: ищет рисунки, которые беднее образцов. Запуск: node exam/tools/author/detail.js [курс [вопрос]]
   Считает отрезки, кривые и фигуры сцены. Образцы: zv1c станция обезжелезивания, zv1e воздуходувки, zv1t3 передвижной компрессор.
   Число находит кандидатов, а не судит качество: график и диаграмма просты по праву, предметная сцена ниже порога почти всегда эскиз. */
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..', '..');
const MIN = 120;
const count = s => (s.match(/<(circle|rect|ellipse|text)\b/g) || []).length + [...s.matchAll(/ d="([^"]*)"/g)].reduce((n, m) => n + (m[1].match(/[LHVQCATZ]/gi) || []).length, 0);
/* график или диаграмма: столбцы долей, оси */
const graph = (id, s) => /fbar/.test(s) || id === 'zv1d';
/* принципиальная схема проще чертежа по праву: у неё свой порог */
const min = s => /class="sch"/.test(s) ? 70 : MIN;
const scenes = l => [...new Set([...l.s.map(s => s.v), ...(l.x || [])].filter(Boolean))];
module.exports = { min, count, graph, scenes };
if (require.main === module) {
  const box = { window: {} };
  for (const m of fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/js\/(pictos|figures\d*|parts|numbers)\.js/g)) vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', m[1] + '.js'), 'utf8'), box);
  const V = box.window.Figures.V, [, , cid, qn] = process.argv; let all = 0, low = 0;
  for (const c of ['osp', 'eco', 'evv']) {
    const L = JSON.parse(fs.readFileSync(path.join(dir, 'content', `lesson-${c}.json`), 'utf8')); let a = 0, w = 0;
    for (const n in L) {
      const r = scenes(L[n]).filter(v => V[v]).map(v => [v, count(V[v][1]), graph(v, V[v][1]), min(V[v][1])]), b = r.filter(x => !x[2] && x[1] < x[3]).sort((x, y) => x[1] - y[1]);
      a += r.length; w += b.length;
      if (cid === c && (!qn || qn === n)) console.log(`${n}: ниже порога ${b.length} из ${r.length}`, b.map(x => x[0] + ' ' + x[1]).join(', '));
    }
    all += a; low += w; console.log(`${c}: сцен ${a}, предметных ниже порога ${w}`);
  }
  console.log(`Всего сцен ${all}, предметных ниже порога ${low}`);
}
