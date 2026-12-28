/* Главная страница вопроса: слова глоссария, которых нет на схемах, и номера у края рисунка.
   node exam/tools/author/page.js evv 1.10=v10,v10b,v10c [ещё вопросы]
   Курс должен иметь content/lesson-<курс>.json. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..', '..'), [course, ...qs] = process.argv.slice(2);
const file = path.join(root, 'exam/content', `lesson-${course}.json`);
if (!qs.length || !fs.existsSync(file)) { console.error(fs.readFileSync(__filename, 'utf8').split('*/')[0].slice(3)); process.exit(1); }
const list = JSON.parse(fs.readFileSync(path.join(root, 'tests/exam.test.js'), 'utf8').match(/for \(const f of (\[[^\]]+\])/)[1].replaceAll("'", '"'));
globalThis.window = globalThis; for (const f of list) (0, eval)(fs.readFileSync(path.join(root, 'exam/js', f + '.js'), 'utf8'));
const F = window.Figures.F, D = JSON.parse(fs.readFileSync(file, 'utf8'));
const has = (l, [name, , re]) => (re && new RegExp(re.replaceAll('\\w', '[а-яё]'), 'i').test(l)) || name.replace(/[,(].*/, '').toLowerCase().split(/\s+/).filter(w => w.length > 2).every(w => l.toLowerCase().includes(w.slice(0, Math.max(3, w.length - 2))));
let bad = 0;
for (const q of qs) {
  const [n, i] = q.split('='), ids = (i || '').split(','), no = ids.filter(k => !F[k]);
  if (!D[n] || no.length) { console.log(`${n}: нет вопроса или схемы ${no.join()}`); bad++; continue; }
  const l = ids.flatMap(k => [...F[k].l.map(x => x[0]), ...[...F[k].s.matchAll(/<text[^>]*>([^<]*)/g)].map(x => x[1])]);
  const miss = D[n].s.flatMap(s => s.t || []).filter(t => !l.some(x => has(x, t))).map(t => t[0]);
  const edge = ids.filter(k => F[k].l.some(([, x, y]) => x < 10 || x > 330 || y < 10 || y > F[k].h - 10));
  console.log(`${n}: ${miss.length ? 'нет на схемах: ' + miss.join('; ') : 'глоссарий показан'}${edge.length ? ' | номер у края: ' + edge.join() : ''}`); bad += miss.length + edge.length;
}
process.exit(bad ? 1 : 0);
