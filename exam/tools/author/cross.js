/* Труба не идёт через ферму крыши и не закрывает насос с двигателем, насос и фильтр помещаются между стенами и под фермой, угол трубы нарисован одним контуром. Запуск: node exam/tools/author/cross.js
   Видит общие детали hall, pmp, vess, blo, tube и brk, поставленные прямо в сцену; вложенные в at() и ob() нужно смотреть глазами. */
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..', '..');
/* прямые отрезки трубы */
const segs = d => { const o = []; let x = 0, y = 0; const go = (X, Y) => { o.push([x, y, X, Y]); x = X; y = Y; };
  for (const [, k, s] of d.matchAll(/([MLHVlhv])([^A-Za-z]*)/g)) { const v = (s.match(/-?[\d.]+/g) || []).map(Number);
    if (/[HhVv]/.test(k)) v.forEach(a => k === 'H' ? go(a, y) : k === 'V' ? go(x, a) : k === 'h' ? go(x + a, y) : go(x, y + a));
    else for (let i = 0; i + 1 < v.length; i += 2) if (k === 'M' && !i) { x = v[0]; y = v[1]; } else k === 'l' ? go(x + v[i], y + v[i + 1]) : go(v[i], v[i + 1]); }
  return o; };
const hit = ([a, b, c, d], r, [x, y, X, Y]) => { const h = b === d ? r : 0, w = a === c ? r : 0; return Math.min(Math.max(a, c) + w, X) - Math.max(Math.min(a, c) - w, x) > 1 && Math.min(Math.max(b, d) + h, Y) - Math.max(Math.min(b, d) - h, y) > 1; };
const BOX = { hall: (x, y, w, h = 50) => ['ферма', [x - 7, y - h - 10, x + w + 7, y - h + .8]], pmp: (x, y, s = 1) => ['насос', [x + 3 * s, y - 29 * s, x + 60 * s, y - 1]], blo: (x, y, s = 1) => ['двигатель', [x + 39 * s, y - 37 * s, x + 69 * s, y - 1]] };
/* оборудование целиком: края вместе с патрубками */
const FULL = { pmp: (x, y, s = 1) => ['насос', x - 6 * s, y - 44 * s, x + 62 * s], vess: (x, y, s = 1) => ['фильтр', x - 32 * s, y - 69 * s, x + 29 * s] };
/* концы трубы и разрыва: точка и направление внутрь */
const ends = (n, a) => { if (n === 'brk') return [[a[0], a[2], 1, 0]]; const o = []; for (const d of a[0].split(/(?=M)/)) { const s = segs(d), dir = ([x, y, X, Y]) => { const l = Math.hypot(X - x, Y - y) || 1; return [(X - x) / l, (Y - y) / l]; }; if (s.length) o.push([s[0][0], s[0][1], ...dir(s[0])], [s[s.length - 1][2], s[s.length - 1][3], ...dir(s[s.length - 1])]); } return o; };
module.exports = () => {
  const box = { window: {} }, bad = [];
  for (const m of fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/js\/(pictos|figures\d*|parts)\.js/g)) {
    vm.runInNewContext(fs.readFileSync(path.join(dir, 'js', m[1] + '.js'), 'utf8'), box);
    if (m[1] === 'parts') { const h = box.window.Figures.h; for (const n of ['tube', 'brk', 'vess', ...Object.keys(BOX)]) { const f = h[n]; h[n] = (...a) => f(...a) + `<!--${n}|${JSON.stringify(a)}-->`; } }
  }
  const V = box.window.Figures.V;
  for (const k in V) {
    const c = [...V[k][1].matchAll(/<!--(\w+)\|(.*?)-->/g)].map(m => [m[1], JSON.parse(m[2])]), b = c.filter(x => BOX[x[0]]).map(x => BOX[x[0]](...x[1]));
    for (const [n, a] of c) if (n === 'tube') for (const s of segs(a[0])) for (const [t, z] of b) if (hit(s, (a[1] || 7) / 2, z)) bad.push(`${k}: ${t}`);
    for (const [n, a] of c) if (n === 'hall') for (const [m, z] of c) if (FULL[m]) {
      const [t, l, u, r] = FULL[m](...z), [x, y, w, h = 50] = a, mid = (l + r) / 2;
      if (mid > x && mid < x + w && Math.abs(z[1] - y) < 8 && (l < x + 3 || r > x + w - 3 || u < y - h + 1)) bad.push(`${k}: ${t} не помещается в здание`);
    }
    const e = c.filter(x => x[0] === 'tube' || x[0] === 'brk').map(([n, a]) => ends(n, a).map(p => [...p, n === 'brk' ? a[3] || 7 : a[1] || 7]));
    e.forEach((A, i) => e.slice(i + 1).forEach(B => A.forEach(p => B.forEach(q => { if (Math.abs(p[2] * q[2] + p[3] * q[3]) < .9 && Math.hypot(p[0] - q[0], p[1] - q[1]) <= Math.max(p[4], q[4]) * .75) bad.push(`${k}: угол трубы из двух кусков`); }))));
  }
  return [...new Set(bad)];
};
if (require.main === module) { const b = module.exports(); console.log(b.join('\n') || 'Пересечений: 0'); process.exitCode = b.length ? 1 : 0; }
