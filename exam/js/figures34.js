/* Сети и утечки: уроки 1.7–1.9, 1.13, 1.23, 1.26, 1.27 */
(function (root) {
  const F = root.Figures, { W, L, T, S, G, A, dots, tx, c, b, rep, dash, sand, guy, sheet, build, fill, body, at, lorry, flats, rsv, gauge, coin, pmp, tree, flame, vlv, rail, cal, clock, book, wrench, tower, fount, barge, vdim, hyd, sun } = F.h;
  const CO = ['var(--gold)', 'var(--sup)', 'var(--waste)', 'var(--blue)', 'var(--dis)'];
  const ink = (d, i, w = 2.4) => `<path fill="none" stroke="${CO[i]}" stroke-width="${w}" stroke-linejoin="round" d="${d}"/>`;
  const ship = (x, y, s = 1) => at(x, y, s, body('M0 -16H128L116 6H10Z') + b(12, -42, 26, 26, 0) + b(18, -54, 14, 12, 0) + T('M16 -38h6v6h-6zM28 -38h6v6h-6z') + rep(3, i => b(46 + i * 24, -26, 20, 10, 0)) + L('M25 -54V-66'));
  const light = (x, y, s = 1) => at(x, y, s, body('M-12 0L-7 -58H7L12 0Z') + S('M-11 -14L-10 -28H10L11 -14Z') + b(-10, -62, 20, 4, 0) + b(-6, -74, 12, 12, 0) + body('M-8 -74L0 -84L8 -74Z') + T('M0 -74V-62'));
  const pcr = (x, y, s = 1) => at(x, y, s, L('M0 0L8 -34H34L42 0M8 -34H34M4 -17H38') + b(12, -48, 20, 14, 0) + L('M24 -48L74 -84M20 -48L18 -66L74 -84M18 -66L12 -46') + T('M74 -84V-40') + b(68, -40, 12, 8, 0));
  const boat = (x, y, s = 1) => at(x, y, s, body('M0 -8H44L36 4H6Z') + T('M10 -8v6M22 -8v6'));
  const bal = (x, y, w = 60, d = 0) => L(`M${x} ${y}V${y - 60}M${x - 16} ${y}H${x + 16}M${x - w} ${y - 60 + d}L${x + w} ${y - 60 - d}`) + T(`M${x - w} ${y - 60 + d}l-14 24h28zM${x + w} ${y - 60 - d}l-14 24h28z`) + L(`M${x - w - 18} ${y - 36 + d}h36M${x + w - 18} ${y - 36 - d}h36`) + c(x, y - 60, 3);
  /* стол: верх столешницы на 26 выше пола */
  const desk = F.h.table26;
  const vine = (x, y, n, s = 1) => at(x, y, s, rep(n, i => L(`M${i * 26} 0V-32`)) + T(`M0 -18H${(n - 1) * 26}M0 -28H${(n - 1) * 26}`) + rep(n - 1, i => T(`M${13 + i * 26} 0Q${10 + i * 26} -10 ${13 + i * 26} -18`) + S(`M${4 + i * 26} -20q4 -14 9 -10q6 -4 9 10q-9 6 -18 0Z`) + dots([[9, -14], [12, -11], [15, -14], [12, -8]].map(p => [p[0] + i * 26, p[1]]), 1.5)));
  const barr = (x, y, r = 14) => c(x, y - r, r) + c(x, y - r, r * .78) + T(`M${x - r * .6} ${y - r * 1.4}H${x + r * .6}M${x - r * .75} ${y - r}H${x + r * .75}M${x - r * .6} ${y - r * .6}H${x + r * .6}`);
  /* обсерватория */
  const obs = (x, y, s = 1) => at(x, y, s, b(-26, -26, 52, 26, 0) + body('M-24 -26A24 24 0 0 1 24 -26Z') + L('M4 -26L10 -48M11 -26L18 -42') + body('M6 -34L22 -56L27 -52L11 -31Z') + b(-6, -16, 12, 16, 0));
  const calcu = (x, y) => b(x, y - 34, 24, 34, 2) + b(x + 3, y - 31, 18, 7, 1) + T(rep(3, j => rep(3, i => `M${x + 4 + i * 6} ${y - 19 + j * 6}h4`)));
  const palm = (x, y, s = 1) => at(x, y, s, L('M0 0Q4 -22 0 -40M0 -40Q-12 -50 -20 -38M0 -40Q12 -52 20 -38M0 -40Q-8 -56 -16 -54M0 -40Q8 -58 17 -54') + T('M-1 -8h4M0 -16h4M0 -24h4M-1 -32h4'));
  /* снегоплавильная камера */
  const snw = (x, y, w, h) => body(`M${x} ${y}q${w * .1} -${h * .7} ${w * .3} -${h * .6}q${w * .12} -${h * .6} ${w * .32} -${h * .2}q${w * .24} -${h * .1} ${w * .38} ${h * .8}Z`);
  /* трамвай на рельсе */
  const trm = (x, y, s = 1) => at(x, y, s, b(0, -36, 96, 30, 5) + T('M6 -31h18v13h-18zM28 -31h18v13h-18zM62 -31h28v13h-28zM50 -34v28') + c(18, -5, 5) + c(34, -5, 5) + c(64, -5, 5) + c(80, -5, 5) + L('M40 -36L50 -46L40 -56M34 -56h14'));
  /* счётчик воды */
  const mtr = (x, y, s = 1) => at(x, y, s, L('M-30 -5V5M30 -5V5') + b(-30, -5, 60, 10, 1) + c(0, -6, 17) + c(0, -6, 13) + T('M-8 -10H8M-8 -10v5H8v-5M-3 -10v5M3 -10v5') + L('M0 0L5 3'));
  const fl = (y = 114) => L(`M4 ${y}H336`);
  const sep = (...a) => T(a.map(x => `M${x} 20V122`).join(''));
  /* конюшня */
  const stab = (x, y, s = 1) => at(x, y, s, b(0, -32, 84, 32, 0) + S('M-5 -32H89L74 -50H10Z') + rep(3, i => b(6 + i * 26, -22, 20, 22, 0) + T(`M${6 + i * 26} -11h20M${6 + i * 26} -11l20 11M${6 + i * 26} 0l20 -11M${6 + i * 26} -22l20 11M${6 + i * 26} -11l20 -11`)));
  /* ограда */
  const fen = (x, y, w, h = 16) => L(rep(Math.floor(w / 14) + 1, i => `M${x + i * 14} ${y}v-${h}`)) + T(`M${x} ${y - h + 3}h${Math.floor(w / 14) * 14}M${x} ${y - h / 2}h${Math.floor(w / 14) * 14}M${x} ${y - 3}h${Math.floor(w / 14) * 14}`);
  /* линия с водой */
  const lin = (x, X, y, h = 7) => fill(`M${x} ${y}H${X}V${y + h}H${x}Z`) + W(`M${x} ${y}H${X}V${y + h}H${x}Z`) + L(`M${x} ${y}H${X}M${x} ${y + h}H${X}`);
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
  /* срез трубы: k 0 чистая, 1 бугры, 2 слизь, 3 осадок, 4 язвы снаружи */
  const crc = (x, y, r, k = 0) => c(x, y, r) + `<circle cx="${x}" cy="${y}" r="${r * .86}" fill="none" stroke="currentColor"/>` + (k === 1 ? rep(11, i => { const a = i * .571, R = r * (.6 + i % 3 * .06), p = (z, d) => `${(x + z * Math.cos(a + d)).toFixed(1)} ${(y + z * Math.sin(a + d)).toFixed(1)}`; return body(`M${p(r * .86, -.24)}Q${p(R - r * .16, 0)} ${p(r * .86, .24)}Z`); }) : k === 2 ? `<circle cx="${x}" cy="${y}" r="${r * .76}" fill="none" stroke="var(--waste)" stroke-width="${r * .14}" stroke-dasharray="7 3"/>` : k === 3 ? sand(`M${x - r * .76} ${y + r * .4}H${x + r * .76}A${r * .86} ${r * .86} 0 0 1 ${x - r * .76} ${y + r * .4}Z`) : k === 4 ? rep(5, i => { const a = -.9 + i * .45; return `<circle cx="${(x + r * .96 * Math.cos(a)).toFixed(1)}" cy="${(y + r * .96 * Math.sin(a)).toFixed(1)}" r="${r * .11}" fill="var(--gold)"/>`; }) : '');
  /* слухач с геофоном */
  const slu = (x, y, s = 1.2) => guy(x, y, s, 1) + L(`M${x - 13 * s} ${y - 3}V${y - 17 * s}L${x - 7 * s} ${y - 19 * s}`) + b(x - 13 * s - 6, y - 5, 12, 5, 1) + T(`M${x - 13 * s} ${y - 17 * s}Q${x - 14 * s} ${y - 32 * s} ${x - 5 * s} ${y - 27 * s}`);
  /* суточный график расхода: оси и линия */
  const day = (x, y, w, h, p) => L(`M${x} ${y - h}V${y}H${x + w}`) + ink('M' + p.map((v, i) => `${(x + i * w / (p.length - 1)).toFixed(1)} ${(y - h * v).toFixed(1)}`).join('L'), 1, 2);
  /* кабина и трос канатной дороги */
  const cbl = (x, y, X, Y, n = 2) => L(`M${x} ${y}L${X} ${Y}`) + rep(n, i => { const t = (i + 1) / (n + 1), a = x + (X - x) * t, e = y + (Y - y) * t; return L(`M${a} ${e}v8`) + b(a - 8, e + 8, 16, 11, 2) + T(`M${a - 5} ${e + 11}h4v4h-4zM${a + 1} ${e + 11}h4v4h-4z`); });
  /* театр с колоннами */
  const tea2 = (x, y, s = 1) => at(x, y, s, b(0, -34, 70, 34, 0) + body('M-4 -34L35 -52L74 -34Z') + L(rep(6, i => `M${8 + i * 11} -32V-4`)) + T('M0 -4H70M-3 0H73M28 -39h14') + c(35, -42, 3));
  /* торговый ряд рынка */
  const mkt = (x, y, n = 3) => rep(n, i => L(`M${x + i * 34} ${y}V${y - 28}M${x + 28 + i * 34} ${y}V${y - 28}`) + b(x + i * 34, y - 13, 28, 5, 0) + body(`M${x - 3 + i * 34} ${y - 28}L${x + 4 + i * 34} ${y - 38}H${x + 24 + i * 34}L${x + 31 + i * 34} ${y - 28}Z`) + T(`M${x + 6 + i * 34} ${y - 28}l3 -10M${x + 14 + i * 34} ${y - 28}v-10M${x + 22 + i * 34} ${y - 28}l-3 -10`) + rep(4, j => c(x + 5 + j * 6 + i * 34, y - 16, 2.4)));
  /* воздушно-водяной бак */
  const bak = (x, y, h = 54) => L(`M${x + 8} ${y - 8}V${y}M${x + 26} ${y - 8}V${y}`) + b(x, y - h - 6, 34, h, 12) + W(`M${x + 2} ${y - h * .5}H${x + 32}V${y - 18}Q${x + 17} ${y - 4} ${x + 2} ${y - 18}Z`) + ink(`M${x + 2} ${y - h * .5}H${x + 32}`, 1, 1.5) + T(`M${x + 8} ${y - h * .5 - 8}h4M${x + 20} ${y - h * .5 - 12}h4M${x + 14} ${y - h * .5 - 18}h4`);
  /* шар-снаряд на тросе в трубе */
  const shr = (x, y, r, X) => L(`M${x - r} ${y}H${X}`) + c(x, y, r) + T(`M${x - r} ${y}Q${x} ${y - r * .5} ${x + r} ${y}M${x} ${y - r}Q${x - r * .5} ${y} ${x} ${y + r}`);
  /* лебёдка */
  const leb = (x, y, s = 1) => at(x, y, s, L('M0 0L10 -20L20 0M4 -8H16') + c(10, -20, 9) + c(10, -20, 3) + T('M4 -26L16 -14') + L('M10 -20H26V-26'));
  /* корни в стыке */
  const krn = (x, y) => ink(`M${x} ${y}q3 10 -4 18t2 16M${x + 6} ${y}q-2 12 6 20t0 12M${x + 12} ${y}q6 8 2 16t8 12M${x + 3} ${y + 10}q-10 4 -12 12M${x + 14} ${y + 12}q10 0 14 8`, 2, 1.8);
  /* легковой автомобиль */
  const avt = (x, y, s = 1) => at(x, y, s, body('M0 -6V-14L8 -16L15 -24H32L40 -16L50 -14V-6Z') + T('M12 -16L17 -22H23V-16ZM25 -22H31L36 -16H25Z') + c(11, -5, 5) + c(39, -5, 5));
  /* электровоз с токоприёмником */
  const trn2 = (x, y, s = 1) => at(x, y, s, b(0, -36, 104, 28, 3) + T('M5 -31h14v11h-14zM85 -31h14v11h-14zM28 -30H76M28 -25H76M28 -20H76M0 -13H104') + L('M44 -36L54 -44L48 -49H62M54 -44L64 -36') + rep(6, i => c([14, 28, 42, 62, 76, 90][i], -5, 5)));
  /* каналопромывочная машина: бочка, барабан со шлангом */
  const krt = (x, y, s = 1) => at(x, y, s, b(0, -14, 118, 5, 1) + b(14, -44, 66, 30, 14) + T('M34 -44V-14M60 -44V-14') + body('M86 -14V-42H106L118 -28V-14Z') + T('M91 -38H104L113 -28H91Z') + c(4, -26, 11) + c(4, -26, 7) + c(4, -26, 2.4) + c(22, -7, 7) + c(40, -7, 7) + c(100, -7, 7) + c(22, -7, 2) + c(40, -7, 2) + c(100, -7, 2));
  /* профиль трассы в гору: грунт и труба над ним */
  const hil = d => G(`${d}V130H0Z`) + L(d);
  /* клапан впуска воздуха на трубе */
  const vnt = (x, y) => L(`M${x} ${y}V${y - 10}`) + b(x - 6, y - 22, 12, 12, 3) + T(`M${x - 3} ${y - 22}v-4h6v4`);
  /* ткацкий станок */
  const lom = (x, y, s = 1) => at(x, y, s, L('M0 0V-46M70 0V-46M0 -46H70M0 -20H70') + c(8, -14, 7) + c(62, -14, 7) + T(rep(13, i => `M${11 + i * 4} -44V-20`) + 'M8 -34H62M8 -30H62') + b(20, -28, 30, 4, 0));
  const lin2 = (x, X, y, h = 12) => fill(`M${x} ${y}H${X}V${y + h}H${x}Z`) + L(`M${x} ${y}H${X}M${x} ${y + h}H${X}`) + `<path d="M${x} ${y + h - 4}H${X}v3H${x}Z" fill="var(--waste)" opacity=".3"/>` + ink(`M${x} ${y + h - 4}H${X}`, 2, 1.4);
  const lens2 = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="currentColor" stroke-width="1.8"/>` + L(`M${x - 14} ${y - 14}l-14 -14`);
  Object.assign(F.V, {
  });
})(window);
