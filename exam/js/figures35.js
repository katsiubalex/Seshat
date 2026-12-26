/* Насосные станции и резервуары: уроки 1.10–1.12, 1.24, 1.25, 1.28, 1.30, 1.31 */
(function (root) {
  const F = root.Figures, { W, L, T, G, A, dots, tx, c, b, rep, dash, sand, guy, sheet, build, fill, body, at, lorry, flats, gauge, tree, flame, vlv, rail, crn, cal, clock, book, wrench, tower, vdim, hyd, sun } = F.h;
  const CO = ['var(--gold)', 'var(--sup)', 'var(--waste)', 'var(--blue)', 'var(--dis)'];
  const ink = (d, i, w = 2.4) => `<path fill="none" stroke="${CO[i]}" stroke-width="${w}" stroke-linejoin="round" d="${d}"/>`;
  const boat = (x, y, s = 1) => at(x, y, s, body('M0 -8H44L36 4H6Z') + T('M10 -8v6M22 -8v6'));
  /* стол: верх столешницы на 26 выше пола */
  const desk = F.h.table26;
  /* обсерватория */
  const obs = (x, y, s = 1) => at(x, y, s, b(-26, -26, 52, 26, 0) + body('M-24 -26A24 24 0 0 1 24 -26Z') + L('M4 -26L10 -48M11 -26L18 -42') + body('M6 -34L22 -56L27 -52L11 -31Z') + b(-6, -16, 12, 16, 0));
  const calcu = (x, y) => b(x, y - 34, 24, 34, 2) + b(x + 3, y - 31, 18, 7, 1) + T(rep(3, j => rep(3, i => `M${x + 4 + i * 6} ${y - 19 + j * 6}h4`)));
  const palm = (x, y, s = 1) => at(x, y, s, L('M0 0Q4 -22 0 -40M0 -40Q-12 -50 -20 -38M0 -40Q12 -52 20 -38M0 -40Q-8 -56 -16 -54M0 -40Q8 -58 17 -54') + T('M-1 -8h4M0 -16h4M0 -24h4M-1 -32h4'));
  /* снегоплавильная камера */
  const snw = (x, y, w, h) => body(`M${x} ${y}q${w * .1} -${h * .7} ${w * .3} -${h * .6}q${w * .12} -${h * .6} ${w * .32} -${h * .2}q${w * .24} -${h * .1} ${w * .38} ${h * .8}Z`);
  /* счётчик воды */
  const mtr = (x, y, s = 1) => at(x, y, s, L('M-30 -5V5M30 -5V5') + b(-30, -5, 60, 10, 1) + c(0, -6, 17) + c(0, -6, 13) + T('M-8 -10H8M-8 -10v5H8v-5M-3 -10v5M3 -10v5') + L('M0 0L5 3'));
  const fl = (y = 114) => L(`M4 ${y}H336`);
  const sep = (...a) => T(a.map(x => `M${x} 20V122`).join(''));
  /* ограда */
  const fen = (x, y, w, h = 16) => L(rep(Math.floor(w / 14) + 1, i => `M${x + i * 14} ${y}v-${h}`)) + T(`M${x} ${y - h + 3}h${Math.floor(w / 14) * 14}M${x} ${y - h / 2}h${Math.floor(w / 14) * 14}M${x} ${y - 3}h${Math.floor(w / 14) * 14}`);
  /* линия с водой */
  const lin = (x, X, y, h = 7) => fill(`M${x} ${y}H${X}V${y + h}H${x}Z`) + W(`M${x} ${y}H${X}V${y + h}H${x}Z`) + L(`M${x} ${y}H${X}M${x} ${y + h}H${X}`);
  /* водомерная рейка */
  const rei = (x, y, Y) => b(x, y, 8, Y - y, 0) + T(rep(Math.floor((Y - y) / 5), i => `M${x} ${y + 5 + i * 5}h${i % 2 ? 8 : 4}`));
  /* кинокамера на треноге */
  const kin = (x, y, s = 1) => at(x, y, s, L('M14 -34L4 0M14 -34L24 0M14 -34V-4') + b(2, -50, 26, 16, 1) + c(8, -58, 7) + c(22, -58, 7) + c(8, -58, 2) + c(22, -58, 2) + body('M28 -46L38 -50V-34L28 -38Z'));
  /* месяц и звёзды */
  const mun = (x, y, r = 9) => body(`M${x} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y}A${r * .8} ${r * .8} 0 0 1 ${x} ${y - r}Z`) + T(`M${x + 24} ${y - 6}v6M${x + 21} ${y - 3}h6M${x + 40} ${y + 6}v6M${x + 37} ${y + 9}h6`);
  /* настольный телефон */
  const tel = (x, y, s = 1) => at(x, y, s, body('M2 0L6 -14H28L32 0Z') + c(17, -7, 4.5) + body('M0 -14Q0 -22 8 -22H26Q34 -22 34 -14H27V-17H7V-14Z'));
  /* россыпь n точек в прямоугольнике, без видимых рядов */
  const sct = (n, x, y, w, h, r = 1.7) => { const f = k => { const v = Math.sin(k) * 43758.5; return v - Math.floor(v); }; return dots(Array.from({ length: n }, (_, i) => [+(x + w * f(i * 12.9 + 1)).toFixed(1), +(y + h * f(i * 78.2 + 3)).toFixed(1)]), r); };
  /* грунт от отметки g до низа */
  const grd = (g, a = 0, z = 336) => G(`M${a} ${g}H${z}V130H${a}Z`) + L(`M${a} ${g}H${z}`);
  /* смотровой колодец: g — земля, D — дно; k — уровень воды */
  const kol = (x, g, D, k = 0, w = 26) => fill(`M${x - 7} ${g}V${g + 10}H${x - w / 2}V${D}H${x + w / 2}V${g + 10}H${x + 7}V${g}Z`) + (k ? W(`M${x - w / 2 + 1} ${Math.max(k, g + 11)}h${w - 2}V${D - 1}h${2 - w}Z`) + ink(`M${x - w / 2 + 1} ${Math.max(k, g + 11)}h${w - 2}`, 1, 1.5) : '') + L(`M${x - 7} ${g}V${g + 10}H${x - w / 2}V${D}H${x + w / 2}V${g + 10}H${x + 7}V${g}`) + b(x - 10, g - 3, 20, 4, 0);
  /* суточный график расхода: оси и линия */
  const day = (x, y, w, h, p) => L(`M${x} ${y - h}V${y}H${x + w}`) + ink('M' + p.map((v, i) => `${(x + i * w / (p.length - 1)).toFixed(1)} ${(y - h * v).toFixed(1)}`).join('L'), 1, 2);
  /* театр с колоннами */
  const tea2 = (x, y, s = 1) => at(x, y, s, b(0, -34, 70, 34, 0) + body('M-4 -34L35 -52L74 -34Z') + L(rep(6, i => `M${8 + i * 11} -32V-4`)) + T('M0 -4H70M-3 0H73M28 -39h14') + c(35, -42, 3));
  /* профиль трассы в гору: грунт и труба над ним */
  const hil = d => G(`${d}V130H0Z`) + L(d);
  const lin2 = (x, X, y, h = 12) => fill(`M${x} ${y}H${X}V${y + h}H${x}Z`) + L(`M${x} ${y}H${X}M${x} ${y + h}H${X}`) + `<path d="M${x} ${y + h - 4}H${X}v3H${x}Z" fill="var(--waste)" opacity=".3"/>` + ink(`M${x} ${y + h - 4}H${X}`, 2, 1.4);
  /* резервуар в разрезе: x,y верх стен, W ширина, H глубина, l уровень воды (y), k — земля сверху */
  const rez = (x, y, W0, H, l = 0) => fill(`M${x} ${y}H${x + W0}V${y + H}H${x}Z`) + (l ? W(`M${x + 1} ${l}H${x + W0 - 1}V${y + H - 1}H${x + 1}Z`) + ink(`M${x + 1} ${l}H${x + W0 - 1}`, 1, 1.6) : '') + L(`M${x} ${y}H${x + W0}V${y + H}H${x}Z`) + T(`M${x - 4} ${y - 4}H${x + W0 + 4}V${y + H + 4}H${x - 4}Z`);
  /* колонны резервуара */
  const kls = (x, y, Y, n, d) => rep(n, i => b(x + i * d, y + 4, 6, Y - y - 4, 0) + body(`M${x - 4 + i * d} ${y}h14l-4 6h-6z`));
  /* люк-лаз с крышкой */
  const luk = (x, y, k = 0) => b(x - 9, y - 12, 18, 12, 0) + (k ? L(`M${x - 9} ${y - 12}l-10 -14`) : L(`M${x - 12} ${y - 13}H${x + 12}`) + c(x + 9, y - 9, 1.8));
  /* вентиляционная труба с грибком */
  const vnk = (x, y, h = 26) => L(`M${x - 3} ${y}V${y - h}M${x + 3} ${y}V${y - h}`) + body(`M${x - 9} ${y - h}Q${x} ${y - h - 10} ${x + 9} ${y - h}Z`) + T(`M${x - 6} ${y - h + 2}v5M${x + 6} ${y - h + 2}v5`);
  /* насосная камера: насос с электродвигателем на раме, k — подсветка подшипника */
  const agr = (x, y, s = 1, k = 0) => at(x, y, s, b(0, -5, 92, 5, 0) + c(20, -22, 15) + c(20, -22, 5) + b(12, -46, 14, 12, 0) + L('M9 -46H29') + b(35, -26, 10, 8, 0) + b(45, -29, 7, 14, 0) + b(54, -34, 34, 26, 3) + T(rep(6, i => `M${58 + i * 5} -33V-9`)) + b(64, -40, 14, 6, 1) + (k ? `<circle cx="40" cy="-22" r="7" fill="none" stroke="var(--gold)" stroke-width="2.4"/>` : ''));
  /* всасывающая труба от насоса вниз к воде: x,y ось, X,Y низ; k приёмный клапан */
  const vsa = (x, y, X, Y, k = 1) => L(`M${x} ${y - 4}H${X - 4}V${Y}M${x} ${y + 4}H${X + 4}V${Y}`) + (k ? b(X - 8, Y, 16, 8, 1) + T(`M${X - 5} ${Y + 8}v6M${X} ${Y + 8}v6M${X + 5} ${Y + 8}v6M${X - 7} ${Y + 14}h14`) : '');
  /* щит с приборами */
  const pri = (x, y, w, h, n) => b(x, y, w, h, 1) + rep(n, i => c(x + w * (i + .5) / n, y + h * .38, Math.min(w / n, h) * .28) + L(`M${x + w * (i + .5) / n} ${y + h * .38}l${[5, -4, 0, 6, 3][i % 5]} ${[-5, -5, -7, 0, -6][i % 5]}`)) + T(`M${x + 6} ${y + h * .78}H${x + w - 6}`);
  /* туман: случайные мелкие капли */
  const tmn = (x, y, w, h, n) => `<g fill="var(--blue)" opacity=".8">` + rep(n, i => `<circle cx="${(x + (i * 61.8 + i * i * 3.7) % w).toFixed(1)}" cy="${(y + (i * 38.2 + i * i * 2.3) % h).toFixed(1)}" r="1.1"/>`) + '</g>';
  /* генератор аэрозоля */
  const gae = (x, y, s = 1) => at(x, y, s, b(0, -30, 26, 26, 3) + c(5, -2, 3) + c(21, -2, 3) + T('M4 -22H22M4 -16H16') + body('M26 -26L40 -31V-15L26 -20Z') + L('M6 -30V-38H18V-30'));
  /* человек-ростом бак с раствором и ручным насосом */
  const bch = (x, y, s = 1) => at(x, y, s, body('M0 -18H26L23 0H3Z') + W('M1 -13H25L23 -1H3Z') + ink('M1 -13H25', 1, 1.4));
  /* сапоги */
  const sap = (x, y, s = 1) => at(x, y, s, body('M0 -26H10V-8L20 -4V0H0Z') + body('M16 -26H26V-8L36 -4V0H16Z') + T('M0 -4H20M16 -4H36M0 -22H10M16 -22H26'));
  /* щётка на ручке */
  const sch = (x, y, s = 1) => at(x, y, s, L('M9 -8L26 -52') + b(0, -8, 18, 4, 0) + T('M2 -4v5M5 -4v5M8 -4v5M11 -4v5M14 -4v5M16 -4v5'));
  /* противогаз */
  const pgz = (x, y, s = 1) => at(x, y, s, body('M0 -30Q12 -42 24 -30V-14Q12 -4 0 -14Z') + c(7, -25, 4.6) + c(17, -25, 4.6) + b(7, -14, 10, 10, 2) + T('M8 -11h8M8 -8h8M0 -28l-6 -4M24 -28l6 -4'));
  /* брандспойт: струя в стену */
  const stw = (x, y, X, Y) => L(`M${x - 10} ${y + 4}L${x} ${y}`) + ink(`M${x} ${y}Q${(x + X) / 2} ${Math.min(y, Y) - 6} ${X} ${Y}M${x} ${y}Q${(x + X) / 2} ${Math.min(y, Y)} ${X} ${Y + 8}M${x} ${y}Q${(x + X) / 2} ${Math.min(y, Y) - 12} ${X} ${Y - 8}`, 1, 1.5);
  /* пробирка с крышкой; k уровень 0..1 */
  const prb = (x, y, k = 1) => b(x, y - 34, 12, 34, 5) + W(`M${x + 1} ${y - 24}h10v18q-5 6 -10 0z`) + b(x - 1, y - 38, 14, 6, 1) + (k ? '' : `<circle cx="${x + 5}" cy="${y - 12}" r="1.6" fill="var(--gold)"/><circle cx="${x + 8}" cy="${y - 18}" r="1.6" fill="var(--gold)"/><circle cx="${x + 4}" cy="${y - 20}" r="1.6" fill="var(--gold)"/>`);
  /* вокзал с перроном */
  const vok = (x, y, s = 1) => at(x, y, s, b(0, -34, 96, 34, 0) + b(36, -50, 24, 50, 0) + body('M32 -50L48 -62L64 -50Z') + c(48, -40, 6) + L('M48 -40v-4M48 -40h3') + T(rep(3, i => `M${5 + i * 10} -26h6v12h-6zM${66 + i * 10} -26h6v12h-6z`)) + b(43, -18, 10, 18, 0));
  /* купол оранжереи */
  const orn = (x, y, s = 1) => at(x, y, s, body('M0 0V-16Q4 -44 34 -46Q64 -44 68 -16V0Z') + T('M0 -16H68M34 -46V0M17 -42Q12 -20 12 0M51 -42Q56 -20 56 0M4 -30H64') + L('M34 -46v-6'));
  /* железнодорожная цистерна */
  const cst = (x, y, s = 1) => at(x, y, s, b(0, -12, 88, 4, 0) + b(4, -38, 80, 26, 12) + b(38, -44, 12, 6, 1) + T('M22 -38v26M66 -38v26') + c(14, -5, 5) + c(28, -5, 5) + c(60, -5, 5) + c(74, -5, 5));
  /* уличный термометр */
  const thm = (x, y) => b(x, y - 60, 12, 48, 6) + c(x + 6, y - 10, 7) + `<path d="M${x + 6} ${y - 12}V${y - 50}" stroke="var(--gold)" stroke-width="3"/>` + T(`M${x + 14} ${y - 50}h5M${x + 14} ${y - 40}h5M${x + 14} ${y - 30}h5`);
  /* мешки и обрезки досок после стройки */
  const bags2 = (x, y) => body(`M${x} ${y}q-4 -12 4 -14h14q8 2 4 14z`) + body(`M${x + 8} ${y - 14}q-2 -10 4 -12h12q6 2 4 12z`) + L(`M${x + 30} ${y}l34 -6M${x + 34} ${y}h30`);
  const agm = (x, y, s = 1) => `<g transform="translate(${x + 92 * s} 0) scale(-1 1)">${agr(0, y, s)}</g>`;
  Object.assign(F.V, {
  });
})(window);
