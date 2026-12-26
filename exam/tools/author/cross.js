/* Труба не идёт через ферму крыши и не закрывает насос с двигателем. Запуск: node exam/tools/author/cross.js
   Видит общие детали hall, pmp, blo и tube, поставленные прямо в сцену; вложенные в at() и ob() нужно смотреть глазами. */
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..', '..');
/* прямые отрезки трубы */
const segs = d => { const o = []; let x = 0, y = 0; const go = (X, Y) => { o.push([x, y, X, Y]); x = X; y = Y; };
  for (const [, k, s] of d.matchAll(/([MLHVlhv])([^A-Za-z]*)/g)) { const v = (s.match(/-?[\d.]+/g) || []).map(Number);
    if (/[HhVv]/.test(k)) v.forEach(a => k === 'H' ? go(a, y) : k === 'V' ? go(x, a) : k === 'h' ? go(x + a, y) : go(x, y + a));
    else for (let i = 0; i + 1 < v.length; i += 2) if (k === 'M' && !i) { x = v[0]; y = v[1]; } else k === 'l' ? go(x + v[i], y + v[i + 1]) : go(v[i], v[i + 1]); }
  return o; };
const hit = ([a, b, c, d], r, [x, y, X, Y]) => { const h = b === d ? r : 0, w = a === c ? r : 0; return Math.min(Math.max(a, c) + w, X) - Math.max(Math.min(a, c) - w, x) > 1 && Math.min(Math.max(b, d) + h, Y) - Math.max(Math.min(b, d) - h, y) > 1; };
const BOX = { hall: (x, y, w, h = 50) => ['ферма', [x - 7, y - h - 10, x + w + 7, y - h + .8]], pmp: (x, y, s = 1) => ['насос', [x + 3 * s, y - 29 * s, x + 60 * s, y - 1]], blo: (x, y, s = 1) => ['двигатель', [x + 39 * s, y - 37 * s, x + 69 * s, y - 1]] };
module.exports = () => {
  const box = { window: {} }, bad = [];
  for (const m of fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/js\/(pictos|figures\d*|parts)\.js/g)) {
    vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', m[1] + '.js'), 'utf8'), box);
    if (m[1] === 'parts') { const h = box.window.Figures.h; for (const n of ['tube', ...Object.keys(BOX)]) { const f = h[n]; h[n] = (...a) => f(...a) + `<!--${n}|${JSON.stringify(a)}-->`; } }
  }
  const V = box.window.Figures.V;
  for (const k in V) {
    const c = [...V[k][1].matchAll(/<!--(\w+)\|(.*?)-->/g)].map(m => [m[1], JSON.parse(m[2])]), b = c.filter(x => BOX[x[0]]).map(x => BOX[x[0]](...x[1]));
    for (const [n, a] of c) if (n === 'tube') for (const s of segs(a[0])) for (const [t, z] of b) if (hit(s, (a[1] || 7) / 2, z)) bad.push(`${k}: ${t}`);
  }
  return [...new Set(bad)];
};
if (require.main === module) { const b = module.exports(); console.log(b.join('\n') || 'Пересечений: 0'); process.exitCode = b.length ? 1 : 0; }
