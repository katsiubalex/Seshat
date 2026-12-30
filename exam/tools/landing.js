/* Данные страницы бота bot/: темы, разделы и пример задания из курсов приложения.
   Запуск: node exam/tools/landing.js. Проверка без записи: node exam/tools/landing.js --check */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const dir = path.join(__dirname, '..'), out = path.join(dir, '..', 'bot', 'topics.js'), box = { window: {} };
for (const f of ['data', 'pictos', 'figures', 'figures2', 'figures3', 'figures4', 'figures5', 'figures6', 'figures7', 'figures8', 'figures9', 'parts', 'figures10', 'figures11', 'figures12', 'figures13', 'figures14', 'figures15', 'figures16', 'figures17', 'figures18', 'figures19', 'figures20', 'figures21', 'figures22', 'figures23', 'figures24', 'figures25', 'figures26', 'figures27', 'figures28', 'figures29', 'figures30', 'figures31', 'figures32', 'figures33', 'figures34', 'figures35', 'figures36', 'figures37', 'figures38', 'figures40', 'figures41', 'figures42', 'figures43', 'figures44', 'figures45', 'figures46', 'figures47', 'figures48', 'figures49', 'figures50', 'figures51', 'figures52', 'figures53', 'figures54', 'figures55', 'figures56', 'figures57', 'figures58', 'figures59', 'figures60', 'figures61', 'figures62', 'figures63', 'figures64', 'figures65', 'figures66', 'ground', 'pipes', 'numbers']) vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), box);
const { SESHAT_EXAM: D, Pictos, Figures } = box.window;
/* курс: [схема, номер верной подписи, место верного ответа] */
const DEMO = { opv: ['p125', 5, 2], osv: ['s122', 1, 0], evv: ['v31', 2, 1], rvv: ['r8c', 3, 3], eco: ['e41', 3, 1], osp: ['os39', 3, 2] };
const topics = D.courses.map(c => {
  const [g, i, at] = DEMO[c.id], f = Figures.F[g], q = c.q.find(q => q.g.includes(g));
  const o = f.l.filter((_, j) => j !== i).slice(0, 3).map(x => x[0]); o.splice(at, 0, f.l[i][0]);
  return { id: c.id, k: c.k, t: c.t, n: c.q.length, m: c.st, i: Pictos.glyph(c.g || Pictos.G[c.id]), u: c.u.map(u => u.t), d: { t: f.t, svg: Figures.svg(g, { only: i }), o, a: at, q: q.t } };
});
const js = '/* Собрано exam/tools/landing.js, руками не править. */\nwindow.BOT_TOPICS = ' + JSON.stringify(topics) + ';\n';
if (process.argv.includes('--check')) { if (fs.readFileSync(out, 'utf8') !== js) { console.error('bot/topics.js устарел: node exam/tools/landing.js'); process.exit(1); } }
else fs.writeFileSync(out, js);
