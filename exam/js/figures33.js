/* Рисунки уроков «Эксплуатация систем водоснабжения»: поверхностные водозаборы */
(function (root) {
  const F = root.Figures, { W, L, T, G, A, dots, tx, c, b, rep, dash, sand, guy, sheet, build, fill, body, at, flats, rsv, gauge, flask, cyl, hall, pmp, tree, bags, crn, cal, clock, book, wrench, barge, vdim, fish, sun } = F.h;
  const CO = ['var(--gold)', 'var(--sup)', 'var(--waste)', 'var(--blue)', 'var(--dis)'];
  const ink = (d, i, w = 2.4) => `<path fill="none" stroke="${CO[i]}" stroke-width="${w}" stroke-linejoin="round" d="${d}"/>`;
  const reed = (x, y, n) => T(rep(n, i => `M${x + i * 6} ${y}V${y - 18 - i % 3 * 4}`)) + rep(n, i => `<rect x="${x + i * 6 - 1.4}" y="${y - 24 - i % 3 * 4}" width="2.8" height="7" rx="1.4" fill="var(--waste)"/>`);
  /* причал на сваях: y — верх настила, Y — дно */
  const pier = (x, y, w, Y) => L(rep(Math.floor(w / 30), i => `M${x + 10 + i * 30} ${y + 6}V${Y}M${x + 15 + i * 30} ${y + 6}V${Y}`)) + b(x, y, w, 6, 0);
  const ship = (x, y, s = 1) => at(x, y, s, body('M0 -16H128L116 6H10Z') + b(12, -42, 26, 26, 0) + b(18, -54, 14, 12, 0) + T('M16 -38h6v6h-6zM28 -38h6v6h-6z') + rep(3, i => b(46 + i * 24, -26, 20, 10, 0)) + L('M25 -54V-66'));
  const boat = (x, y, s = 1) => at(x, y, s, body('M0 -8H44L36 4H6Z') + T('M10 -8v6M22 -8v6'));
  /* полка с папками */
  const shelf = F.h.shelf;
  /* стол: верх столешницы на 26 выше пола */
  const desk = F.h.table26;
  const heron = (x, y, s = 1) => at(x, y, s, T('M-2 -16V0M3 -16V0') + body('M-12 -16Q-4 -28 8 -20L6 -36Q8 -44 14 -40L22 -38L13 -36Q13 -26 9 -17Q0 -12 -12 -16Z'));
  /* силос реагента */
  const bin = (x, y, s = 1) => at(x, y, s, L('M2 -24V0M26 -24V0') + body('M0 -66H28V-24L18 -8H10L0 -24Z') + T('M0 -58H28M0 -24H28M6 -66v-5h16v5'));
  /* снегоплавильная камера */
  const snw = (x, y, w, h) => body(`M${x} ${y}q${w * .1} -${h * .7} ${w * .3} -${h * .6}q${w * .12} -${h * .6} ${w * .32} -${h * .2}q${w * .24} -${h * .1} ${w * .38} ${h * .8}Z`);
  /* водолаз: y — дно */
  const div = (x, y, s = 1) => at(x, y, s, body('M-7 -22H7L9 0H2V-8H-2V0H-9Z') + body('M-7 -22L-15 -12L-12 -9L-6 -14M7 -22L15 -12L12 -9L6 -14') + c(0, -29, 8) + c(0, -29, 4.5) + b(-8, -3, 7, 3, 0) + b(1, -3, 7, 3, 0));
  /* ледовая плита с трубками холода */
  const ice = (x, y, w) => W(`M${x} ${y - 6}H${x + w}V${y}H${x}Z`) + L(`M${x} ${y - 6}H${x + w}M${x} ${y}H${x + w}`) + rep(Math.floor(w / 13), i => c(x + 7 + i * 13, y + 7, 3)) + L(`M${x} ${y + 14}H${x + w}`);
  /* сыроваренный котёл */
  const vat = F.h.vat;
  const dam = (x, y, h) => body(`M${x} ${y}V${y - h}H${x + 16}L${x + 16 + h * .6} ${y}Z`) + T(rep(4, i => `M${x + 5} ${y - 8 - i * h / 5}l8 -8`));
  /* банка консервов */
  const can = (x, y, w = 16, h = 20) => b(x, y - h, w, h, 1) + T(`M${x} ${y - h + 4}h${w}M${x} ${y - 4}h${w}`);
  const fl = (y = 114) => L(`M4 ${y}H336`);
  const sep = (...a) => T(a.map(x => `M${x} 20V122`).join(''));
  /* ведро с песком */
  const pail = (x, y, k = 1) => body(`M${x} ${y - 22}H${x + 24}L${x + 20} ${y}H${x + 4}Z`) + T(`M${x} ${y - 22}Q${x + 12} ${y - 42} ${x + 24} ${y - 22}`) + (k ? sand(`M${x + 1.5} ${y - 14}H${x + 22.5}L${x + 20} ${y - 1}H${x + 4}Z`) + L(`M${x + 1.5} ${y - 14}H${x + 22.5}`) : '');
  /* разрез берега: бровка a, подошва e, земля g, вода l, дно D */
  const bnk = (a, g, e, l, D) => { const s = a + (e - a) * (l - g) / (D - g); return G(`M0 ${g}H${a}L${e} ${D}H336V130H0Z`) + W(`M${s} ${l}H336V${D}H${e}Z`) + ink(`M${s} ${l}H336`, 1, 1.6) + L(`M0 ${g}H${a}L${e} ${D}H336`); };
  /* береговой колодец в разрезе; k — павильон сверху */
  const klz = (x, g, D, l, w = 44, k = 1) => fill(`M${x} ${g}h${w}V${D}h${-w}Z`) + W(`M${x + 2} ${l}h${w - 4}V${D - 1}h${4 - w}Z`) + ink(`M${x + 2} ${l}h${w - 4}`, 1, 1.5) + L(`M${x} ${g}V${D}h${w}V${g}H${x}M${x + w / 2} ${g}V${l - 2}`) + T(`M${x + w / 2 - 1.5} ${l}V${D}M${x + w / 2 + 1.5} ${l}V${D}` + rep(Math.floor((D - l) / 5), i => `M${x + w / 2 - 1.5} ${l + 3 + i * 5}h3`)) + (k ? b(x - 4, g - 20, w + 8, 20, 0) + body(`M${x - 8} ${g - 20}L${x + w / 2} ${g - 30}L${x + w + 8} ${g - 20}Z`) + T(`M${x + 4} ${g - 14}h10v7h-10zM${x + w - 14} ${g}v-13h9v13`) : '');
  /* оголовок-короб с решёткой */
  const gol = (x, y, s = 1) => at(x, y, s, body('M0 0L6 -26H44L50 0Z') + b(12, -21, 26, 13, 0) + L('M17 -21v13M22 -21v13M27 -21v13M32 -21v13') + T('M3 -4H47'));
  /* линия с водой */
  const lin = (x, X, y, h = 7) => fill(`M${x} ${y}H${X}V${y + h}H${x}Z`) + W(`M${x} ${y}H${X}V${y + h}H${x}Z`) + L(`M${x} ${y}H${X}M${x} ${y + h}H${X}`);
  /* решётка крупно: k 1 тина, 2 лёд, 3 прорыв, 4 песок */
  const grt = (x, y, w, h, k = 0) => b(x, y, w, h, 0) + b(x + 4, y + 4, w - 8, h - 8, 0) + L(rep(Math.floor((w - 12) / 8), i => { const X = x + 10 + i * 8, z = k === 3 && Math.abs(X - x - w / 2) < w / 5; return z ? `M${X} ${y + 4}V${y + h * .3}l3 5M${X} ${y + h - 4}V${y + h * .7}l-3 -5` : `M${X} ${y + 4}V${y + h - 4}`; })) + (k === 1 ? ink(rep(9, i => `M${x + 6 + i * 23 % (w - 22)} ${y + 12 + i * 17 % (h - 20)}q6 -7 12 0t8 3`), 2, 2.2) : k === 2 ? rep(26, i => `<path d="M${x + 7 + i * 19 % (w - 16)} ${y + 8 + i * 31 % (h - 18)}l5 2l-2 5l-5 -2z" fill="var(--fig-bg,var(--card))" stroke="currentColor" stroke-width=".8"/>`) : k === 4 ? sand(`M${x + 4} ${y + h - 4}V${y + h * .55}Q${x + w / 2} ${y + h * .4} ${x + w - 4} ${y + h * .6}V${y + h - 4}Z`) : '');
  /* водомерная рейка */
  const rei = (x, y, Y) => b(x, y, 8, Y - y, 0) + T(rep(Math.floor((Y - y) / 5), i => `M${x} ${y + 5 + i * 5}h${i % 2 ? 8 : 4}`));
  /* пряди водорослей у дна */
  const vdr = (x, y, n, h = 18) => ink(rep(n, i => `M${x + i * 7} ${y}q${i % 2 ? 5 : -5} -${h / 4} 0 -${h / 2}t0 -${h / 2 - i % 3 * 3}`), 2, 1.6);
  /* дрейссена */
  const msl = (x, y, s = 1) => at(x, y, s, body('M0 0Q2 -9 11 -8Q14 -2 9 1Q4 3 0 0Z') + T('M2 -1Q5 -6 10 -6M4 0Q8 -3 12 -4'));
  /* парусная яхта */
  const yht = (x, y, s = 1) => at(x, y, s, body('M0 -8H56L46 2H8Z') + L('M26 -8V-64') + body('M29 -62L52 -13H29Z') + body('M23 -56L6 -13H23Z') + T('M29 -30H44M29 -44H37M12 -28H23'));
  /* гребная лодка */
  const rwb = (x, y, s = 1) => at(x, y, s, body('M-6 -5H86L74 1H8Z') + rep(3, i => c(18 + i * 22, -19, 3.4) + L(`M${18 + i * 22} -15L${22 + i * 22} -6M${19 + i * 22} -12l9 3`) + T(`M${28 + i * 22} -10l-16 14l-5 -1`)));
  /* бутылочная печь фарфорового завода */
  const kln = (x, y, s = 1) => at(x, y, s, body('M0 0Q-4 -26 10 -46L14 -68H26L30 -46Q44 -26 40 0Z') + T('M1 -10H39M0 -20H40M4 -32H36M9 -44H31M13 -56H27') + b(14, -15, 12, 15, 5));
  /* кинокамера на треноге */
  const kin = (x, y, s = 1) => at(x, y, s, L('M14 -34L4 0M14 -34L24 0M14 -34V-4') + b(2, -50, 26, 16, 1) + c(8, -58, 7) + c(22, -58, 7) + c(8, -58, 2) + c(22, -58, 2) + body('M28 -46L38 -50V-34L28 -38Z'));
  /* ряды чайных кустов */
  const tea = (x, y, n) => rep(n, i => body(`M${x + i * 20} ${y}q-3 -11 4 -12q5 -5 10 0q7 1 4 12z`) + T(`M${x + 4 + i * 20} ${y - 5}l3 -3M${x + 10 + i * 20} ${y - 5}l3 -3`));
  /* дельфин */
  const dlf = (x, y, s = 1) => at(x, y, s, body('M0 0Q14 -16 34 -10Q46 -6 52 -14L56 -2Q50 0 46 -1Q30 8 8 4L-6 5Z') + body('M22 -12L30 -21L31 -11Z') + c(8, -2, 1));
  /* роликовый подшипник */
  const brn = (x, y, r) => c(x, y, r) + c(x, y, r * .78) + c(x, y, r * .42) + rep(8, i => c(x + r * .6 * Math.cos(i * .785), y + r * .6 * Math.sin(i * .785), r * .15)) + T(`M${x - r * .2} ${y}h${r * .4}M${x} ${y - r * .2}v${r * .4}`);
  /* льдина на воде */
  const flo = (x, y, w, h = 8) => body(`M${x} ${y - h * .4}L${x + w * .2} ${y - h}L${x + w * .8} ${y - h * .8}L${x + w} ${y - h * .2}L${x + w * .85} ${y + h * .6}L${x + w * .15} ${y + h * .5}Z`) + T(`M${x + w * .25} ${y - h * .4}h${w * .4}`);
  /* землесос: понтон с грунтозаборной трубой */
  const zem = (x, y, Y) => body(`M${x} ${y - 8}h74l-6 10h-62z`) + b(x + 34, y - 26, 26, 18, 0) + T(`M${x + 38} ${y - 22}h8v7h-8zM${x + 50} ${y - 22}h6v7h-6z`) + L(`M${x + 10} ${y - 8}V${y - 28}L${x - 16} ${y - 6}`) + ink(`M${x + 24} ${y - 8}L${x - 22} ${Y - 5}`, 2, 3.4) + body(`M${x - 30} ${Y}l4 -9h10l4 9z`);
  /* месяц и звёзды */
  const mun = (x, y, r = 9) => body(`M${x} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y}A${r * .8} ${r * .8} 0 0 1 ${x} ${y - r}Z`) + T(`M${x + 24} ${y - 6}v6M${x + 21} ${y - 3}h6M${x + 40} ${y + 6}v6M${x + 37} ${y + 9}h6`);
  /* настольный телефон */
  const tel = (x, y, s = 1) => at(x, y, s, body('M2 0L6 -14H28L32 0Z') + c(17, -7, 4.5) + body('M0 -14Q0 -22 8 -22H26Q34 -22 34 -14H27V-17H7V-14Z'));
  /* плавучая запань */
  const zap = (x, y, n) => rep(n, i => b(x + i * 16, y - 4, 13, 8, 3)) + T(`M${x - 3} ${y}H${x + n * 16}`);
  /* варочный котёл и трубы целлюлозного комбината */
  const cel = (x, y, s = 1) => at(x, y, s, b(0, -40, 60, 40, 0) + body('M66 0V-54Q74 -66 82 -54V0Z') + b(10, -74, 9, 34, 0) + b(28, -84, 9, 44, 0) + T('M0 -30H60M66 -44H82M66 -30H82M66 -16H82M10 -66h9M28 -76h9') + L('M60 -20H66') + rep(3, i => b(6 + i * 18, -24, 11, 10, 0)));
  /* россыпь n точек в прямоугольнике, без видимых рядов */
  const sct = (n, x, y, w, h, r = 1.7) => { const f = k => { const v = Math.sin(k) * 43758.5; return v - Math.floor(v); }; return dots(Array.from({ length: n }, (_, i) => [+(x + w * f(i * 12.9 + 1)).toFixed(1), +(y + h * f(i * 78.2 + 3)).toFixed(1)]), r); };
  /* плёночная теплица */
  const tpl = (x, y, s = 1) => at(x, y, s, body('M0 0V-18Q30 -46 60 -18V0Z') + T('M15 0V-29M30 0V-32M45 0V-29M0 -18H60') + b(22, -14, 16, 14, 0));
  Object.assign(F.V, {
  });
})(window);
