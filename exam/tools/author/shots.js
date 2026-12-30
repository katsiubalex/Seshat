/* Снимки и проверка рисунков. Нужны playwright-core и Chromium: в самом проекте их нет, ставятся рядом (npm i playwright-core; npx playwright-core install chromium).
   node exam/tools/author/shots.js geo                       надписи, которые задевают друг друга или край рисунка
   node exam/tools/author/shots.js sheet zx1a,zx1b out.png   выбранные рисунки одним листом; вместо списка можно начало имени: zx1
   node exam/tools/author/shots.js over evv 2.13 out.png     вопрос и все экраны урока
   node exam/tools/author/shots.js key out.png               словарь сточных вод: вода, осадки, зоны, биогаз, мини-схема
   node exam/tools/author/shots.js key out.png h59           карта города для «Региональных вопросов»
   Ключ --light: светлая тема. */
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), root = path.join(__dirname, '..', '..', '..');
const light = process.argv.includes('--light'), [cmd, ...a] = process.argv.slice(2).filter(x => x !== '--light');
if (!{ geo: 1, key: a[0], sheet: a[1], over: a[2] }[cmd]) { console.error(fs.readFileSync(__filename, 'utf8').split('*/')[0].slice(3)); process.exit(1); }
let pw; for (const p of ['playwright-core', path.join(os.homedir(), 'node_modules', 'playwright-core')]) try { pw = pw || require(p); } catch { /* ищем дальше */ }
if (!pw) { console.error('Не найден playwright-core'); process.exit(1); }
const chrome = () => {
  const d = path.join(os.homedir(), '.cache', 'ms-playwright');
  const l = [pw.chromium.executablePath(), ...(fs.existsSync(d) ? fs.readdirSync(d) : []).filter(x => /^chromium-/.test(x)).flatMap(x => ['chrome-linux64', 'chrome-linux'].map(y => path.join(d, x, y, 'chrome')))];
  return l.find(x => x && fs.existsSync(x));
};
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  let f = path.normalize(path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const geo = async () => {
  const o = [], d = document.createElement('div'); d.style.width = '340px'; document.body.append(d); await document.fonts.ready;
  for (const id of [...Object.keys(Figures.F), ...Object.keys(Figures.V)]) {
    d.innerHTML = Figures.V[id] ? Figures.pic(id) : Figures.svg(id); await document.fonts.ready;
    const s = d.querySelector('svg'), H = s.viewBox.baseVal.height, R = s.getBoundingClientRect();
    const bb = e => { const q = e.getBoundingClientRect(); return { t: e.textContent, x: q.x - R.x, y: q.y - R.y + 2, w: q.width, h: q.height - 4 }; };
    const all = [...[...s.querySelectorAll('text.fx')].map(bb), ...[...s.querySelectorAll('.pin circle')].map((e, i) => ({ ...bb(e), t: '№' + (i + 1) }))];
    const hit = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1.5;
    all.forEach((a, i) => { if (a.x < -.5 || a.y < -1 || a.x + a.w > 340.5 || a.y + a.h > H + 1) o.push(id + ': за краем ' + a.t); for (const b of all.slice(i + 1)) if (hit(a, b)) o.push(`${id}: ${a.t} × ${b.t}`); });
  }
  return o;
};
const sheet = pat => {
  const l = pat.includes(',') ? pat.split(',') : [...Object.keys(Figures.V), ...Object.keys(Figures.F)].filter(k => k === pat || k.startsWith(pat));
  document.body.innerHTML = '<div id="z" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:8px;background:var(--bg)">' + l.map(i => `<div style="background:var(--sf);padding:6px"><b style="font-size:11px">${i}</b>${Figures.V[i] ? Figures.pic(i) : Figures.svg(i)}</div>`).join('') + '</div>';
  return [l.length, document.querySelector('#z').scrollHeight];
};
const keys = v => {
  document.body.innerHTML = '<div id="z" style="display:grid;grid-template-columns:repeat(2,380px);gap:10px;padding:10px;width:max-content;background:var(--bg)">' + Object.values(Figures[v].key).map(([n, h, s]) => `<div style="background:var(--sf);padding:10px 20px"><b style="font-size:14px">${n}</b><svg viewBox="0 0 340 ${h}" width="340" height="${h}" style="display:block;margin-top:8px">${s}</svg></div>`).join('') + '</div>';
  return document.querySelector('#z').scrollHeight;
};
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/exam/`;
  const b = await pw.chromium.launch({ executablePath: chrome() });
  try {
    const p = await b.newPage({ deviceScaleFactor: cmd === 'key' ? 2 : 1, viewport: cmd === 'over' ? { width: 2300, height: 1700 } : { width: 1500, height: 900 }, colorScheme: light ? 'light' : 'dark' });
    p.on('pageerror', e => { process.exitCode = 1; console.log('ошибка страницы:', e.message); });
    if (cmd === 'over') {
      await p.goto(`${url}all.html?c=${a[0]}&q=${encodeURIComponent(a[1])}`); await p.waitForTimeout(3000); await p.screenshot({ path: a[2] });
    } else {
      await p.goto(url + (cmd === 'key' ? (a[1] ? '?c=rvv' : '?c=osv') : '?c=osp')); await p.waitForFunction(() => window.Figures && Figures.V);
      if (cmd === 'geo') { const r = await p.evaluate(geo); console.log('Наложений: ' + r.length); r.forEach(x => console.log(x)); if (r.length) process.exitCode = 1; }
      else if (cmd === 'key') { const h = await p.evaluate(keys, a[1] || 'h45'); await p.setViewportSize({ width: 790, height: h }); await p.screenshot({ path: a[0] }); }
      else { const [n, h] = await p.evaluate(sheet, a[0]); if (!n) throw Error('Нет таких рисунков: ' + a[0]); await p.setViewportSize({ width: 1500, height: Math.min(h, 16000) }); await p.screenshot({ path: a[1] }); console.log('Рисунков: ' + n); }
    }
  } finally { await b.close(); srv.close(); }
})().catch(e => { console.error(e.message); srv.close(); process.exitCode = 1; });
