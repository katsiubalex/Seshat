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
  const arm = d => `<path fill="none" stroke-width="7" d="${d}"/><path fill="none" stroke="var(--sf)" stroke-width="4.200" d="${d}"/>`;
  /* знаки письма: вода, солнце, перо, хлеб, глаз, анх, дом, сосуд */
  const G = ['M-5 -1l2 -3 2 3 2 -3 2 3 2 -3M-5 4l2 -3 2 3 2 -3 2 3 2 -3', 'M-4.500 0a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0 -9 0M-.6 0h1.200', 'M-1 5V-2Q-1 -6 2 -6Q3 -2 -1 1', 'M-4.500 3Q-4 -4 0 -4Q4 -4 4.500 3Z', 'M-5.500 0Q0 -5 5.500 0Q0 4 -5.500 0M-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M1 2.500L3 6', 'M0 6V0M-3.500 0H3.500M0 0Q-3.500 -6 0 -6Q3.500 -6 0 0', 'M-1.500 4H-5V-4H5V4H1.500', 'M-2 -5H2M-1.500 -5Q-5 0 -2.500 5H2.500Q5 0 1.500 -5'];
  const slab = F('M126 118V34Q126 18 146 18Q166 18 166 34V118Z', 1.8) + F('M120 112H172V118H120Z') + S('M130 106V35Q130 22 146 22Q162 22 162 35V106ZM146 36V106M130 36H162', .8) + S('M136 31q5 -5 10 -1q5 -4 10 1M146 30v-3', .9) + n(10, i => `<g transform="translate(${i < 5 ? 154 : 138} ${44 + i % 5 * 13.200})"><path class="gl1" style="--i:${i}" fill="none" stroke-width="1.200" d="${G[[0, 5, 1, 7, 2, 4, 3, 0, 6, 5][i]]}"/></g>`);
  const lady = F('M236 91H280V118H236Z', 1.8) + F('M272 91V74Q276 71 280 74V91') + S('M241 96H275V113H241ZM258 96V113', .8) + S('M245 100v9M250 100v9M263 104.500h8M267 100v9', .9) + F('M184 113H226V118H184Z') +
    /* платье и шкура */
    F('M246 60C243 71 236 75 222 75C211 75 207 79 208 86L213 107H226L230 91H262C271 91 270 80 266 72Q263 66 262 60Z', 1.8) + F('M213 107C209 109 200 109 198 113H226V107Z') + S('M212.300 103.500H227M211.500 100H228', .8) +
    n(13, i => { const [x, y] = [[216, 80], [224, 79], [232, 80], [241, 77], [250, 72], [257, 78], [248, 83], [238, 86], [227, 86], [217, 88], [221, 95], [260, 86], [254, 66]][i]; return `<circle cx="${x}" cy="${y}" r="1.300" fill="currentColor" stroke="none"/>`; }) +
    F('M238 43Q254 38 270 43L262 61H246Z', 1.8) + S('M246 61H262', 2.6) + n(4, i => `<circle cx="${[253, 257, 252, 259][i]}" cy="${[56, 53, 51, 57][i]}" r="1.100" fill="currentColor" stroke="none"/>`) +
    /* дальняя рука с палеткой */
    arm('M267 46L265 65L243 70') + F('M224 66.500L245 69L244.500 73L223.500 70.500Z', 1.2) + `<circle cx="228" cy="69" r=".9" fill="currentColor" stroke="none"/><circle cx="232" cy="69.500" r=".9" fill="currentColor" stroke="none"/>` +
    /* шея, лицо, парик, ожерелье */
    F('M250 32V43H258V32Z') + F('M247 15C244 17 243.500 20 243 22L239.500 27L242 28.500L241.500 31L243 32.500Q243 36 247 36L257 34V15Z') + S('M244.500 23.500Q247.500 21 251 23.500Q247.500 25.500 244.500 23.500L254 24.500M244 20.500Q248 18.500 252 20.500', 1) + `<circle cx="247.500" cy="23.400" r=".9" fill="currentColor" stroke="none"/>` +
    K('M245 16C246 7 269 4 270 21L272 49H260L258 33C258 25 254 18 245 16Z') + `<path stroke="var(--sf)" stroke-width="1" fill="none" d="M262 20Q265 32 265 48M266.500 18Q268.500 32 268.700 48M246 13.500Q257 11 269 17"/>` + F('M241 43Q250 51 260 43L258 41Q250 46 243 41.500Z', 1.1) +
    /* эмблема на голове */
    `<g transform="translate(257 -10) scale(.36)"><path fill="none" stroke-width="5.500" d="${HORN}M0 8V52"/>${n(7, i => `<path fill="currentColor" stroke="none" transform="rotate(${r(i * 360 / 7)})" d="M0 -4Q-8 -18 0 -31Q8 -18 0 -4Z"/>`)}</g>` +
    /* пишущая рука */
    `<g class="hw">${arm('M241 46L227 62L196 50')}${S('M202 57L166 41', 1.8)}${F('M192 47.500Q196 45 199 48.500L198 53Q194 54 192 51Z', 1.2)}</g>`;
  const bask = [[291, 78, -5], [298, 72, 0], [305, 79, 6]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} 100)">${F(`M${x - 3} ${y}V104H${x + 3}V${y}Z`, 1.3)}<ellipse cx="${x}" cy="${y}" rx="3" ry="1.500" fill="var(--sf)" stroke-width="1.200"/></g>`).join('') + F('M285 94H311L308 118H288Z', 1.8) + S('M286 99H310M287 105H309.500M287.500 111H309M292 94L294 118M298 94V118M304 94L302 118', .8);
  const svg = on => `<svg class="sign${on ? ' on' : ''}" viewBox="0 0 340 150" role="img" aria-label="${on ? 'Загрузка' : 'Богиня Сешат пишет, рядом её знак'}"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${emb(62, 80, 1.12)}<g transform="translate(12 31) scale(.98)">${S('M112 118H318', 1.8)}<g transform="translate(5 0)">${slab}</g>${bask}${lady}</g></g></svg>`;
  root.Sign = { svg };
  /* первый экран, пока читаются остальные файлы и прогресс */
  const tg = root.Telegram && root.Telegram.WebApp;
  if (root.document && (tg && tg.initData ? tg.colorScheme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches)) document.documentElement.dataset.theme = 'dark';
  const app = root.document && root.document.getElementById('app'); if (app && app.dataset.load !== undefined) app.innerHTML = `<div class="load">${svg(1)}</div>`;
})(typeof window === 'undefined' ? globalThis : window);
