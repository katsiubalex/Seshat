/* Знак Сешат для служебных экранов: загрузка, проверка, ответ по памяти, повторение, экзамен, итог, подтверждение.
   Слева эмблема богини: семь лепестков под опущенными рогами. Справа она сама: сидит на троне в леопардовой шкуре и пишет тростниковым пером на плите, позади корзина со свитками.
   on: загрузка, лепестки загораются по кругу, знаки на плите пишутся заново. Без анимации рисунок виден целиком. */
(function (root) {
  const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join(''), r = v => +v.toFixed(2);
  const S = (d, w = 1.5, x = '') => `<path fill="none" stroke-width="${w}" d="${d}" ${x}/>`, F = (d, w = 1.5) => `<path fill="var(--sf)" stroke-width="${w}" d="${d}"/>`, K = d => `<path fill="currentColor" stroke="none" d="${d}"/>`;
  const pet = i => `<g transform="rotate(${r(i * 360 / 7)})"><g class="sp" style="--i:${i}"><path fill="currentColor" stroke="none" d="M0 -5Q-7.500 -18 0 -31Q7.500 -18 0 -5Z"/><path fill="none" stroke="var(--sf)" stroke-width="1" d="M0 -9V-26"/></g></g>`;
  const HORN = 'M-41 0C-41 -25 -32 -36 -12 -36Q-7 -36 -7 -41V-43a7 7 0 0 1 14 0V-41Q7 -36 12 -36C32 -36 41 -25 41 0';
  const emb = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="sd" pathLength="1" fill="none" stroke-width="4" d="${HORN}"/><circle class="sc" r="34.500" fill="none" stroke-width=".7" stroke-dasharray="2 3"/><path class="ss" stroke-width="5" d="M0 12V44"/>${n(7, pet)}<circle r="5.500" fill="var(--sf)" stroke-width="2"/><circle r="1.800" fill="currentColor" stroke="none"/></g>`;
  /* рука: контур и просвет одной линией с локтем */
  const arm = d => `<path fill="none" stroke-width="5.600" d="${d}"/><path fill="none" stroke="var(--sf)" stroke-width="2.900" d="${d}"/>`;
  /* знаки письма: вода, солнце, перо, хлеб, глаз, анх, дом, сосуд */
  const G = ['M-5 -1l2 -3 2 3 2 -3 2 3 2 -3M-5 4l2 -3 2 3 2 -3 2 3 2 -3', 'M-4.500 0a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0 -9 0M-.6 0h1.200', 'M-1 5V-2Q-1 -6 2 -6Q3 -2 -1 1', 'M-4.500 3Q-4 -4 0 -4Q4 -4 4.500 3Z', 'M-5.500 0Q0 -5 5.500 0Q0 4 -5.500 0M-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M1 2.500L3 6', 'M0 6V0M-3.500 0H3.500M0 0Q-3.500 -6 0 -6Q3.500 -6 0 0', 'M-1.500 4H-5V-4H5V4H1.500', 'M-2 -5H2M-1.500 -5Q-5 0 -2.500 5H2.500Q5 0 1.500 -5'];
  const slab = F('M126 118V34Q126 18 146 18Q166 18 166 34V118Z', 1.8) + F('M120 112H172V118H120Z') + S('M130 106V35Q130 22 146 22Q162 22 162 35V106ZM146 36V106M130 36H162', .8) + S('M136 31q5 -5 10 -1q5 -4 10 1M146 30v-3', .9) + n(10, i => `<g transform="translate(${i < 5 ? 154 : 138} ${44 + i % 5 * 13.200})"><path class="gl1" style="--i:${i}" fill="none" stroke-width="1.200" d="${G[[0, 5, 1, 7, 2, 4, 3, 0, 6, 5][i]]}"/></g>`);
  const lady = F('M238 91H275V118H238Z', 1.8) + F('M268 91V76Q271.500 73 275 76V91') + S('M242.500 96H270.500V113H242.500ZM256.500 96V113', .8) + S('M247 100v9M251.500 100v9M260 104.500h7M263.500 101v7', .9) + F('M197 113H230V118H197Z') +
    /* платье и шкура */
    F('M248.500 62C248 72 242 77.500 231 78C221.500 78 217.500 81 218 88L220.500 107H229.500L233 91H258C266 91 265.500 81 262.500 74Q260 68 259.500 62Z', 1.8) + F('M220.500 107C217 109 210 109.500 208 113H229.500V107Z') + S('M220 103.500H230M219.600 100H231', .8) +
    n(12, i => { const [x, y] = [[224, 82], [232, 82], [240, 80], [247, 76], [253, 71], [256, 78], [249, 83], [241, 86], [230, 87], [223, 89], [226, 95], [258, 86]][i]; return `<circle cx="${x}" cy="${y}" r="1.100" fill="currentColor" stroke="none"/>`; }) +
    F('M242.500 43Q254 39 265.500 43L259.500 62H248.500Z', 1.8) + S('M248.500 62H259.500', 2.4) + n(4, i => `<circle cx="${[254, 257.5, 253, 256.5][i]}" cy="${[58, 54.5, 53, 50][i]}" r="1" fill="currentColor" stroke="none"/>`) +
    /* дальняя рука с палеткой */
    arm('M263.500 46L262 65L243 70.500') + F('M225 67L245 69.500L244.500 73L224.500 70.500Z', 1.2) + `<circle cx="229" cy="69.300" r=".9" fill="currentColor" stroke="none"/><circle cx="233" cy="69.800" r=".9" fill="currentColor" stroke="none"/>` +
    /* шея, лицо, парик, ожерелье */
    F('M250.500 32V43H256V32Z') + F('M247 15C244.500 17 244 20 243.500 22L240.500 27L242.700 28.500L242.200 31L243.500 32.500Q243.500 35.500 247 35.500L256 33.500V15Z') + S('M245 23.500Q247.800 21 251 23.500Q247.800 25.500 245 23.500L253.500 24.500M244.500 20.500Q248 18.500 251.500 20.500', 1) + `<circle cx="247.800" cy="23.400" r=".9" fill="currentColor" stroke="none"/>` +
    K('M245.500 16C246.500 7.500 265 5 266 21L267.500 50H258L256.500 33C256.500 25 253 18 245.500 16Z') + `<path stroke="var(--sf)" stroke-width="1" fill="none" d="M259.500 20Q262 32 262 49M263.200 19Q265 32 265.200 49M246.500 13.500Q256 11 265 17"/>` + F('M244 43Q251 50 258 43L256.500 41Q251 45.500 245.500 41.500Z', 1.1) +
    /* эмблема на голове */
    `<g transform="translate(255 -10) scale(.36)"><path fill="none" stroke-width="5.500" d="${HORN}M0 8V52"/>${n(7, i => `<path fill="currentColor" stroke="none" transform="rotate(${r(i * 360 / 7)})" d="M0 -4Q-8 -18 0 -31Q8 -18 0 -4Z"/>`)}</g>` +
    /* пишущая рука */
    `<g class="hw">${arm('M245 46L233 61.500L208 51.500')}${S('M213 57L175 42', 1.8)}${F('M203.500 48.500Q207.500 46.500 210.500 50L209.500 54Q205.500 55 203.500 52Z', 1.2)}</g>`;
  const bask = [[291, 78, -5], [298, 72, 0], [305, 79, 6]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} 100)">${F(`M${x - 3} ${y}V104H${x + 3}V${y}Z`, 1.3)}<ellipse cx="${x}" cy="${y}" rx="3" ry="1.500" fill="var(--sf)" stroke-width="1.200"/></g>`).join('') + F('M285 94H311L308 118H288Z', 1.8) + S('M286 99H310M287 105H309.500M287.500 111H309M292 94L294 118M298 94V118M304 94L302 118', .8);
  const svg = on => `<svg class="sign${on ? ' on' : ''}" viewBox="0 0 340 150" role="img" aria-label="${on ? 'Загрузка' : 'Богиня Сешат пишет, рядом её знак'}"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${emb(62, 80, 1.12)}<g transform="translate(8 31) scale(.98)">${S('M126 118H314', 1.8)}<g transform="translate(14 0)">${slab}</g><g transform="translate(-4 0)">${bask}</g>${lady}</g></g></svg>`;
  root.Sign = { svg };
  /* первый экран, пока читаются остальные файлы и прогресс */
  const tg = root.Telegram && root.Telegram.WebApp;
  if (root.document && (tg && tg.initData ? tg.colorScheme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches)) document.documentElement.dataset.theme = 'dark';
  const app = root.document && root.document.getElementById('app'); if (app && app.dataset.load !== undefined) app.innerHTML = `<div class="load">${svg(1)}</div>`;
})(typeof window === 'undefined' ? globalThis : window);
