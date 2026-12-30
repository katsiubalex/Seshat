/* Словарь «Очистки сточных вод»: вода по ступеням, осадки, зоны аэротенка, биогаз, мини-схема станции. Смысл знаков: RULES.md, «Словарь сточных вод». */
(function (root) {
  const F = root.Figures, { L, T, dots, c, b, rep, tube, brk, Z, ink, bt } = F.h;
  const { tn, t, air, hal } = F.h40, { rep2 } = F.h41;
  const rnd = i => { const v = Math.sin(i * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v); };
  /* равномерная россыпь: ячейки со сдвигом, поэтому частицы не сбиваются в кучи; m поле у края */
  const sc = (n, x, y, w, h, m = 3, sd = 0) => { const W = Math.max(1, w - 2 * m), H = Math.max(1, h - 2 * m), q = Math.max(1, Math.round(Math.sqrt(n * W / H))), v = Math.max(1, Math.round(n / q)), o = []; for (let j = 0; j < v; j++) for (let i = 0; i < q; i++) { const a = rnd(j * 31 + i * 7 + sd + 1), e = rnd(j * 17 + i * 13 + sd + 5); o.push([x + m + W * Math.min(1, (i + .12 + .62 * a + (j % 2) * .22) / q), y + m + H * (j + .15 + .7 * e) / v]); } return o; };
  const P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`, st = (d, k, w, o = 1) => `<path fill="none" stroke="var(--${k})" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

  /* вода: цвет ступени и содержимое, по которому ступень узнают без цвета. r сырая до решёток, s сырая после решёток, l осветлённая, m иловая смесь, t очищенная, d обеззараженная */
  const STG = { r: 'w-r', s: 'w-r', l: 'w-l', m: 'w-m', t: 'w-t', d: 'sup' };
  const flake = (x, y, r, s = 0) => { const p = rep2(7, i => { const a = i * .898 + s, q = r * (.62 + .55 * rnd(i * 3 + s * 9 + x)); return [x + q * 1.25 * Math.cos(a), y + q * Math.sin(a)]; }); return 'M' + p.map(([X, Y]) => P(X, Y)).join('L') + 'Z'; };
  const fls = (l, f, s, w, z) => `<g fill="var(--${f})" stroke="${s}" stroke-width="${w}" stroke-linejoin="round">` + l.map(([x, y], i) => `<path d="${flake(x, y, z(i), i * 1.3)}"/>`).join('') + '</g>';
  /* что плавает в воде: прямоугольник x0…x1, y0…y1; n множитель густоты */
  const inw = (k, x0, x1, y0, y1, n = 1, sd = 0) => {
    const S = (x1 - x0) * (y1 - y0) / 1000 * n, at = (q, m, d = 0) => sc(Math.max(2, Math.round(q * S)), x0, y0, x1 - x0, y1 - y0, m, sd + d);
    if (k === 'r' || k === 's') return dots(at(11, 2), 1) + st(at(3, 5, 40).map(([x, y]) => `M${P(x - 4, y)}q3 -4 5 0t4 -1`).join(''), 'ink', 1.2, .85) + (k === 's' ? [] : at(2.4, 5, 80)).map(([x, y], i) => `<rect x="${(x - 3).toFixed(1)}" y="${(y - 1.6).toFixed(1)}" width="6" height="3.2" transform="rotate(${Math.round(rnd(i) * 180)} ${P(x, y)})" fill="var(--sf)" stroke="var(--ink)" stroke-width="1"/>`).join('');
    if (k === 'l') return dots(at(9, 2), .9);
    if (k === 'm') return fls(at(6.5, 4), 'w-m', 'var(--ink)', .7, i => 2.2 + 1.7 * rnd(i + 5));
    if (k === 't') return st(at(3, 5).map(([x, y], i) => i % 2 ? `M${P(x - 2, y)}l4 1.400` : `M${P(x - .8, y - 1.8)}l1.600 3.600`).join(''), 'ink', 1.8);
    return '';
  };
  const wq = (d, k, o = .55) => tn(d, STG[k], o);
  /* резервуар с водой ступени: стенки, вода, содержимое */
  const tnk = (x0, x1, y0, y1, z, k, n = 1) => bt(`M${x0 - 5} ${y0}H${x0}V${y1}H${x1}V${y0}H${x1 + 5}V${y1 + 6}H${x0 - 5}Z`) + wq(`M${x0} ${z}H${x1}V${y1}H${x0}Z`, k) + inw(k, x0, x1, z + 1, y1, n, x0) + ink(`M${x0} ${z}H${x1}`, 1, 1.5) + L(`M${x0} ${y0}V${y1}H${x1}V${y0}M${x0 - 5} ${y0}V${y1 + 6}H${x1 + 5}V${y0}`);

  /* осадки: у каждого цвет и узор. Прямоугольник x, y, w, h */
  const SL = { otb: ['o-otb', .55], pes: ['', 1], zhr: ['o-zhr', .8], syr: ['o-syr', .8], ail: ['w-m', .7], upl: ['w-m', .9], sbr: ['o-sbr', .85], kek: ['o-kek', .85], gra: ['', 1], zol: ['o-zol', .75] };
  const osd = (k, x, y, w, h, sd = 0) => {
    const S = w * h / 1000, at = (q, m, d = 0) => sc(Math.max(2, Math.round(q * S)), x, y, w, h, m, sd + d), [f, o] = SL[k], bg = f ? tn(`M${x} ${y}h${w}v${h}h${-w}z`, f, o) : '';
    if (k === 'otb') return bg + at(5, 7).map(([X, Y], i) => i % 2 ? st(`M${P(X - 6, Y)}q4 -5 7 0t6 -1`, 'ink', 1.5) : `<rect x="${(X - 5).toFixed(1)}" y="${(Y - 2.5).toFixed(1)}" width="10" height="5" transform="rotate(${Math.round(rnd(i + 9) * 170)} ${P(X, Y)})" fill="var(--sf)" stroke="var(--ink)" stroke-width="1.100"/>`).join('');
    if (k === 'pes') return `<path class="fcem" d="M${x} ${y}h${w}v${h}h${-w}z"/><g fill="var(--ink)" fill-opacity=".7">` + at(17, 3).map(([X, Y], i) => `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${(1.2 + .9 * rnd(i + 6)).toFixed(1)}"/>`).join('') + '</g>';
    if (k === 'zhr') return bg + `<g fill="#fff" fill-opacity=".75" stroke="#5b5030" stroke-width="1.100">` + at(6, 6).map(([X, Y], i) => { const r = 2 + 2.3 * rnd(i + 3); return `<ellipse cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" rx="${(r * 1.4).toFixed(1)}" ry="${r.toFixed(1)}"/>`; }).join('') + '</g>';
    if (k === 'syr') return bg + `<path fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.300" stroke-linecap="round" d="${at(6, 6).map(([X, Y]) => `M${P(X - 5, Y)}q3 -4 5 0t5 -1`).join('')}"/><g fill="#fff" fill-opacity=".8">` + at(5, 4, 60).map(([X, Y]) => `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="1.500"/>`).join('') + '</g>';
    if (k === 'ail' || k === 'upl') { const z = k === 'upl'; return bg + fls(at(z ? 30 : 17, z ? 3 : 4), 'w-m', z ? '#1b1e22' : 'var(--ink)', z ? .7 : .8, i => z ? 2.7 : 2.4 + 1.2 * rnd(i)); }
    if (k === 'sbr') return bg + `<g fill="#fff" fill-opacity=".8">` + at(26, 2).map(([X, Y]) => `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r=".9"/>`).join('') + `</g><g fill="var(--o-sbr)" stroke="#fff" stroke-width="1.200">` + at(1.6, 7, 9).map(([X, Y]) => `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="3"/>`).join('') + '</g>';
    if (k === 'kek') return tn(`M${x} ${y}h${w}v${h}h${-w}z`, f, .35) + fls(at(9, 7), 'o-kek', 'var(--ink)', 1, i => 5.4 + 1.6 * rnd(i + 2));
    if (k === 'gra') return tn(`M${x} ${y}h${w}v${h}h${-w}z`, 'o-kek', .16) + `<g fill="var(--o-kek)" stroke="var(--ink)" stroke-width=".9">` + at(26, 3).map(([X, Y]) => `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="2.200"/>`).join('') + '</g>';
    return bg + dots(at(34, 1.5), .75);
  };

  /* биогаз: светлая труба с кружками, у источника пламя в треугольнике. Золотым и синим газ не рисуют */
  const gaz = (d, w = 8) => `<path fill="none" stroke="var(--ink)" stroke-width="${w}" stroke-linejoin="round" d="${d}"/><path fill="none" stroke="var(--sf)" stroke-width="${w - 2.6}" stroke-linejoin="round" d="${d}"/><path fill="none" stroke="var(--ink)" stroke-width="${(w - 4.4).toFixed(1)}" stroke-linecap="round" stroke-dasharray=".1 ${w - .1}" stroke-dashoffset="${-w / 2}" d="${d}"/>`;
  const fire = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="var(--g-g)" stroke="#111" stroke-width="2" stroke-linejoin="round" d="M0 -17L18 14H-18Z"/><path fill="#111" d="M0 -9C1 -4 6 -2 6 4C6 8 3 10 0 10C-3 10 -6 8 -6 4C-6 1 -4 0 -3.500 -3C-2 -2 -1.500 -1 -1.500 0C0 -2 .5 -5 0 -9Z"/></g>`;

  /* зона аэротенка: o аэробная (пузырьки от аэратора), n аноксидная (мешалка и нитраты), a анаэробная (одна мешалка) */
  const imx = (x, y0, y) => L(`M${x} ${y0}V${y}`) + b(x - 7, y - 5, 14, 10, 3) + Z(`M${x - 3} ${y - 5}v10`, 1) + `<path fill="var(--sf)" stroke="var(--ink)" stroke-width="1.300" d="M${x + 9} ${y}q3 -11 6 -11q2 6 -4 11q6 5 4 11q-3 0 -6 -11z"/>` + b(x + 7, y - 2, 4, 4, 1);
  const no3 = (x, y) => c(x, y, 14) + t(x, y + 4, 'NO₃⁻', 'middle', 11);
  const zone = (k, x0, x1, z, y1, m = 1, gp = 0) => wq(`M${x0} ${z}H${x1}V${y1}H${x0}Z`, 'm', .5) + inw('m', x0, x1, z + 2, y1 - (k === 'o' ? 10 : 0), .85 * m, x0) + (k === 'o'
    ? air(x0 + 6, x1 - 6, z + 5, y1 - 12, Math.round((x1 - x0) * (y1 - z) / 190), 3) + tube(`M${x0 + 3} ${y1 - 5}H${x1 - 3}`, 6, 'a') + rep(Math.floor((x1 - x0 - 8) / 13), i => gp && Math.abs(x0 + 12 + i * 13 - gp) < 14 ? '' : b(x0 + 8 + i * 13, y1 - 11, 8, 3, 1))
    : imx((x0 + x1) / 2 - 4, z - 10, (z + y1) / 2 + 3)) + (k === 'n' ? no3(x0 + 18, z + 20) + no3(x1 - 20, y1 - 38) : '');

  /* стрелка потока в воде: острый конец в точке x, y; r поворот, 0 вправо */
  const arw = (x, y, r = 0, n = 22) => `<g transform="translate(${x} ${y}) rotate(${r})"><path fill="none" stroke="var(--sf)" stroke-width="5" d="M${-n} 0H-4M-8 -5L0 0L-8 5"/><path fill="none" stroke="var(--ink)" stroke-width="2.200" stroke-linejoin="round" d="M${-n} 0H-1M-8 -5L0 0L-8 5"/></g>`;

  /* мини-схема станции «вы здесь»: k номер места. 0 решётки, 1 песколовка, 2 первичный отстойник, 3 аэротенк, 4 вторичный отстойник, 5 фильтр доочистки, 6 УФ, 7 уплотнитель, 8 метантенк, 9 обезвоживание, 10 вывоз */
  const NM = ['решётки', 'песколовка', 'первичный отстойник', 'аэротенк', 'вторичный отстойник', 'фильтр доочистки', 'ультрафиолет', 'уплотнение ила', 'метантенк', 'обезвоживание', 'вывоз осадка'];
  const stm = (y, k) => {
    const X = [30, 66, 105, 163, 221, 260, 297, 221, 158, 114, 70], wd = [26, 26, 32, 64, 32, 26, 28, 30, 30, 30, 30], q = i => i < 7 ? y + 30 : y + 80, a = i => i === k ? 'var(--k)' : 'var(--sf)', e = i => i === k ? 'var(--onk)' : 'var(--ink)';
    const ln = (d, m) => `<path fill="none" stroke="var(--ink)" stroke-width="5.500" d="${d}"/><path fill="none" stroke="var(--${m})" stroke-width="3" d="${d}"/>`;
    const bx = i => `<rect x="${X[i] - wd[i] / 2}" y="${q(i) - 14}" width="${wd[i]}" height="28" rx="4" fill="${a(i)}" stroke="var(--ink)" stroke-width="${i === k ? 2 : 1.3}"/>`;
    const sg = (i, d, w = 1.5) => `<path fill="none" stroke="${e(i)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`, r = i => q(i);
    const G = [
      i => sg(i, rep(4, j => `M${X[i] - 9 + j * 5} ${r(i) + 8}l4 -16`)),
      i => sg(i, `M${X[i] - 9} ${r(i) - 7}V${r(i)}l6 8h6l6 -8v-7`) + `<g fill="${e(i)}">` + [[-2, 5], [2, 5], [0, 1.5], [-4, 0], [4, 0]].map(([p, s]) => `<circle cx="${X[i] + p}" cy="${r(i) + s}" r="1.200"/>`).join('') + '</g>',
      i => sg(i, `M${X[i] - 12} ${r(i) - 7}V${r(i) + 3}l9 3v3h6v-3l9 -3v-10M${X[i] - 12} ${r(i) - 3}h24M${X[i]} ${r(i) - 9}v9`),
      i => sg(i, `M${X[i] - 11} ${r(i) - 14}v28M${X[i] + 6} ${r(i) - 14}v28M${X[i] - 25} ${r(i)}h8M${X[i] - 21} ${r(i) - 4}v8M${X[i] - 7} ${r(i)}h8M${X[i] - 3} ${r(i) - 4}v8`) + [[13, 6], [20, 7], [26, 3], [16, -1], [23, -4], [12, -7]].map(([p, s]) => `<circle cx="${X[i] + p}" cy="${r(i) + s}" r="2" fill="none" stroke="${e(i)}" stroke-width="1.200"/>`).join(''),
      i => sg(i, `M${X[i] - 12} ${r(i) - 7}V${r(i) + 3}l9 3v3h6v-3l9 -3v-10M${X[i] - 12} ${r(i) - 3}h24M${X[i]} ${r(i) - 9}v9`),
      i => sg(i, `M${X[i] - 9} ${r(i) - 9}v18h18v-18M${X[i] - 9} ${r(i) - 3}h18`) + `<g fill="${e(i)}">` + rep(8, j => `<circle cx="${X[i] - 6 + j % 4 * 4}" cy="${r(i) + 1 + (j >> 2) * 4}" r="1.100"/>`) + '</g>',
      i => sg(i, `M${X[i] - 7} ${r(i) - 3}h14v6h-14zM${X[i] - 11} ${r(i)}h4M${X[i] + 7} ${r(i)}h4M${X[i] - 5} ${r(i) - 6}l-2 -3M${X[i]} ${r(i) - 6}v-4M${X[i] + 5} ${r(i) - 6}l2 -3M${X[i] - 5} ${r(i) + 6}l-2 3M${X[i]} ${r(i) + 6}v4M${X[i] + 5} ${r(i) + 6}l2 3`),
      i => sg(i, `M${X[i] - 8} ${r(i) - 8}h16q3 6 0 11h-16q-3 -5 0 -11zM${X[i] - 3} ${r(i) - 8}v11M${X[i] + 3} ${r(i) - 8}v11M${X[i] - 6} ${r(i) + 6}v3M${X[i]} ${r(i) + 6}v3M${X[i] + 6} ${r(i) + 6}v3`),
      i => sg(i, `M${X[i] - 9} ${r(i) + 7}v-11q9 -9 18 0v11l-9 3zM${X[i]} ${r(i) - 9}v-3M${X[i] - 9} ${r(i)}h18`),
      i => sg(i, `M${X[i] - 11} ${r(i) - 5}h14l8 3v4l-8 3h-14zM${X[i] - 8} ${r(i) - 5}l3 10M${X[i] - 3} ${r(i) - 5}l3 10M${X[i] + 2} ${r(i) - 5}l3 9`),
      i => sg(i, `M${X[i] + 11} ${r(i) + 4}v-10h-14v10zM${X[i] - 3} ${r(i) - 3}h-5l-3 4v3h8M${X[i] - 1} ${r(i) - 6}q5 -5 10 0`) + `<g fill="${a(i)}" stroke="${e(i)}" stroke-width="1.400"><circle cx="${X[i] - 6}" cy="${r(i) + 5}" r="2.600"/><circle cx="${X[i] + 6}" cy="${r(i) + 5}" r="2.600"/></g>`];
    const Y = y + 30, V = y + 80, nx = Math.min(Math.max(X[k], 62), 278), up = k < 7;
    return ln(`M2 ${Y}H89`, 'w-r') + ln(`M121 ${Y}H131`, 'w-l') + ln(`M195 ${Y}H205`, 'w-m') + ln(`M237 ${Y}H283`, 'w-t') + ln(`M311 ${Y}H326`, 'sup') +
      `<path fill="var(--sup)" fill-opacity=".5" stroke="var(--ink)" stroke-width="1.200" d="M326 ${y + 12}q6 9 0 18t0 18H340V${y + 12}Z"/>` +
      ln(`M221 ${Y + 14}V${V - 14}`, 'w-m') + ln(`M221 ${Y + 21}H141V${Y + 14}`, 'w-m') + ln(`M206 ${V}H173`, 'w-m') + ln(`M105 ${Y + 14}V${Y + 30}H158V${V - 14}`, 'o-syr') + ln(`M143 ${V}H129`, 'o-sbr') + ln(`M99 ${V}H85`, 'o-kek') +
      `<path fill="var(--ink)" d="` + [[5, Y, 1], [326, Y, 1], [176, Y + 21, -1], [138, Y + 30, 1], [185, V, -1], [140, V, -1], [96, V, -1]].map(([p, s, g]) => `M${p} ${s - 5}l${g * 8} 5l${-g * 8} 5z`).join('') + '"/>' +
      rep2(11, i => bx(i) + G[i](i)).join('') + t(nx, up ? y + 9 : y + 111, NM[k], 'middle', 14);
  };

  /* лист образцов: node exam/tools/author/shots.js key out.png */
  const K1 = [['r', 'сырая до решёток', 'мусор и взвесь'], ['s', 'сырая после решёток', 'взвесь'], ['l', 'осветлённая', 'мелкая муть'], ['m', 'иловая смесь', 'хлопья ила'], ['t', 'очищенная', 'остались бактерии'], ['d', 'обеззараженная', 'бактерии не делятся']];
  const K2 = [['otb', 'отбросы'], ['pes', 'песок'], ['zhr', 'жир'], ['syr', 'сырой осадок'], ['ail', 'активный ил'], ['upl', 'уплотнённый ил'], ['sbr', 'сброженный осадок'], ['kek', 'обезвоженный (кек)'], ['gra', 'сухие гранулы'], ['zol', 'зола']];
  const key = {
    k1: ['Вода по ступеням', 338, K1.map(([k, s, d], i) => { const y = 10 + i * 55; return tnk(12, 96, y, y + 40, y + 7, k) + tube(`M112 ${y + 24}H172`, 12, 's' + (k === 's' ? 'r' : k)) + `<path fill="none" stroke="var(--sf)" stroke-width="2" d="M131 ${y + 24}h20M146 ${y + 20.5}l5 3.500l-5 3.500"/>` + t(184, y + 19, s, 'start', 14) + t(184, y + 37, d, 'start', 14); }).join('')],
    k2: ['Осадки: десять видов', 338, K2.map(([k, s], i) => { const x = 8 + i % 2 * 166, y = 6 + (i >> 1) * 66; return osd(k, x, y, 158, 42, i * 13) + `<rect x="${x}" y="${y}" width="158" height="42" fill="none" stroke="var(--ink)" stroke-width="1.600"/>` + t(x + 79, y + 57, s, 'middle', 14); }).join('')],
    k3: ['Зоны аэротенка', 200, bt('M4 34H10V148H330V34H336V154H4Z') + zone('a', 10, 112, 48, 148) + zone('n', 118, 220, 48, 148) + zone('o', 226, 330, 48, 148) + wq('M112 126H118V148H112ZM220 48H226V70H220Z', 'm', .5) + bt('M112 40H118V126H112ZM220 70H226V148H220Z') + ink('M10 48H112M118 48H330', 1, 1.5) + L('M10 34V148H330V34M4 34V154H336V34M112 40H118V126H112ZM220 148V70H226V148') + arw(128, 137, 0, 26) + arw(237, 60, 0, 26) +
      t(61, 24, 'анаэробная', 'middle', 14) + t(169, 24, 'аноксидная', 'middle', 14) + t(278, 24, 'аэробная', 'middle', 14) + t(61, 172, 'без кислорода', 'middle', 14) + t(61, 189, 'и нитратов', 'middle', 14) + t(169, 172, 'без кислорода,', 'middle', 14) + t(169, 189, 'есть нитраты', 'middle', 14) + t(278, 172, 'есть кислород,', 'middle', 14) + t(278, 189, 'подают воздух', 'middle', 14)],
    k4: ['Биогаз и мини-схема', 330, gaz('M70 26H200', 12) + fire(40, 30) + t(212, 31, 'биогаз', 'start', 14) + tube('M70 50H200', 12, 'a') + t(212, 55, 'воздух', 'start', 14) + stm(78, 3) + stm(206, 8)]
  };
  F.h45 = { STG, inw, wq, tnk, osd, gaz, fire, zone, imx, no3, arw, stm, key };
})(typeof window !== 'undefined' ? window : globalThis);
