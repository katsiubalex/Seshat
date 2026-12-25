/* Проверка заданий курса до npm test. Запуск: node exam/tools/author/check.js <курс>
   Печатает: ошибки в разборах задач N, вопросы, где верный вариант самый длинный больше чем в половине Q, и число задач N для tests/exam.test.js. */
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', '..');
const w = {}; new Function('window', fs.readFileSync(path.join(dir, 'js', 'data.js'), 'utf8'))(w);
const D = w.SESHAT_EXAM, cid = process.argv[2], c = D.courses.find(c => c.id === cid), f = path.join(dir, 'content', `lesson-${cid}.json`);
if (!c || !fs.existsSync(f)) { console.error('Нет курса или уроков: ' + cid); process.exit(1); }
const L = JSON.parse(fs.readFileSync(f, 'utf8'));
const val = s => { try { return Function('return ' + s.replace(/\s/g, '').replace(/·/g, '*').replace(/−/g, '-').replace(/,/g, '.'))(); } catch { return NaN; } };
let n = 0, bad = 0, all = 0, long = 0;
const say = (...a) => { bad++; console.log(...a); };
for (const c of D.courses) for (const q of c.q) for (const x of q.x) if (x.k === 'N') {
  n++; const r = x.r; let last;
  if (!r || !r[1].length || !r[2]) { say('нет разбора', c.id, q.n); continue; }
  for (const s of r[3]) { const [l, R] = s.split(' = '), m = (R || '').match(/^[\d ]+(,\d+)?/); last = m ? val(m[0]) : NaN; if (!(Math.abs(val(l) - last) < 1e-9)) say('неверное действие', c.id, q.n, s); }
  if (Math.abs(last - x.a) < 1e-9) say('ответ примера совпал с ответом задачи', c.id, q.n);
}
for (const q of c.q) {
  if (!L[q.n]) continue;
  const y = q.x.filter(x => x.k === 'Q'), z = y.filter(x => x.o.slice(1).every(o => o.length < x.o[0].length)); all += y.length; long += z.length;
  if (z.length > y.length / 2) say('верный длиннее всех', q.n + '\n   ' + z.map(x => x.o.join(' | ')).join('\n   '));
}
console.log(`Уроков ${Object.keys(L).length} из ${c.q.length}. Задач N во всех курсах: ${n}. Верный самый длинный: ${long} из ${all} Q.`);
process.exitCode = bad ? 1 : 0;
