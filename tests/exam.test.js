// Приложение для экзаменов (exam/): полнота курсов, источники, версия файлов, контрольные расчёты моделей.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.join(__dirname, '..', 'exam');
const box = { window: {} };
for (const f of ['data', 'sims', 'pictos', 'figures', 'figures2', 'figures3', 'figures4', 'figures5', 'figures6', 'figures7', 'figures8', 'figures9', 'parts', 'figures10', 'figures11', 'figures12', 'figures13', 'figures14', 'figures15', 'figures16', 'figures17', 'figures18', 'figures19', 'figures20', 'figures21', 'figures22', 'figures23', 'figures24', 'figures25', 'figures26', 'figures27', 'figures28', 'figures29', 'figures30', 'figures31', 'figures32', 'figures33', 'figures34', 'figures35', 'figures36', 'figures37', 'figures38', 'figures40', 'figures41', 'figures42', 'figures43', 'figures44', 'figures45', 'figures46', 'figures47', 'figures48', 'figures49', 'figures50', 'figures51', 'figures52', 'figures53', 'figures54', 'figures55', 'figures56', 'figures57', 'figures58', 'figures59', 'figures60', 'figures61', 'figures62', 'figures63', 'figures64', 'figures65', 'figures66', 'ground', 'pipes', 'numbers', 'lesson']) vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), box);
const { SESHAT_EXAM: D, Sims, Pictos, Figures } = box.window;

test('в курсах 295 вопросов, у каждого есть план ответа, задания и известный источник', () => {
  assert.equal(D.courses.map(c => c.q.length).join(), '46,50,48,36,47,68');
  for (const c of D.courses) for (const q of c.q) {
    assert.ok(q.th.length && q.x.length && q.s.length, c.id + ' ' + q.n);
    for (const [k] of q.s) assert.ok(D.src[k], k);
    for (const z of q.z) assert.ok(Sims[z], z);
  }
});

test('разделы курсов на месте: правка вопроса не уносит заголовок раздела', () => {
  // название раздела и число вопросов в нём; список меняют только вместе с намеренной перестройкой курса
  const want = {
    opv: 'Вода и нормы качества 2; Методы и схемы 10; Реагентное хозяйство 9; Смешение и хлопья 3; Отстаивание 5; Фильтры и контактные осветлители 8; Обеззараживание и дезодорация 6; Железо и марганец 3',
    osv: 'Сточные воды и показатели 5; Приём, сброс и защита водоёмов 3; Механическая очистка 8; Активный ил и биология 5; Аэротенки и биофильтры 7; Доочистка и обеззараживание 4; Компоновка станции 2; Осадки: виды и уплотнение 8; Стабилизация и обезвоживание 8',
    evv: 'Основы эксплуатации 1; Скважины 9; Поверхностные водозаборы 6; Сети и утечки 7; Насосные станции 2; Резервуары 6; Пуск и контроль 2; Хлор и реагенты 4; Смесители и отстойники 5; Фильтры 6',
    rvv: 'История до наших дней 6; Сети и тоннели 7; Дождевой сток 4; Нормы и контроль 4; Крупные станции 6; Пригородные станции 8; Стройка и экология 1',
    eco: 'Отрасль и ВКХ 5; Предприятие 3; Инвестиции и проект 5; Договоры и закупки 4; Сметная стоимость 4; Эффективность 5; Основные средства 5; Оборотные средства и кредит 3; Персонал и оплата труда 4; Себестоимость и прибыль 4; Тариф и экология 5',
    osp: 'Законы и безопасность 8; Контроль и качество 10; Проект и участники 4; Документация 7; Способы, методы, модели 7; Стройгенплан 3; Ремонт и реконструкция 11; Управление 9; Практические вопросы 9',
  };
  for (const c of D.courses) assert.equal(c.u.map(u => u.t + ' ' + u.q.length).join('; '), want[c.id], c.id);
});

test('арматура скважины нарисована в павильоне, а не на улице', () => {
  const src = fs.readFileSync(path.join(dir, 'js', 'figures31.js'), 'utf8');
  const found = src.split(/\n(?= {4}\w+: \[)/).slice(1).filter(s => s.includes('det('));
  assert.ok(found.length >= 10);
  for (const s of found) assert.ok(s.includes('pvl('), s.trim().split(':')[0]);
});

test('скважина с уровнями показана с водоносным пластом, уровни подписаны терминами', () => {
  let n = 0;
  for (const [id, v] of Object.entries(Figures.V)) {
    if (!/class="fbet"|class="sch"/.test(v[1]) || !/class="lvm"/.test(v[1])) continue;
    n++;
    assert.match(v[1], /class="fcem" d="M0 /, `${id}: нет водоносного песка`);
    assert.doesNotMatch(v[1], /насос стоит|насос работает/i, id);
  }
  assert.ok(n > 15, String(n));
});

test('отметка уровня стоит отдельно от цемента и от соседней отметки', () => {
  let n = 0;
  for (const [id, v] of Object.entries(Figures.V)) {
    if (!/class="lvm"/.test(v[1])) continue;
    const m = [...v[1].matchAll(/class="lvm" data-b="([^"]+)"/g)].map(x => x[1].split(' ').map(Number));
    const cem = [...v[1].matchAll(/class="fbet" d="M([\d.]+) ([\d.]+)H[\d.]+V([\d.]+)H[\d.]+ZM[\d.]+ [\d.]+H([\d.]+)V/g)].map(x => [+x[1], +x[2], +x[4], +x[3]]);
    m.forEach((a, i) => {
      n++;
      assert.ok(a[2] <= 338, `${id}: отметка выходит за край`);
      for (const c of cem) assert.ok(a[0] >= c[2] + 3 || a[2] <= c[0] - 3 || a[1] >= c[3] + 3 || a[3] <= c[1], `${id}: отметка у цемента ${a} ${c}`);
      for (const b of m.slice(i + 1)) assert.ok(a[0] >= b[2] || a[2] <= b[0] || a[1] >= b[3] || a[3] <= b[1], `${id}: отметки пересекаются ${a} ${b}`);
    });
  }
  assert.ok(n > 40, String(n));
});

test('на групповой схеме у каждой скважины свой счётчик', () => {
  let n = 0;
  for (const [id, v] of [...Object.entries(Figures.V).map(([k, v]) => [k, v[1]]), ['golvod', Figures.F.golvod.s]]) {
    const wells = (v.match(/class="knr"/g) || []).length;
    if (wells < 3) continue;
    n++;
    assert.ok((v.match(/M-9 -5\.500H9V5\.500H-9Z/g) || []).length >= wells, `${id}: скважин ${wells}, счётчиков меньше`);
  }
  assert.ok(n >= 4, String(n));
});
test('заливка воды в пласте и линия уровня идут по одному контуру', () => {
  const all = [...Object.entries(Figures.V).map(([k, v]) => [k, v[1]]), ...Object.entries(Figures.F).map(([k, v]) => [k, v.s])];
  let n = 0;
  const seg = d => [...d.matchAll(/([\d.]+)(?: ([\d.]+))?Q([\d.]+ [\d.]+ [\d.]+ [\d.]+)/g)].map(m => m[3]);
  for (const [id, s] of all) {
    const fills = [...String(s).matchAll(/<path fill="var\(--sup\)" fill-opacity="\.16" d="([^"]+)"/g)].flatMap(m => seg(m[1]));
    if (!fills.length) continue;
    const rest = String(s).replace(/<path fill="var\(--sup\)" fill-opacity="\.16" d="[^"]+"\/>/g, '');
    for (const q of fills) { n++; assert.ok(rest.includes('Q' + q), `${id}: ${q}`); }
  }
  assert.ok(n > 80, String(n));
});

test('рисунки урока, доведённого до единого стандарта, не беднее порога', () => {
  // все принятые уроки и урок на приёмке
  const { min, count, graph, scenes } = require('../exam/tools/author/detail.js');
  for (const [c, n] of [...Object.entries(JSON.parse(fs.readFileSync(path.join(dir, 'content', 'approved.json'), 'utf8'))).flatMap(([c, l]) => l.map(n => [c, n])), ...Object.entries(JSON.parse(fs.readFileSync(path.join(dir, 'content', 'review.json'), 'utf8'))).flatMap(([c, l]) => l.map(n => [c, n]))]) for (const v of scenes(JSON.parse(fs.readFileSync(path.join(dir, 'content', `lesson-${c}.json`), 'utf8'))[n])) {
    const s = Figures.V[v][1]; assert.ok(graph(v, s) || count(s) >= min(s), `${v}: ${count(s)}`);
  }
});

test('труба не идёт через ферму и насос, оборудование помещается в здание, углы труб сомкнуты', () => assert.deepEqual(require('../exam/tools/author/cross.js')(), []));

test('проверка рисунков находит предмет без опоры, трубу через человека и тесноту', () => {
  const { stand } = require('../exam/tools/author/cross.js'), g = (n, ...a) => `<!--${n}|${JSON.stringify(a)}-->`, floor = '<path d="M0 100H340"/>';
  assert.deepEqual(stand('x', floor + g('guy', 50, 100, 1) + g('pmp', 100, 100, 1)), []);
  assert.deepEqual(stand('x', '<path d="M0 100H40"/>' + g('guy', 50, 100, 1)), ['x: guy без опоры']);
  assert.deepEqual(stand('x', floor + g('guy', 50, 100, 1) + g('tube', 'M0 80H90', 6)), ['x: труба идёт через человека']);
  assert.deepEqual(stand('x', floor + g('guy', 92, 100, 1) + g('pmp', 100, 100, 1)), ['x: человек вплотную к насосу']);
  assert.equal(stand('x', g('mtr', 50, 50, .4)).length, 1);
});

test('служебные экраны показывают знак Сешат', () => {
  const app = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8');
  assert.ok(!/k: '(test|tell)', v:/.test(app)); assert.ok(!/hero\(cIcon/.test(app)); assert.match(app, /const sgn = \(\) => .*Sign\.svg/);
  assert.match(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), /id="app"[^>]*data-load[\s\S]*js\/sign\.js/);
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
  near('eco_pp', [1800, 60, 10], 3);  // 1800/600
  near('eco_disc', [25, 2], 64);      // 100/1,5625
  near('eco_am', [110, 10, 20], 5);   // 100/20
  near('eco_be', [240, 40, 10], 8);   // 240/30
  near('osp_met', [5, 5, 2], 25 / 9);  // 50 и 18 дней
  near('osp_rit', [3, 6, 4], 27);     // 3·9
  near('osp_mkr', [5, 7, 3], 10);     // 7 + 3
  near('osp_kran', [20, 2, 6, 10], 31);  // 20 + 1 + 6 + 4, ФНП № 461, прил. 2
  near('osp_skl', [600, 30, 5], 66);  // 132/2
  near('osp_brig', [120, 6, 2], 10);  // 120/12
  near('eco_pump', [400, 40, 0.8], 436); // 54,5 кВт·8000 ч
});

test('у каждого вопроса есть схема, у схемы не меньше четырёх разных подписей', () => {
  for (const c of D.courses) for (const q of c.q) {
    assert.ok(q.g.length, c.id + ' ' + q.n);
    for (const g of q.g) assert.ok(Figures.F[g], g);
  }
  for (const [id, f] of Object.entries(Figures.F)) {
    assert.ok(f.t && f.l.length >= 4 && new Set(f.l.map(x => x[0])).size === f.l.length, id);
    for (const [n, x, y] of f.l) assert.ok(n && x >= 10 && x <= 330 && y >= 10 && y <= (f.h || 212) - 10, `${id}: номер «${n}» за краем`);
    assert.ok(!/NaN|undefined/.test(Figures.svg(id)), id);
  }
});

test('схема вопроса подписывает все слова глоссария: принятые уроки и урок на приёмке', () => {
  const ok = JSON.parse(fs.readFileSync(path.join(dir, 'content', 'approved.json'), 'utf8')), list = Object.entries(ok).flatMap(([c, l]) => l.map(n => [c, n])), key = ([c, n]) => c + n;
  for (const [c, l] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, 'content', 'review.json'), 'utf8')))) for (const n of l) if (!list.some(x => key(x) === c + n)) list.push([c, n]);
  const has = (l, [name, , re]) => (re && new RegExp(re.replaceAll('\\w', '[а-яё]'), 'i').test(l)) || name.replace(/[,(].*/, '').toLowerCase().split(/\s+/).filter(w => w.length > 2).every(w => l.toLowerCase().includes(w.slice(0, Math.max(3, w.length - 2))));
  for (const [c, n] of list) {
    const q = D.courses.find(x => x.id === c).q.find(x => x.n === n), l = q.g.flatMap(g => [...Figures.F[g].l.map(x => x[0]), ...[...Figures.F[g].s.matchAll(/<text[^>]*>([^<]*)/g)].map(x => x[1])]), g = q.l.s.flatMap(s => s.t || []);
    assert.ok(g.length >= 5, `${c} ${n}: слова глоссария не найдены`);
    assert.equal(g.filter(t => !l.some(x => has(x, t))).map(t => t[0]).join(), '', `${c} ${n}: нет на схеме`);
  }
});

test('у каждой фотографии есть файл, подпись, автор, лицензия и страница источника', () => {
  const used = D.courses.flatMap(c => c.q.flatMap(q => q.p || []));
  assert.deepEqual([...new Set(used)].sort().join(), Object.keys(D.ph).sort().join());
  for (const [id, p] of Object.entries(D.ph)) {
    assert.ok(p.t && p.a && p.l && p.w && p.h, id);
    // снимки Sentinel-2 берут из открытого каталога сцен, остальные фотографии только с Викисклада
    if (id.startsWith('sat')) { assert.match(p.p, /^https:\/\/earth-search\.aws\.element84\.com\/.*sentinel-2-l2a\/items\/S2/, id); assert.match(p.a, /Copernicus Sentinel, \d{4}/, id); assert.match(p.t, /снимок со спутника, \d\d\.\d\d\.\d{4}/, id); assert.match(p.m, /^https:\/\/yandex\.ru\/maps\//, id); }
    else assert.match(p.p, /^https:\/\/commons\.wikimedia\.org\//, id);
    assert.ok(!/NC|ND/.test(p.l), id);
    assert.ok(fs.existsSync(path.join(dir, 'img', id + '.webp')), id);
  }
});

test('у каждого вопроса курса rvv на главной странице есть фотография', () => {
  for (const q of D.courses.find(c => c.id === 'rvv').q) assert.ok((q.p || []).length, q.n);
});

test('задания соответствуют плану ответа: проверяется каждый пункт, повторов нет', () => {
  for (const c of D.courses) for (const q of c.q) {
    const id = c.id + ' ' + q.n, seen = new Set();
    for (const x of q.x) {
      // порядок этапов опирается на технологическую схему того же вопроса
      assert.ok(x.h.length || (x.f && q.f.length), id + ': задание без пункта плана');
      for (const i of x.h) { assert.ok(i >= 0 && i < q.th.length, id); seen.add(i); }
    }
    assert.equal(seen.size, q.th.length, id + ': есть непроверяемый пункт');
    const all = q.x.map(x => JSON.stringify([x.k, x.q, x.c || x.o || x.a]));
    assert.equal(new Set(all).size, all.length, id + ': повтор задания');
  }
});

test('у каждого курса и раздела есть свой значок', () => {
  for (const c of D.courses) {
    assert.ok(c.g || Pictos.G[c.id], c.id);
    for (const u of c.u) assert.ok(Pictos.svg(u.i), u.i);
  }
});

test('пиктограммы и цвета курсов совпадают с модулями платформы', () => {
  const { MODULES, KIND, KIND_VAR, glyph } = require('../js/modules.js');
  assert.equal(D.courses.filter(c => c.m).map(c => c.id + ':' + c.m).join(), 'opv:anahita,osv:tlazolteotl,eco:economics,osp:construction');
  for (const c of D.courses) {
    assert.ok(KIND[c.k], c.id);
    if (!c.m) continue;
    assert.equal(c.k, MODULES.find(m => m.id === c.m).kind, c.id);
    assert.ok(c.g && c.g.every(x => x && glyph(c.m, 48).includes(x)), c.id + ': запустите exam/tools/build.py');
  }
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), site = read('css/style.css'), app = read('exam/css/app.css');
  const val = (s, sel, v) => { const i = s.indexOf(sel); return s.slice(i, s.indexOf('}', i)).match(new RegExp('--' + v + ':(#\\w+)'))[1].toUpperCase(); };
  for (const k of Object.keys(KIND)) {
    const v = app.match(new RegExp('\\.kind-' + k + '\\{--k:var\\(--(\\w+)\\)'))[1];
    assert.equal(val(app, ':root{', v), val(site, ':root{', KIND_VAR[k]), k);
    assert.equal(val(app, '[data-theme=dark]{', v), val(site, ':root[data-theme="dark"]{', KIND_VAR[k]), k + ' тёмная');
  }
});

test('пиктограмма платформы есть у каждого модуля и совпадает с меню его страницы', () => {
  const { MODULES, glyph } = require('../js/modules.js');
  for (const m of MODULES) {
    assert.match(glyph(m.id, 48), /<path.*<g stroke-width="1\.3">.*<(path|circle)/, m.id);
    assert.ok(fs.readFileSync(path.join(__dirname, '..', m.path, 'index.html'), 'utf8').includes(glyph(m.id, 20)), m.id + ': меню');
  }
});

test('прогресс двух коллоквиумов переходит в общий курс', async () => {
  const mem = {
    sx_meta: JSON.stringify({ ts: 1, c: 'k2', last: 0, streak: 0, ex: { k2: '2027-01-10', opv: '0202-01-10', osv: '0002-12-01' } }),
    sx_p_k1: JSON.stringify({ ts: 1, q: { 14: [1, 2, 9, 3] } }), sx_p_k2: JSON.stringify({ ts: 2, q: { 5: [1, 0, 9, 1] } })
  };
  const w = { localStorage: { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } } };
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'store.js'), 'utf8'), { window: w, setTimeout, clearTimeout });
  await w.Store.load(D.courses.map(c => c.id));
  const s = w.Store.s;
  assert.equal(JSON.stringify(s.p.evv.q), JSON.stringify({ '1.14': [1, 2, 9, 0], '2.5': [1, 0, 9, 0] }));
  assert.equal(s.meta.c, 'evv');
  assert.equal(JSON.stringify(s.meta.ex), JSON.stringify({ evv: '2027-01-10' }));
  assert.ok(mem.sx_p_k1 && mem.sx_p_k2);
});

test('у каждой расчётной задачи есть разбор, вычисления в примере верны, ответ задачи не подсказан', () => {
  const val = s => {
    for (let p; p !== s;) { p = s; s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'Math.sqrt($1)').replace(/\{([,}]*)\}/g, '$1').replace(/\^\{?(\d+)\}?/g, '**$1'); }
    return Function('return ' + s.replace(/\\left|\\right|\\,|\s/g, '').replace(/\\cdot/g, '*').replace(/·/g, '*').replace(/−/g, '-').replace(/,/g, '.'))();
  };
  let n = 0;
  for (const c of D.courses) for (const q of c.q) for (const x of q.x) if (x.k === 'N') {
    const id = c.id + ' ' + q.n; n++;
    assert.ok(x.r && x.r[1].length && x.r[2], id);
    let last;
    for (const step of x.r[3]) {
      const [left, right] = step.replaceAll('{,}', ',').replaceAll('\\,', '').replaceAll('$', '').split(' = ');
      last = val(right.match(/^[\d ]+(,\d+)?/)[0]);
      assert.ok(Math.abs(val(left) - last) < 1e-9, id + ': ' + step);
    }
    assert.ok(Math.abs(last - x.a) > 1e-9, id + ': ответ примера совпал с ответом задачи');
  }
  assert.equal(n, 190);
});

test('место в уроке: восстановление, возврат ошибок, смена состава, не больше восьми записей', async () => {
  const mem = {}, w = { localStorage: { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } } }, b = { window: w, setTimeout, clearTimeout };
  for (const f of ['store', 'lesson']) vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), b);
  const X = w.Lesson, S = w.Store, ids = D.courses.map(c => c.id), base = [{ th: 1 }, { x: 'a' }, { x: 'b' }], e = { c: 'osv', n: '3', i: 2, k: 3, a: [1], b: 1 };
  const r = X.restore(base, e);
  assert.equal(JSON.stringify(r), JSON.stringify({ steps: [...base, { x: 'a', again: 1 }], i: 2, a: [1], b: 1 }));
  assert.equal(X.step(e), 'шаг 3 из 4');
  assert.equal(JSON.stringify(X.restore([...base, { x: 'c' }], e)), JSON.stringify({ steps: [...base, { x: 'c' }], i: 2, a: [], b: 1 }));   // состав урока изменился, место осталось
  assert.equal(X.restore(base.slice(1), e).i, 1);
  assert.equal(X.restore(base, null), null);
  await S.load(ids);
  let l = []; for (let i = 0; i < 12; i++) l = X.put(l, { ...e, n: String(i) });
  l = X.put(l, { ...e, n: '7', i: 1 });
  assert.equal(l.length, 8); assert.equal(X.last(l, 'osv').n, '7'); assert.equal(l.filter(x => x.n === '7').length, 1);
  S.saveGo(l); assert.ok(mem.sx_go.length < 4096);
  await S.load(ids); assert.equal(X.find(S.s.go.l, 'osv', '7').i, 1);
  assert.equal(X.drop(S.s.go.l, 'osv', '7').length, 7);
  S.reset('osv'); assert.equal(X.last(S.s.go.l, 'osv'), null);
});

test('вторая попытка: подсказка есть у каждого задания и не содержит ответа', () => {
  const b = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'lesson.js'), 'utf8'), b);
  const X = b.window.Lesson, w = s => s.toLowerCase().replace(/[^a-zа-яё0-9]+/g, ' ').trim();
  for (const c of D.courses) for (const q of c.q) for (const x of q.x) {
    const id = c.id + ' ' + q.n + ' ' + x.q;
    if (x.k === 'Q') {
      const h = X.hint(x, q); assert.ok(h && X.wrong(x, x.o[1]) && !X.wrong(x, x.o[0]), id);
      if (h.startsWith('Пункт')) assert.ok(!w(h.slice(h.indexOf(':'))).includes(w(x.o[0])), id);
    }
    if (x.k === 'O') { assert.ok(!X.wrong(x, x.o) && X.wrong(x, x.o.slice().reverse()), id); assert.equal(X.hint(x, q, x.o.slice().reverse()), 'Первый шаг другой.'); }
    if (x.k === 'N') { assert.ok(!X.wrong(x, x.a) && X.wrong(x, NaN), id); assert.match(X.hint(x, q, x.a * 1.5), /^Формула: ./, id); assert.match(X.hint(x, q, NaN), /^Формула/, id); }
  }
  const n = { k: 'N', a: 24, d: 2, fm: 'V = Q·t' };
  assert.equal(X.hint(n, {}, 0.024), 'Проверьте единицы: ответ отличается в ' + (1000).toLocaleString('ru-RU') + ' раз.');
  assert.equal(X.hint(n, {}, 30), 'Формула: V = Q·t.');
  assert.equal(X.hint({ k: 'O', o: ['а', 'б', 'в'] }, {}, ['а', 'в', 'б']), 'Начало верное, шагов на своём месте: 1. Продолжите с этого места.');
});

test('тренажёр «найдите ошибки»: вопрос стоит последней фразой условия, поле q экран не показывает', () => {
  for (const c of D.courses) for (const q of c.q) for (const s of q.l ? q.l.s : []) if (s.k === 'find') assert.ok(!s.q, `${c.id} ${q.n}: ${s.q}`);
});

test('условие задания понятно без урока: назван предмет, у числа есть существительное', () => {
  const NUM = 'два|две|три|четыре|пять|шесть|семь|восемь|девять|десять|двадцать|тридцать|сорок|пятьдесят|сто', E = '(?=[.,?]|$)';
  const bad = [new RegExp(`(^|\\s)(все|всех|из|действуют)\\s(${NUM})${E}`, 'i'), /^(Те|Тот|Та|То) же\s/, /^(Чем|Кому|Зачем|Почему|Когда|Где|Как) (он|она|оно|они|здесь|тут)(\s|$)/, /^Расставьте (шаги|этапы|события|периоды|сооружения|части)$/, /на эт(ой|ом) (станции|объекте)/,
    /(^|\s)(быстрее|медленнее|дольше|короче|больше|меньше|выше|ниже|дороже|дешевле|лучше|хуже)[.?]?$/i];   // сравнение без второй стороны
  for (const c of D.courses) for (const q of c.q) for (const x of q.x) for (const r of bad) assert.ok(!r.test(x.q), `${c.id} ${q.n}: ${x.q}`);
  const L = JSON.parse(fs.readFileSync(path.join(dir, 'content', 'lesson-osp.json'), 'utf8'));
  for (const n in L) for (const t of L[n].s) for (const r of bad) assert.ok(!t.q || typeof t.q !== 'string' || !r.test(t.q), `урок ${n}: ${t.q}`);
  assert.ok(bad.at(-1).test('Во сколько раз быстрее?'));
  assert.ok(bad[0].test('как сварены все сорок. Чем это плохо'));
});

test('строительное производство: верный вариант не выдаёт себя длиной', () => {
  const x = D.courses.find(c => c.id === 'osp').q.flatMap(q => q.x).filter(x => x.k === 'Q');
  const len = o => o.replace(/\\[a-zA-Z]+|[$\\{}]/g, '').length;
  const long = x.filter(x => x.o.slice(1).every(o => len(o) < len(x.o[0]))).length;
  assert.ok(long / x.length < .4, `верный самый длинный в ${long} из ${x.length}`);   // при случайной длине было бы около четверти
  const L = JSON.parse(fs.readFileSync(path.join(dir, 'content', 'lesson-osp.json'), 'utf8'));
  for (const q of D.courses.find(c => c.id === 'osp').q.filter(q => L[q.n])) {
    const y = q.x.filter(x => x.k === 'Q'), k = y.filter(x => x.o.slice(1).every(o => len(o) < len(x.o[0]))).length;
    assert.ok(k <= y.length / 2, `вопрос ${q.n}: верный самый длинный в ${k} из ${y.length}`);
  }
});

test('календарь даты экзамена: сетка с понедельника, високосный год, переход через год', () => {
  const b = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'dates.js'), 'utf8'), b);
  const X = b.window.Dates, g = X.grid(2027, 0);
  assert.equal(g.indexOf('2027-01-01'), 4);           // 1 января 2027 — пятница
  assert.equal(g.filter(Boolean).length, 31);
  assert.equal(X.grid(2028, 1).filter(Boolean).length, 29);
  assert.equal(X.grid(2027, 1)[0], '2027-02-01');     // понедельник, пустых мест нет
  assert.equal(X.grid(2027, 7).indexOf('2027-08-01'), 6);
  assert.equal(X.shift('2026-12-28', 7), '2027-01-04');
  assert.equal(X.text('2027-01-15') + ', ' + X.wday('2027-01-15'), '15 января 2027, пятница');
  assert.equal(X.month(2027, 0), 'Январь 2027');
});

test('страница бота: темы совпадают с курсами, файлы на месте, ссылки ведут на бота', () => {
  const bot = path.join(__dirname, '..', 'bot'), html = fs.readFileSync(path.join(bot, 'index.html'), 'utf8'), { version } = require('../package.json');
  require('node:child_process').execFileSync(process.execPath, [path.join(dir, 'tools', 'landing.js'), '--check']);
  const refs = [...html.matchAll(/(?:href|src)="(\.\.?\/[^"]+)"/g)].map(m => m[1]);
  assert.ok(refs.length >= 7);
  for (const r of refs) { assert.ok(fs.existsSync(path.join(bot, r.split('?')[0])), r); if (!r.endsWith('.html')) assert.ok(r.endsWith('?v=' + version), r); }
  assert.ok(fs.existsSync(path.join(bot, 'og.png')));
  assert.ok(html.includes(`${D.courses.reduce((n, c) => n + c.q.length, 0)} вопросов`));
  const app = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8');
  for (const s of [html, app]) for (const u of ['https://t.me/seshat_exam_bot', 'https://t.me/katsiubalex_DM']) assert.ok(s.includes(u), u);
});

test('полный урок: тренажёр графика считает верно, каждая задача решается и не решена заранее', () => {
  const b = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'lab.js'), 'utf8'), b);
  const X = b.window.Lab, w = [['а', 4], ['б', 6], ['в', 2]], T = (m, d, mode) => { const p = X.plan(m, d, w, mode); return [p.T, p.R].join(); };
  assert.equal(T(3, [4, 4, 4], 'seq'), '36,6');
  assert.equal(T(3, [4, 4, 4], 'par'), '12,18');
  assert.equal(T(3, [4, 4, 4], 'flow'), '20,12');     // 4·(3 + 3 − 1)
  assert.equal(T(6, [4, 4, 4], 'two'), '20,24');
  assert.equal(X.plan(3, [4, 6, 2], w, 'flow').s[0].join(), '0,4,18');   // быструю засыпку держит последний участок
  assert.equal(X.plan(3, [4, 4, 4], w, 0, [0, 2, 8]).clash.length, 3);
  /* ползунок: края совпадают с методами, труд не меняется, лишний комплект срок не сокращает */
  assert.deepEqual([1, 2, 3].map(n => T(3, [4, 4, 4], n)), ['36,6', '24,12', '12,18']);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(n => T(6, [4, 4, 4], n)), ['72,6', '36,12', '24,18', '24,24', '24,30', '12,36']);
  for (const n of [1, 2, 3]) { const p = X.plan(3, [4, 4, 4], w, n); assert.equal(p.men.reduce((a, b) => a + b), 144); assert.equal(p.work, 144); }
  /* матрица: МКР, НИР, НОФР сверены с ручным расчётом */
  const D3 = [[1, 2, 3], [1, 1, 2], [3, 2, 1]], M = mode => { const p = X.plan(3, D3, w, mode); return [p.T, p.crew, p.site].join(); };
  assert.equal(['mkr', 'nir', 'nofr'].map(M).join(' '), '9,4,1 11,0,9 10,7,0');
  assert.equal(X.plan(3, D3, w, 'nir').s.map(r => r.join()).join(' '), '0,4,5 1,5,8 3,6,10');
  assert.equal(X.plan(3, D3, w, 'nofr').s.map(r => r.join()).join(' '), '0,1,2 2,4,5 4,7,9');
  assert.equal(['mkr', 'nir', 'nofr'].map(k => X.plan(3, [[2, 2, 2], [2, 2, 2], [2, 2, 2]], w, k).T).join(), '10,10,10');
  /* исходные данные участка видны в условии каждого тренажёра */
  for (const t of ['4 дн.', '6 чел.', 'не больше 6 человек']) assert.ok(X.site([4, 4, 4], w).includes(t), t);
  let n = 0;
  for (const q of D.courses.flatMap(c => c.q).filter(q => q.l)) for (const s of q.l.s) {
    if (s.k === 'lab') for (const t of s.q) {
      const d = m => s.all ? s.w.map(() => s.all / m) : s.d, ok = (mode, m) => !X.judge(t, X.plan(m, d(m), s.w, mode), mode, m);
      const modes = s.crews ? Array.from({ length: t.at }, (_, i) => i + 1) : s.modes;
      if (s.crews) assert.ok(!ok(1, t.at) || s.q.indexOf(t) > 0, `${q.n}: решено до начала`);
      const all = modes.flatMap(mode => (t.at ? [t.at] : s.ms).filter(m => ok(mode, m)));
      assert.ok(all.length, `${q.n}: ${t.q}`); n++;
      assert.ok(all.length < modes.length * (t.at ? 1 : s.ms.length), `${q.n}: подходит любой ответ`);
    }
    if (s.k === 'shift') {
      const f = X.plan(s.m, s.d, s.w, 'flow'); assert.equal(f.T, s.T, q.n + ': цель равна кратчайшему сроку'); n++;
      assert.ok(X.judge(s, X.plan(s.m, s.d, s.w, 0, [0, ...s.from]), 0, s.m), q.n + ': решено до начала');
      assert.equal(X.judge(s, X.plan(s.m, s.d, s.w, 0, f.s[0]), 0, s.m), '');
    }
  }
  assert.equal(n, 19);
  /* неритмичный поток: разные дни на участках, вторая бригада нигде не входит раньше выхода первой */
  const d = [[2, 5, 1], [3, 1, 4]], p = X.plan(3, d, [['a', 1], ['b', 1]], 'flow');
  assert.deepEqual([p.s[0][1], p.T, p.clash.length], [4, 12, 0]);
  assert.equal(X.plan(3, d, [['a', 1], ['b', 1]], 0, [0, 3]).clash.length, 2);
});

test('язык принятых уроков и уроков на приёмке: нет разговорных оборотов', () => {
  const A = JSON.parse(fs.readFileSync(path.join(dir, 'content', 'approved.json'), 'utf8'));
  const bad = /закон говорит|\d-ФЗ (?:говорит|отвечает|ведёт)|открыть первым|загородил|(?<![а-яё])стройк|что верно\?|чего добиться|сделал[аи]? дела/i;
  for (const [c, n] of [...Object.entries(A).flatMap(([c, l]) => l.map(n => [c, n])), ...Object.entries(JSON.parse(fs.readFileSync(path.join(dir, 'content', 'review.json'), 'utf8'))).flatMap(([c, l]) => l.map(n => [c, n]))]) {
    const q = D.courses.find(x => x.id === c).q.find(x => x.n === n);
    assert.equal((JSON.stringify([q.l, q.x, q.th]).match(bad) || [''])[0], '', `${c} ${n}`);
  }
});

test('номера предметов на рисунках: везде жёлтый круг, круг не выходит за край и не касается соседнего', () => {
  let k = 0;
  for (const [id, v] of Object.entries(Figures.V)) {
    const s = v[1], P = [...s.matchAll(/<g class="fno"><circle cx="([-\d.]+)" cy="([-\d.]+)"/g)].map(m => [+m[1], +m[2]]), H = v[2] || 130; k += P.length;
    P.forEach(([x, y], i) => { assert.ok(x >= 8.5 && x <= 331.5 && y >= 8.5 && y <= H - 8.5, `${id}: №${i + 1} у края (${x}, ${y})`); P.slice(i + 1).forEach(([a, b]) => assert.ok(Math.hypot(a - x, b - y) >= 17, `${id}: круги касаются`)); });
    if (Figures.PLAIN_NUM.has(id)) continue;
    const t = [...s.replace(/<g class="fno">.*?<\/g>/g, '').matchAll(/<text[^>]*>(\d)<\/text>/g)].map(m => m[1]);
    assert.ok(!(t.includes('1') && t.includes('2')), `${id}: номера без круга`);
  }
  assert.ok(k > 300, String(k));
  const css = fs.readFileSync(path.join(dir, 'css', 'app.css'), 'utf8');
  assert.match(css, /\.pin circle,\.fno circle\{[^}]*stroke:var\(--gold\)/); assert.match(css, /\.leg \.n\{[^}]*background:var\(--gold\)/);
});

test('страница бота: её блоки не носят имён, занятых в стилях приложения', () => {
  /* страница подключает оба файла стилей; .pick из окна даты однажды закрепил список курсов поверх заголовка */
  const own = f => new Set(fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+(?=\{)/g).flatMap(s => s.split(',')).map(s => (s.trim().match(/^\.([\w-]+)$/) || [])[1]).filter(Boolean));
  const app = own(path.join(dir, 'css', 'app.css'));
  assert.deepEqual([...own(path.join(dir, '..', 'bot', 'landing.css'))].filter(x => app.has(x)), []);
});

test('метки готовности: одобрены только существующие уроки, в приложении есть WIP, beta и alpha', () => {
  const A = JSON.parse(fs.readFileSync(path.join(dir, 'content', 'approved.json'), 'utf8'));
  for (const [id, list] of Object.entries(A)) for (const n of list) assert.equal((D.courses.find(c => c.id === id).q.find(q => q.n === n).l || {}).ok, 1, `${id} ${n}`);
  for (const c of D.courses) for (const q of c.q) if (q.l && q.l.ok) assert.ok((A[c.id] || []).includes(q.n), `${c.id} ${q.n}: alpha без одобрения`);
  const js = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8');
  assert.equal(js.split("mark(q.l.ok ? 'alpha' : 'beta')").length, 3);
  /* «конспект»: вопрос готов, открытого урока нет; у курса та же метка, когда такие вопросы есть */
  const P = JSON.parse(fs.readFileSync(path.join(dir, 'content', 'pages.json'), 'utf8'));
  for (const c of D.courses) {
    assert.deepEqual([...c.q].filter(q => q.pg).map(q => q.n), P[c.id] === 'все' ? [...c.q].map(q => q.n) : P[c.id] || [], c.id);
    assert.equal(c.st === 'page', c.st !== 'beta' && [...c.q].some(q => q.pg && (!q.l || q.l.hid)), c.id);
  }
  assert.equal(js.split('${pMark(q)}').length, 3); // список вопросов и страница вопроса
  assert.match(fs.readFileSync(path.join(dir, 'css', 'app.css'), 'utf8'), /\.stg\.page\{border:1px dashed var\(--blue\);color:var\(--blue\)\}/);
});

test('полный урок: проверка не повторяет фразы плана, у неверных вариантов есть объяснение', () => {
  for (const q of D.courses.flatMap(c => c.q).filter(q => q.l)) {
    assert.ok(q.l.s.filter(s => s.k !== 'text').length >= 4, q.n + ': мало практики');
    for (const x of q.x) {
      assert.ok(!x.c, q.n + ': пропуск в фразе из плана');
      if (x.k === 'Q') for (const o of x.o.slice(1)) assert.ok(x.w && x.w[o], `${q.n}: ${o}`);
    }
  }
});

test('иллюстрация есть в каждом окне: сцены нарисованы, схема к заданию не выдаёт ответ, экран без рисунка невозможен', () => {
  const { Lesson } = box.window;
  for (const [id, [t, s]] of Object.entries(Figures.V)) {
    assert.ok(t && !Figures.F[id], id);
    assert.ok(!/NaN|undefined/.test(Figures.pic(id)) && s.length > 200, id);
  }
  let own = 0, all = 0;
  for (const c of D.courses) for (const q of c.q) {
    for (const s of q.l ? q.l.s : []) assert.ok(s.chart || ['lab', 'shift'].includes(s.k) || /<svg class="fig"/.test(Figures.pic(s.v)), `${q.n}: ${s.h || s.q}`);
    for (const x of q.x) {
      const g = Lesson.pic(q, x, Figures); all++; if (!g) continue; own++;
      const t = [...Figures.F[g].s.matchAll(/<text[^>]*>([^<]+)</g)].map(m => m[1].toLowerCase());
      if (x.k === 'Q') assert.ok(!t.includes(x.o[0].toLowerCase()), `${c.id} ${q.n}: ${x.q}`);
    }
  }
  assert.ok(own / all > .8, `своя схема у ${own} из ${all}`);
  const app = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8');
  assert.equal(app.match(/app\.innerHTML = /g).length, 1);          // экраны рисует только show()
  assert.match(app, /app\.innerHTML = illus\(html\)/);
});

test('полный урок объясняет слово раньше, чем спрашивает, и вопрос 3 знает акт на скрытые работы', () => {
  let n = 0;
  for (const c of D.courses) for (const q of c.q) if (q.l) {
    let seen = '';
    q.l.s.forEach((s, i) => {
      for (const [w, d, re] of s.t || []) { n++; assert.ok(w && d, q.n); if (re) assert.ok(!new RegExp(re).test(seen), `${q.n}, шаг ${i + 1}: ${w}`); }
      seen += JSON.stringify({ ...s, t: 0, v: 0, k: 0 }).toLowerCase();
    });
    assert.ok(q.l.s.some(s => s.t), q.n);
  }
  assert.ok(n > 20);
  const l = D.courses.find(c => c.id === 'osp').q.find(q => q.n === '3').l.s, at = l.findIndex(s => (s.t || []).some(t => t[0] === 'Акт на скрытые работы'));
  assert.ok(at >= 0 && at < l.findIndex(s => s.k === 'sort'));
});

test('после проверки нарушений отметка ученика отличается от пропуска и лишней отметки', () => {
  const b = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'teach.js'), 'utf8'), b);
  const v = b.window.Teach.verdict, r = [v(1, true), v(1, false), v(0, true), v(0, false)];
  assert.equal(r.map(x => x[0]).join(), 'ok,bad,bad,');
  assert.equal(new Set(r.map(x => x[1])).size, 4);
});

test('исправленная ошибка не возвращает вопрос в тот же день', async () => {
  const w = {}, b = { window: w, setTimeout, clearTimeout };
  for (const f of ['store', 'lesson']) vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), b);
  const X = w.Lesson, S = w.Store, d = S.day(); await S.load(['osp']);
  assert.equal(X.mark(X.mark(0, 4, true), 4, false, 1), 0);
  assert.equal(X.mark(4, 4, true, 1), 4); assert.equal(X.mark(5, 4, false, 1), 1); assert.equal(X.mark(1, 4, false), 1);
  S.done('osp', '3', 0, true); assert.equal(S.rec('osp', '3')[2], d + 1); assert.equal(S.due('osp').length, 0);
  S.result('osp', '3', true); assert.equal(S.rec('osp', '3')[2], d + 3);
  S.result('osp', '3', true, 0, true); assert.equal(S.rec('osp', '3')[2], d + 1);   // исправлено в повторении: интервал заново
  S.done('osp', '4', 2); assert.equal(S.due('osp').join(), '4');
});

test('порядок, который целиком виден на схеме, не повторяется отдельным списком', () => {
  const w = s => (s.toLowerCase().replace(/ё/g, 'е').match(/[а-яa-z0-9]{4,}/g) || []).map(x => x.slice(0, 5));
  for (const c of D.courses) for (const q of c.q) for (const f of q.f) {
    if (q.fd) continue;
    const seen = new Set(q.g.flatMap(g => w(Figures.F[g].l.map(x => x[0]).join(' '))));
    assert.ok(f.some(x => w(x).some(y => !seen.has(y))), `${c.id} ${q.n}: список повторяет схему, нужна пометка F=`);
  }
  assert.ok(D.courses.find(c => c.id === 'osp').q.find(q => q.n === '3').fd);
});

test('формула-определение стоит отдельной строкой вместе с единицей, обозначение и расчёт остаются во фразе', () => {
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'tex.js'), 'utf8'), { window: w });
  const a = (s, z, after, before = 'Объём: ') => w.Tex.apart(s, z, before, after);
  assert.equal(a('W = \\frac{Q \\cdot t}{60}', ',', ' где $Q$ расход'), '');
  assert.equal(a('Д_{\\text{к}} = 4 \\cdot \\sqrt{Ц}', ',', ' мг/л, где $Ц$ цветность'), ' мг/л,');
  assert.equal(a('a = \\frac{H - h}{h} \\cdot 100', '', ' %, где $h$ высота'), ' %,');
  assert.equal(a('\\mathrm{Cl_2 + H_2O \\rightleftarrows HOCl + HCl}', '.', ' Главный агент'), '');
  for (const [s, z, after, before] of [['Q', ',', ' м³/ч'], ['h = 2', '', ' м.'], ['26 - 17{,}5 = 8{,}5', '', ' м.'], ['Q_1 = Q_2', ',', ' то'], ['a = b + c', '', ' и растёт'], ['a = b + c', ')', '', 'сумма (']]) assert.equal(a(s, z, after, before), null, s);
});

test('страница вопроса: фото, схема, урок, конспект, глоссарий, документы, источники', () => {
  const s = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8'), v = s.slice(s.indexOf('function vQ()')), at = ['photo(p, 1)', 'pics.join', 'Урок с тренажёром', '<h2>Конспект', 'План ответа', 'q.z.map', "fold('Глоссарий урока'", "fold('Нормативные документы'", "fold('Источники'"].map(x => v.indexOf(x));
  assert.ok(at.every((x, i) => x > (i ? at[i - 1] : 0)), at.join());
});

test('документы стоят своим разделом, в глоссарии только термины', () => {
  const S = JSON.parse(fs.readFileSync(path.join(dir, 'content', 'sources.json'), 'utf8'));
  for (const [k, v] of Object.entries(S)) if (v.length > 2) assert.ok(v.length === 4 && v[2].length > 12 && /[.…]$/.test(v[3]), `${k}: нужны полное название и пояснение`);
  /* книга или статья в разделе норм вводит в заблуждение: новый источник либо норма по названию, либо в списке BOOK */
  const book = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8').match(/BOOK = new Set\('([^']+)'/)[1].split(' ');
  for (const k of book) assert.ok(S[k], k);
  const norm = /^(СП|СНиП|СТО|ГОСТ|СанПиН|МДК|МДС|ВСН|ИТС|НЦС|ОК|ОР|РД|ТР|ФСБУ|ПОТ|Пособи|Руководство|Положение|Правила|Инструкция|Методика|Закон|Федеральный|Постановление|Приказ|Типов|[А-Я][а-я]+ кодекс)/;
  for (const [k, v] of Object.entries(S)) if (v.length > 2) assert.equal(norm.test(v[2]), !book.includes(k), `${k}: норма или книга?`);
  for (const c of D.courses) for (const q of c.q.filter(q => q.l)) for (const s of q.l.s) for (const [w] of s.t || []) assert.ok(!/\d-ФЗ|СанПиН|ГОСТ|МДК|(^|\s)СП \d|[Пп]остановление №/.test(w), `${c.id} ${q.n}: документ «${w}» в глоссарии`);
});

test('вопрос стоит после условия, прямо перед ответами', () => {
  const b = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'teach.js'), 'utf8'), b); const { Teach } = b.window;
  assert.deepEqual([...Teach.split('Насос стоит на ул. Мира. Он шумит. Что проверить?')], ['Насос стоит на ул. Мира. Он шумит.', 'Что проверить?']);
  assert.deepEqual({ ...Teach.parts({ q: 'Когда менять?', p: ['Подшипник изношен.'] }), p: 0 }, { h: 'Ситуация', p: 0, q: 'Когда менять?' });
  for (const c of D.courses) for (const q of c.q.filter(q => q.l)) for (const s of q.l.s.filter(s => s.k === 'pick')) assert.match(Teach.parts(s).q, /\?$|^(Найдите|Определите|Выберите|Рассчитайте)/, `${c.id} ${q.n}`);
});

test('рамка снимка: угол двигается, рамка не выходит за поле и не схлопывается', () => {
  const b = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'report.js'), 'utf8'), b); const { frame } = b.window.Report, f = { l: 8, t: 8, r: 8, b: 8 };
  assert.deepEqual({ ...frame(f, -1, -1, 50, 30, 375, 600) }, { l: 58, t: 38, r: 8, b: 8 });
  assert.deepEqual({ ...frame(f, 1, 1, -50, -30, 375, 600) }, { l: 8, t: 8, r: 58, b: 38 });
  assert.deepEqual({ ...frame(f, -1, 1, -99, 99, 375, 600) }, { l: 0, t: 8, r: 8, b: 0 });
  assert.deepEqual({ ...frame(f, 1, -1, -999, 999, 375, 600) }, { l: 8, t: 520, r: 295, b: 8 });
});

test('кнопка замечания есть на каждом экране, место и текст попадают в ссылку', () => {
  const app = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8'), b = { window: {} };
  assert.match(app, /app\.innerHTML = illus\(html\); app\.insertAdjacentHTML\('beforeend', REP\)/);
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'report.js'), 'utf8'), b); const { Report } = b.window, p = { c: 'evv', n: '1.27', name: 'Вопрос & схема' };
  const u = new URL(Report.dm('https://t.me/x', p, 'a+b')); assert.equal(u.searchParams.get('text'), 'Вопрос & схема\nhttps://katsiubalex.github.io/Seshat/exam/?c=evv&q=1.27\n\na+b');
  const css = Report.css(fs.readFileSync(path.join(dir, 'css', 'app.css'), 'utf8'));
  assert.ok(css.includes('.shot{font:') && css.includes('.shot,.li{') && css.includes('.fbody{') && !/(^|[\s,}])body[\s,{:]/.test(css) && !css.includes('@font-face'));
});

test('рисунки: оси графиков подписаны, надписи не налезают друг на друга и на номера', () => {
  const at = (s, k) => +(s.match(new RegExp(` ${k}="([-\\d.]+)"`)) || [])[1];
  for (const [id, f] of Object.entries(Figures.F)) {
    /* две стрелки из одной точки вверх и вправо — это оси, их рисует только axes() */
    for (const m of f.s.matchAll(/class="fa" d="M(\d+) (\d+)V(\d+)"/g)) if (+m[3] < +m[2]) assert.ok(!f.s.includes(`class="fa" d="M${m[1]} ${m[2]}H`), id + ': оси без подписей');
    const t = [...f.s.matchAll(/<text([^>]*)>([^<]*)</g)].filter(m => !/translate/.test(f.s)).map(m => {
      const w = m[2].length * (m[1].includes('fcap') ? 6.6 : 5.2), x = at(m[1], 'x'), a = (m[1].match(/anchor="(\w+)"/) || [])[1];
      return { t: m[2], x: a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x, w, y: at(m[1], 'y') - 7, h: 7 };
    }), p = f.l.map((q, i) => ({ t: `№ ${i + 1}`, x: q[1] - 7, y: q[2] - 7, w: 14, h: 14 })), all = [...t, ...p];
    all.forEach((a, i) => {
      assert.ok(a.x > -2 && a.x + a.w < 342 && a.y > -2 && a.y + a.h < (f.h || 212) + 1, `${id}: за краем ${a.t}`);
      for (const b of all.slice(i + 1)) assert.ok(Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) < 1 || Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) < 1, `${id}: ${a.t} и ${b.t}`);
    });
  }
  assert.throws(() => Figures.h.axes({ x: 0, y: 0, x2: 1, y2: 1, xl: 'дни' }));
});

test('глоссарий без урока: определения полные, каждое слово подписано на схемах вопроса', () => {
  const qs = D.courses.flatMap(c => c.q.filter(q => q.gl && !q.l).map(q => [c.id + ' ' + q.n, q]));
  assert.ok(qs.length >= 2);
  for (const [n, q] of qs) {
    const l = q.g.flatMap(k => Figures.F[k].l.map(x => x[0])).join(' ').toLowerCase();
    for (const [w, d] of q.gl) {
      assert.ok(d.length > 30 && d.endsWith('.'), `${n}: ${w}`);
      for (const x of w.replace(/[,(].*/, '').toLowerCase().split(/\s+/).filter(y => y.length > 2)) assert.ok(l.includes(x.slice(0, Math.max(3, x.length - 3))), `${n}: на схемах нет слова «${w}»`);
    }
  }
});

test('вопрос, вариант ответа и новое слово оформлены по-разному', () => {
  const [teach, app, css] = ['js/teach.js', 'js/app.js', 'css/app.css'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')), b = { window: {} };
  vm.runInNewContext(teach, b); const { Teach } = b.window;
  const gl = Teach.list([['Захватка', 'Часть объекта']], s => s);
  assert.ok(gl.startsWith('<dl class="gl">') && !/class="(qa|opt|card)/.test(gl), 'слова: словарь, а не карточки');
  assert.match(Teach.ask('Что выбрать?', 'h1'), /^<h1 class="ask"><i aria-hidden="true">\?<\/i>/);
  assert.match(Teach.letter(1), />Б</);
  for (const [s, t] of [[teach, 'data-b="pick" data-v="${i}">${letter(i)}'], [teach, 'data-b="bin" data-v="${i}">${letter(i)}'], [app, 'data-a="sel" data-v="${i}">${Teach.letter(i)}']]) assert.ok(s.includes(t), t);
  assert.ok(app.includes("Teach.ask(nb(quest), 'h1')"));
  assert.ok(!/\.gl\{[^}]*border:/.test(css), 'у словаря нет рамки, как у кнопки');
});

test('рисунки похожи на чертёж: шрифт, штриховка материалов, нет рамки, у людей нет крупного пунктира', () => {
  const css = fs.readFileSync(path.join(dir, 'css', 'app.css'), 'utf8');
  assert.match(css, /\.fx\{font:400 14px Gost,/); assert.ok(fs.existsSync(path.join(dir, 'fonts', 'opengost-LICENSE.txt')));
  for (const id of Object.keys(Figures.V)) {
    const s = Figures.pic(id); assert.ok(!s.includes('ffr') && s.includes('viewBox="0 0 340 '), id + ': рамка');
    for (const m of s.matchAll(/<g [^>]*class="fdet">.*?<\/g>/g)) assert.ok(!m[0].includes('stroke-dasharray'), id + ': крупный пунктир на мелкой фигуре');
  }
  assert.ok(Figures.svg('filt').includes('url(#hw)') && Figures.svg('filt').includes('class="fwh"'), 'вода и стенка заштрихованы');
  assert.ok(Figures.svg('e4').includes('url(#hw)') === false, 'на графике нет штриховки воды');
  assert.ok(Figures.pic('osnovanie').includes('class="fgh"'));
  assert.ok(+css.match(/\.fgh\{[^}]*stroke-dasharray:([\d.]+)/)[1] < 3);
});

test('обзор вёрстки: экраны открываются по адресу, прогресс не читается и не пишется', async () => {
  const keys = [], ls = { setItem: k => keys.push(k), getItem: k => { keys.push(k); return null; }, removeItem() { } };
  const load = async search => { const w = { location: { search }, localStorage: ls }; vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'store.js'), 'utf8'), { window: w, setTimeout, clearTimeout }); await w.Store.load(['osp']); w.Store.done('osp', '1', 0); return w.Store; };
  assert.equal((await load('?demo=step&q=1')).demo, true); assert.deepEqual(keys, []);
  assert.equal((await load('?c=osp')).demo, false); assert.ok(keys.includes('sx_p_osp'));
  const all = fs.readFileSync(path.join(dir, 'js', 'all.js'), 'utf8'), app = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8');
  const ver = require('../version.json').v, page = fs.readFileSync(path.join(dir, 'all.html'), 'utf8'); assert.ok(!page.match(/\?v=[\d.]+/g).some(v => v !== '?v=' + ver), 'версия файлов в all.html');
  for (const [, k] of all.match(/SCR = \{([^}]*)\}/)[1].matchAll(/(\w+):/g)) assert.ok(app.includes(`'${k}'`), 'нет экрана ' + k);
});

test('рисунки не повторяются: своя схема у вопроса, своя сцена у шага и задания полного урока', () => {
  for (const c of D.courses) {
    for (const k of ['g', 'p']) { const seen = {}; for (const q of c.q) for (const g of q[k] || []) { assert.ok(!seen[g], `${c.id}: ${g} в вопросах ${seen[g]} и ${q.n}`); seen[g] = q.n; } }
    const all = {};
    for (const q of c.q.filter(q => q.l)) for (const v of [...q.l.s.map(s => s.v).filter(Boolean), ...q.x.map(x => x.v)]) {
      assert.ok(v && Figures.V[v] || Figures.F[v], `${q.n}: нет рисунка ${v}`); assert.ok(!all[v], `${c.id}: ${v} в вопросах ${all[v]} и ${q.n}`); all[v] = q.n;
    }
    for (const q of c.q.filter(q => q.l)) for (const x of q.x.filter(x => x.k === 'Q')) assert.ok(!Figures.pic(x.v).toLowerCase().includes(x.o[0].toLowerCase()), `${q.n}: ${x.v} подсказывает`);
  }
});

test('схема вопроса нарисована, а не собрана из значков: не больше семи мелких значков, в организации строительства не больше четырёх', () => {
  for (const c of D.courses) for (const q of c.q) for (const g of q.g || []) {
    const n = (Figures.F[g].s.match(/<path class="fl" transform=/g) || []).length;
    assert.ok(n <= (c.id === 'osp' ? 4 : 7), `${c.id} ${q.n}: ${g}, значков ${n}`);
  }
  for (const f of fs.readdirSync(path.join(dir, 'js')).filter(f => /^figures/.test(f))) assert.ok(!/^    \w+: (cards|wheel|line)\(/m.test(fs.readFileSync(path.join(dir, 'js', f), 'utf8')), f + ': карточки со значками вместо схемы');
});

test('урок показан только там, где он сделан; список помнит место, следующий вопрос открывает свою страницу', () => {
  const { Lesson } = box.window, app = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8');
  assert.equal(D.courses.filter(c => c.q.some(q => Lesson.has(c, q))).map(c => c.id).join(), 'evv,eco,osp');
  const V = JSON.parse(JSON.stringify(D.courses)); Lesson.hide(V, true); assert.equal(JSON.stringify(V), JSON.stringify(D.courses)); Lesson.hide(V);
  const seen = V.flatMap(c => c.u.flatMap(u => u.q).filter(n => Lesson.has(c, c.q.find(q => q.n === n))).map(n => c.id + ' ' + n));
  assert.equal(seen.join(), 'evv 1.1,evv 1.14,evv 1.2,evv 1.4,evv 1.3,evv 1.16,evv 1.17,evv 1.18,evv 1.19,evv 1.29,osp 1,osp 2');
  for (const c of D.courses) for (const q of c.q) if (q.l && q.l.hid) assert.deepEqual(JSON.stringify(V.find(x => x.id === c.id).q.find(x => x.n === q.n).gl), JSON.stringify(q.l.s.flatMap(s => s.t || [])));
  assert.equal(D.courses.map(c => c.st).join(), 'page,page,beta,page,WIP,WIP');
  assert.equal(Lesson.has({}, { l: {} }), true);
  assert.match(app, /nextq: v => \{[^}]*act\.q\(v\)/); assert.match(app, /pos\[cur\(\)\.id\] = scrollY/);
});

test('сцены уроков: надписи не налезают друг на друга и не выходят за край', () => {
  /* ширина знака Gost при размере 14 не больше 6 единиц; меряется с запасом, размер берётся из надписи */
  const labels = svg => [...svg.matchAll(/<text([^>]*)>([^<]*)</g)].map(([, a, t]) => {
    const n = k => +(a.match(new RegExp(` ${k}="([-\\d.]+)"`)) || [])[1], z = +(a.match(/font-size[:=]"?([\d.]+)/) || [])[1] || 14, w = t.length * z * 6 / 14, e = (a.match(/anchor[:=]"?(\w+)/) || [])[1];
    return { t, x: n('x') - (e === 'end' ? w : e === 'middle' ? w / 2 : 0), w, y: n('y') - z * .5, h: z * .5 };
  });
  const bad = (svg, h = 130) => { const l = labels(svg), o = []; l.forEach((a, i) => { if (!(a.x > -2 && a.x + a.w < 342 && a.y > -1 && a.y + a.h < h + 1)) o.push('за краем: ' + a.t); for (const b of l.slice(i + 1)) if (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1) o.push(`${a.t} и ${b.t}`); }); return o.join('; '); };
  assert.ok(bad(Figures.h.tx(180, 24, 'открыто для осмотра только сейчас')), 'проверка видит надпись за краем');
  assert.ok(bad(Figures.h.tx(20, 24, 'проект') + Figures.h.tx(30, 26, 'грунт')), 'проверка видит наложение');
  for (const id in Figures.V) assert.equal(bad(Figures.V[id][1], Figures.V[id][2]), '', id);
});

test('страницы не обещают урок к каждому вопросу, пока уроки есть не везде', () => {
  const { Lesson } = box.window; if (D.courses.every(c => c.q.every(q => Lesson.has(c, q)))) return;
  for (const f of ['exam/index.html', 'bot/index.html', 'bot/server/worker.mjs']) assert.ok(!/короткий урок|короткие уроки|урок к каждому/i.test(fs.readFileSync(path.join(dir, '..', f), 'utf8')), f);
});

test('стиль метки готовности не пересекается со строками поиска нарушений', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'exam', 'css', 'app.css'), 'utf8');
  for (const k of ['stg', 'mk']) assert.equal(css.split('\n').filter(l => l.startsWith(`.${k}{`)).length, 1, k);
});

test('запас деталей для рисунков читается, без повторов и неизвестных имён', () => {
  const s = fs.readFileSync(path.join(dir, 'tools', 'author', 'parts.js'), 'utf8'), names = [...s.matchAll(/^const (\w+) = /gm)].map(m => m[1]);
  assert.ok(names.length > 200); assert.equal(new Set(names).size, names.length);
  const base = Object.keys(Figures.h).filter(k => !names.includes(k)), F = new Function('h', `const { ${base.join(', ')} } = h;\n${s}\nreturn { ${names.join(', ')} };`)(Figures.h);
  assert.equal(typeof F.fl(), 'string');
  const know = new Set([...names, ...base, 'function', 'var', 'url', 'translate', 'rotate', 'scale']);
  for (const m of s.replace(/\/\*.*?\*\//g, '').replace(/'[^'\n]*'/g, '').matchAll(/(?<![\w.$#-])([a-zA-Z]\w*)\(/g)) assert.ok(know.has(m[1]) || new RegExp(`const ${m[1]} = |[(,] ?${m[1]}[,)]`).test(s) || typeof globalThis[m[1]] === 'function', m[1]);
});

test('пояснение относится к заданию, документ назван целиком, надписи понятны', () => {
  const app = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8'), teach = fs.readFileSync(path.join(dir, 'js', 'teach.js'), 'utf8');
  assert.ok(!/srcLine/.test(app), 'источники вместо пояснения');
  assert.ok(!/Сюда:/.test(teach) && !/s\.b\[[^`]*toLowerCase/.test(teach), 'надпись после ответа');
  const doc = /^(?:(?:в|на|по)\s+)?(?:\d+-ФЗ|(?:СП|СНиП|СанПиН|ГОСТ(?: Р)?|МДК|ПП|постановлени[ея])(?: РФ)?(?: №)?\s*[\d.\-/]*)$/i, bare = [];
  /* сколько заданий с выбором ещё без своего пояснения: число только уменьшается */
  const max = { opv: 184, osv: 219, evv: 156, rvv: 179, eco: 155, osp: 364 }, none = {};
  for (const c of D.courses) for (const q of c.q) {
    for (const x of q.x) if (x.k === 'Q') { if (!x.e) none[c.id] = (none[c.id] || 0) + 1; for (const o of x.o) if (doc.test(o)) bare.push(`${c.id} ${q.n}: ${o}`); }
    for (const s of q.l ? q.l.s : []) for (const o of [...(s.b || []), ...(s.o || []).map(v => v[0])]) if (typeof o === 'string' && doc.test(o)) bare.push(`${c.id} ${q.n}: ${o}`);
  }
  assert.deepEqual(bare, []);
  for (const [k, n] of Object.entries(none)) assert.ok(n <= (max[k] || 0), `${k}: без пояснения ${n}, было ${max[k]}`);
});

test('стрелка «Назад» в тренажёре возвращает на прошлую карточку, а не на прошлый шаг', () => {
  const b = { window: {}, scrollTo() {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', 'teach.js'), 'utf8'), b);
  const { Teach } = b.window, el = {}, opt = () => { const c = new Set(); return { c, classList: { add: x => c.add(x), remove: (...x) => x.forEach(y => c.delete(y)) } }; }, bins = [opt(), opt()];
  let foot = '', passed = 0; const box = { querySelector: q => el[q] = el[q] || {}, querySelectorAll: () => bins };
  Teach.render({ k: 'sort', h: 'х', p: 'п', b: ['да', 'нет'], i: [['первая', 0, 'п1'], ['вторая', 1, 'п2']] }, { box, esc: String, shuf: a => a, hap() {}, show() {}, foot: h => { foot = h; }, passed: () => passed++, words: [] });
  const card = () => el['.item'].innerHTML;
  assert.equal(Teach.back(), false, 'с первой карточки назад идёт приложение');
  Teach.act('bin', 1, bins[1]); assert.match(foot, /Правильный ответ: да/); Teach.act('one');
  assert.match(card(), /вторая/); assert.equal(Teach.back(), true); assert.match(card(), /первая/);
  assert.ok(bins[0].c.has('ok') && bins[1].c.has('bad'), 'ответ виден таким, каким его дали');
  Teach.act('bin', 0, bins[0]); assert.match(foot, /Правильный ответ: да/, 'ответ на прошлой карточке не меняется');
  Teach.act('one'); assert.match(card(), /вторая/); Teach.act('bin', 1, bins[1]); Teach.act('one'); assert.match(card(), /первая/, 'ошибка вернулась в конце'); assert.equal(passed, 0);
  Teach.act('bin', 0, bins[0]); assert.equal(passed, 1); assert.match(foot, /data-a="next"/);
});

test('обзор вёрстки: каждая карточка и задача шага открывается по номеру без ответа, у каждой задачи есть решение', () => {
  const b = { window: {}, scrollTo() {} }; for (const f of ['lab', 'teach']) { vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), b); b.Lab = b.window.Lab; }
  const { Teach } = b.window; let n = 0;
  for (const c of D.courses) for (const q of c.q.filter(q => q.l)) for (const s of q.l.s.filter(s => /^(sort|lab|tell)$/.test(s.k))) {
    const el = {}, one = () => ({ classList: { add() {}, remove() {} }, setAttribute() {}, value: '' }), bins = (s.b || []).map(one); let foot = '';
    const box = { querySelector: k => el[k] = el[k] || one(), querySelectorAll: k => k.includes('bins') ? bins : [] };
    Teach.render(s, { box, esc: String, fmt: String, shuf: a => a, hap() {}, show() {}, foot: h => { foot = h; }, passed() {}, pic: () => '', words: [], plan: q.th, title: q.t });
    for (let i = 0; i < Teach.wins(); i++) {
      Teach.peek(i); assert.equal(Teach.win(), i, `${c.id} ${q.n}: окно ${i + 1}`); n++;
      if (s.k === 'sort') { assert.ok(el['.item'].innerHTML.includes(s.i[i][0])); Teach.peek(i, 'ok'); assert.match(foot, /Верно/); Teach.peek(i, 'bad'); assert.match(foot, /Правильный ответ/); assert.equal(Teach.win(), i); }
      if (s.k === 'lab') { Teach.peek(i, 'ok'); assert.match(foot, /Задача решена/, `${c.id} ${q.n}: задача ${i + 1} без решения`); }
    }
  }
  assert.ok(n > 100);
});

test('окно курсов: отмечен выбранный курс, фокус на нём, при касании контура нет', () => {
  const js = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8'), css = fs.readFileSync(path.join(dir, 'css', 'app.css'), 'utf8');
  const f = js.slice(js.indexOf('function dlgCourses'), js.indexOf('function dlgDate'));
  assert.ok(f.includes("c.id === cur().id ? ' aria-current=\"true\"'") && /showModal\(\); d\.querySelector\('\[aria-current\]'\)\.focus\(\)/.test(f));
  assert.ok(css.includes('.dlg .li[aria-current]{background:var(--acs)') && css.includes('[data-tap] button:focus-visible{outline:0}'));
});

test('среда в трубах: у воды, стоков, воздуха и каждой группы реагентов свои цвета, белая труба только пустая', () => {
  const js = f => fs.readFileSync(path.join(dir, 'js', f), 'utf8');
  assert.match(js('figures9.js'), /MED = \{ w: 'var\(--sup\)', s: 'var\(--waste\)', a: 'var\(--blue\)', ''/);
  const css = fs.readFileSync(path.join(dir, 'css', 'app.css'), 'utf8'), rules = fs.readFileSync(path.join(dir, 'RULES.md'), 'utf8'), codes = ['cl', 'ox', 'co', 'fl', 'al', 'ac', 'so', 'ad'];
  const REA = js('figures9.js').match(/const REA = \{(.*?)\};/)[1]; assert.deepEqual([...REA.matchAll(/(\w+): '/g)].map(m => m[1]), codes);
  assert.equal(new Set([...REA.matchAll(/'([^']*)'/g)].map(m => m[1])).size, codes.length, 'узоры реагентов не повторяются');
  for (const k of codes) { assert.equal(css.split(`--r-${k}:#`).length, 3, `цвет ${k} задан для двух тем`); assert.ok(rules.includes(`| \`${k}\` |`), `группа ${k} описана в RULES.md`); }
  for (const th of [/:root\{([^}]*)/, /\[data-theme=dark\]\{([^}]*)/]) { const v = Object.fromEntries([...css.match(th)[1].matchAll(/--([\w-]+):(#\w+)/g)].map(m => [m[1], m[2]])), all = [...codes.map(k => v['r-' + k]), v.sup, v.waste, v.blue, v.gold, v.bad]; assert.equal(new Set(all).size, all.length, 'цвет реагента не занят другим смыслом'); }
  for (const f of fs.readdirSync(path.join(dir, 'js')).filter(f => /^figures\d*\.js$/.test(f))) assert.doesNotMatch(js(f), /tube\([^()]*, 'r'\)/, f);
  for (const f of fs.readdirSync(path.join(dir, 'js')).filter(f => /^figures\d*\.js$/.test(f))) { const m = js(f).match(/const CO = \[(.*?)\]/); if (m) assert.match(m[1], /^'var\(--gold\)', 'var\(--sup\)', 'var\(--waste\)'/, f); }
});

test('окраска труб снаружи по ГОСТ Р 71918-2024: краски для двух тем, каймы у колец, на ярлыках и щитках только слова', () => {
  const css = fs.readFileSync(path.join(dir, 'css', 'app.css'), 'utf8'), b = { window: {} }; for (const f of ['figures', 'parts', 'figures2', 'figures3', 'figures4', 'figures5', 'figures6', 'figures7', 'figures8', 'figures9'].filter(f => fs.existsSync(path.join(dir, 'js', f + '.js')))) vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), b);
  for (const k of 'wpagkhlo') assert.equal(css.split(`--g-${k}:#`).length, 3, k);
  const { gpipe } = b.window.Figures.h; assert.match(gpipe(0, 100, 20, 20, 'g', { r: [[50, 'y']] }), /fill="#111"/); assert.match(gpipe(0, 100, 20, 20, 'w', { r: [[50, 'z']] }), /fill="#fff"/); assert.doesNotMatch(gpipe(0, 100, 20, 20, 'h', { r: [[50, 'y']] }), /fill="#111"/);
  for (const f of fs.readdirSync(path.join(dir, 'js')).filter(f => /^figures\d*\.js$/.test(f))) { const js = fs.readFileSync(path.join(dir, 'js', f), 'utf8'); for (const m of js.matchAll(/(?:rtag\([^()']*'\w+', |s: \[\d+, )'([^']*)'/g)) assert.doesNotMatch(m[1], /[A-Za-z₀-₉]/, `${f}: ${m[1]}`); }
});

test('карточки: номер и предмет без слова «место»; документы темы без ссылок, все адреса в источниках', () => {
  for (const c of D.courses) for (const q of c.q.filter(q => q.l)) for (const s of q.l.s) for (const x of s.i || []) assert.doesNotMatch(String(x[0]), /^Место \d/, `${c.id} ${q.n}`);
  const s = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8'), at = s.indexOf('docs = q =>'), docs = s.slice(at, s.indexOf('\n', at));
  assert.ok(at > 0 && !docs.split('srcs =')[0].includes('href')); assert.match(s, /srcs = q => q\.s\.map\(/);
});

test('пары «вопрос и ответ»: жирный только термин', () => {
  const b = { window: {} }; for (const f of ['lab', 'teach']) { vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), b); b.Lab = b.window.Lab; }
  const { Teach } = b.window; Teach.render({ k: 'text', h: '', p: '' }, { box: { innerHTML: '', querySelector: () => ({}), querySelectorAll: () => [] }, esc: String, foot() {}, pic: () => '', words: [], show() {} });
  assert.equal(Teach.term('Надёжность: вода есть всегда'), '<b>Надёжность</b>: вода есть всегда'); assert.equal(Teach.term('2. Ремонт'), '<b>2. Ремонт</b>');
});

test('состояние вопроса: одна функция для списка и страницы, пройденный остаётся пройденным и при повторении', () => {
  const s = fs.readFileSync(path.join(dir, 'js', 'app.js'), 'utf8'), f = s.slice(s.indexOf('function state(c, q)'), s.indexOf('const stText'));
  assert.equal(s.split('stText(').length - 1, 2); assert.match(f, /d <= 0 \? \{ k: 'on'/); for (const w of ['Начат', 'Пройден, пора повторить', 'Пройден, повторение через', 'Не пройден']) assert.ok(f.includes(w), w);
});

test('термин глоссария введён в курсе один раз среди доведённых уроков', () => {
  /* принятый урок osp 2 оставлен как есть до слова заказчика */
  const keep = ['osp 2: «Технический регламент» уже в 1'];
  const read = f => JSON.parse(fs.readFileSync(path.join(dir, 'content', f), 'utf8')), done = [read('approved.json'), read('review.json')], bad = [];
  for (const c of D.courses) { const seen = {};
    for (const q of c.q) if (q.l && done.some(d => (d[c.id] || []).map(String).includes(String(q.n)))) for (const s of q.l.s) for (const g of s.t || []) {
      const k = g[0].toLowerCase(); if (seen[k]) bad.push(`${c.id} ${q.n}: «${g[0]}» уже в ${seen[k]}`); else seen[k] = q.n; } }
  assert.deepEqual(bad.filter(x => !keep.includes(x)), []);
});

test('уроки: нет пояснения «номера показаны на рисунке», в том числе с неразрывным пробелом', () => {
  for (const c of ['osp', 'eco', 'evv']) {
    const t = fs.readFileSync(path.join(dir, 'content', `lesson-${c}.json`), 'utf8').replace(/[\s\u2060]+/g, ' ');
    assert.ok(!/номера показаны на рисунке/i.test(t), c);
  }
});

test('знаки арматуры на трубе не слипаются', () => {
  const half = [[4, 4], [7, 7], [5, 11], [9, 9], [9, 9], [9, 9]];
  const src = fs.readFileSync(path.join(dir, 'js', 'figures31.js'), 'utf8');
  const uzm = src.match(/\[([\d., ]+)\]\.map\(\(v, n\) => sgn\(n, x \+ v, y, \.75\)\)/)[1].split(',').map(Number);
  const uzl = [...src.match(/skp\(48, g, y, \[([\d, ]+)\]/)[1].split(',').map(Number), 226];
  for (const [P, k] of [[uzm, .75], [uzl, 1]]) for (let i = 1; i < P.length; i++)
    assert.ok(P[i] - half[i][0] * k - P[i - 1] - half[i - 1][1] * k >= 5, `знаки ${i - 1} и ${i}: ${P[i - 1]}, ${P[i]}`);
});

test('у каждого номера схемы есть название для окна', () => {
  for (const id of Object.keys(Figures.F)) {
    const pins = [...Figures.svg(id).matchAll(/data-pin="(\d+)"/g)].map(m => +m[1]);
    for (const v of pins) assert.ok(Figures.F[id].l[v] && Figures.F[id].l[v][0], `${id}: номер ${v + 1}`);
  }
});

test('формулы: каждая $…$ разбирается, на схемах и в подписях обычных формул нет', () => {
  const katex = require('../assets/katex/katex.min.js'), warn = console.warn; let n = 0; console.warn = () => {};
  const go = (id, o) => {
    if (typeof o !== 'string') { if (o && typeof o === 'object') for (const v of Object.values(o)) go(id, v); return; }
    const a = o.split('$'); assert.ok(a.length % 2, `${id}: непарный $: ${o}`);
    a.forEach((s, i) => { if (i % 2) { n++; assert.doesNotThrow(() => katex.renderToString(s, { strict: 'ignore' }), `${id}: ${s}`); } });
  };
  try {
    for (const c of D.courses) for (const q of c.q) go(`${c.id} ${q.n}`, q);
    /* одно правило для текстов (build.py), подписей схем и симуляций */
    const plain = RegExp(fs.readFileSync(path.join(dir, 'tools', 'build.py'), 'utf8').match(/^PLAIN=re\.compile\(r'(.*)'\)$/m)[1]), no = (id, t) => assert.ok(!plain.test(t.replace(/\$[^$]*\$/g, '$')), `${id}: формула без LaTeX: ${t}`);
    for (const t of ['vн = 5 м/ч', 'Дк=40', 'F = Q/v', '5·6 = 30', '10/2 = 5', '100 − 5 = 95', '(a + b)/c', 't₁', 'v ≥ 6', 'ΔT = 3', 'Σq', '4·√Ц', 'доход · 0,2']) assert.ok(plain.test(t), t);
    for (const t of ['O₃ = озон', 'Песок = 60 %', '80 мг/л = 80 г/м³', 'H₂SO₄', '2 × 6 м', '10–20 л/(с·м²)', 'до 60 Бк/кг']) assert.ok(!plain.test(t), t);
    for (const [k, S] of Object.entries(Sims)) if (S && S.fm) { assert.match(S.fm, /^\$/, k); for (const t of [S.t, S.fm, S.goal, S.why, ...S.p.map(x => x[0])]) if (t) { go(k, t); no(k, t); } }
    for (const [k, f] of Object.entries(Figures.F)) {
      go(k, f.l.map(x => x[0])); for (const x of f.l) no(k, x[0]);
      for (const x of f.s.matchAll(/<text[^>]*>([^<]*)/g)) { assert.ok(!x[1].includes('$'), `${k}: на схеме формула ставится через fx`); no(k, x[1]); }
    }
  } finally { console.warn = warn; }
  assert.ok(n > 2000, String(n));
});

test('снимок экрана: отступы под шапку Telegram переданы в картинку, иначе видимая часть съезжает', () => {
  const t = fs.readFileSync(path.join(dir, 'js', 'report.js'), 'utf8');
  assert.match(t, /\['--sat', '--sab'\]\.map\(k => k \+ ':' \+ getComputedStyle/);
});

test('Экзамен: служебный просмотр подключает те же файлы схем, что и приложение', () => {
  const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const list = f => read(f).match(/js\/(?:figures\d*|parts|ground|pipes|numbers)\.js/g);
  assert.deepEqual(list('all.html'), list('index.html'));
});
