// Приложение для экзаменов (exam/): полнота курсов, источники, версия файлов, контрольные расчёты моделей.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.join(__dirname, '..', 'exam');
const box = { window: {} };
for (const f of ['data', 'sims']) vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), box);
const { SESHAT_EXAM: D, Sims } = box.window;

test('в курсах 180 вопросов, у каждого есть план ответа, задания и известный источник', () => {
  assert.equal(D.courses.map(c => c.q.length).join(), '46,50,31,17,36');
  for (const c of D.courses) for (const q of c.q) {
    assert.ok(q.th.length && q.x.length && q.s.length, c.id + ' ' + q.n);
    for (const [k] of q.s) assert.ok(D.src[k], k);
    for (const z of q.z) assert.ok(Sims[z], z);
  }
});

test('файлы приложения подключены с текущей версией и существуют', () => {
  const { version } = require('../package.json');
  const refs = [...fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/(?:href|src)="\.\/([^"]+)"/g)].map(m => m[1]);
  assert.ok(refs.length >= 9);
  for (const r of refs) { assert.ok(r.endsWith('?v=' + version), r); assert.ok(fs.existsSync(path.join(dir, r.split('?')[0])), r); }
});

test('контрольные расчёты моделей (вручную)', () => {
  const near = (id, v, r) => assert.ok(Math.abs(Sims[id].f(v) - r) < 1e-6, id + ': ' + Sims[id].f(v));
  near('dcolor', [100], 40);          // 4·√100
  near('dsh', [57, 0.5], 15);         // 28·(1 − 0,5) + 1
  near('hazen', [6, 0.4], 45);        // 3·6/0,4
  near('vf', [6, 4], 8);              // 6·4/3
  near('cl', [40000, 5], 200);        // 40 000·5/1000
  near('moist', [99, 95], 20);        // 100·1/5
  near('svi', [300, 3], 100);         // 300/3
  near('ham', [1000, 1.5], 1.5);      // 1000·1000·1,5 Па
  near('rain', [20, 0.5, 2], 200);    // 10·20·0,5·2
});

test('у каждой фотографии есть файл, подпись, автор, лицензия и страница на Викискладе', () => {
  const used = D.courses.flatMap(c => c.q.flatMap(q => q.p || []));
  assert.deepEqual([...new Set(used)].sort().join(), Object.keys(D.ph).sort().join());
  for (const [id, p] of Object.entries(D.ph)) {
    assert.ok(p.t && p.a && p.l && p.w && p.h, id);
    assert.match(p.p, /^https:\/\/commons\.wikimedia\.org\//, id);
    assert.ok(!/NC|ND/.test(p.l), id);
    assert.ok(fs.existsSync(path.join(dir, 'img', id + '.webp')), id);
  }
});
