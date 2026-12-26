/* Номера предметов на рисунках уроков: один жёлтый круг для всех, как на схемах вопросов (.fno в app.css).
   Подключается после всех файлов рисунков. Номера осей, строк документа, ячеек таблицы и дней сюда не входят: список PLAIN.
   SHIFT: сдвиг круга [dx, dy] для всех номеров рисунка или по номеру предмета, если круг задевает соседей. */
(function (root) {
  const V = root.Figures.V;
  const PLAIN = new Set('dvagraf okna lesenka l4f l7f l10e l16e l19t8 l24b l35d l36b p1b p1d p1t3 p1t4 p1t7 p2b p2d p3b p4c p4e p4t6 z44d'.split(' '));
  const SHIFT = {
    l19c: [-16, 0], l36c: [0, -4], l25b: { 5: [0, 1] }, l1c: { 5: [-17, 0] },
    zv1b: { 3: [1, 12] }, zv14f: { 1: [0, 16], 2: [0, 16], 3: [0, 16] }, zv15b: { 3: [4, 0], 4: [4, 0] }, zv5c: [0, -98], zv6b: [-5, -4], zv22b: { 3: [0, -14], 4: [-4, -9] }, zv23d: [0, -104],
    zv8e: { 1: [-3.5, -6] }, zv27b: { 1: [-4, 0], 3: [5, 0] }, zv26e: { 1: [51, 30] }, zv10f: [0, -3.5], zv28e: { 1: [0, -4], 2: [0, -8] }, zv31b: { 3: [4, 0], 4: [0, -1.5] },
    zw7b: { 1: [0, -76], 2: [-18, -90], 3: [24, -85] }, zw7t5: { 1: [0, -90], 2: [0, -82], 3: [24, -84] }, zw8b: { 1: [0, -79], 2: [0, -91], 3: [0, -85], 4: [0, -85] }
  };
  const r2 = v => +v.toFixed(2), no = (x, y, n) => `<g class="fno"><circle cx="${r2(x)}" cy="${r2(y)}" r="8.5"/><text x="${r2(x)}" y="${r2(y + 3.8)}">${n}</text></g>`;
  const num = (id, s) => {
    const out = [], put = (x, y, n) => { const m = SHIFT[id] || 0, d = Array.isArray(m) ? m : m[n] || [0, 0]; out.push(no(x + d[0], y + d[1], n)); return ''; };
    /* круг нарисован вместе с номером */
    s = s.replace(/<circle class="fbody" cx="([-\d.]+)" cy="([-\d.]+)" r="(?:[7-9]|1[01])(?:\.\d+)?"\/><text class="fx fnum"[^>]*>(\d{1,2})<\/text>/g, (m, x, y, n) => put(+x, +y, n));
    if (PLAIN.has(id)) return s + out.join('');
    /* номер без круга: только если на рисунке есть и 1, и 2 */
    const re = /<text class="fx fnum" x="([-\d.]+)" y="([-\d.]+)"(?: text-anchor="(\w+)")?(?: style="font-size:([\d.]+)px")?>(\d)<\/text>/g, all = [...s.matchAll(re)].map(m => m[5]);
    if (all.includes('1') && all.includes('2')) s = s.replace(re, (m, x, y, a, z, n) => put(+x + (a === 'middle' ? 0 : a === 'end' ? -4 : 4), y - (z ? z * .36 : 5), n));
    return s + out.join('');
  };
  for (const id in V) V[id][1] = num(id, V[id][1]);
  root.Figures.PLAIN_NUM = PLAIN;
})(typeof window !== 'undefined' ? window : globalThis);
