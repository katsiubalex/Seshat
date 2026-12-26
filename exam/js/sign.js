/* Знак Сешат для служебных экранов: загрузка, проверка, повторение, экзамен, подтверждение.
   Богиня письма и измерений: семь лепестков под опущенными рогами, пальмовые ветви с зарубками для счёта лет и мерная верёвка с узлами между колышками.
   on: загрузка, лепестки загораются по кругу. Без анимации знак виден целиком. */
(function (root) {
  const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join(''), r = v => +v.toFixed(2);
  const pet = i => `<g transform="rotate(${r(i * 360 / 7)})"><g class="sp" style="--i:${i}"><path fill="currentColor" d="M0 -5Q-7.500 -18 0 -31Q7.500 -18 0 -5Z"/><path fill="none" stroke="var(--sf)" stroke-width="1" d="M0 -9V-26"/></g></g>`;
  /* ветвь: стебель, загнутый наружу, зарубки с внешней стороны */
  const rib = s => `<g transform="translate(170 0) scale(${s} 1)"><path class="sd" pathLength="1" d="M88 106V40Q88 20 104 18Q113 18 115 26" stroke-width="2.4"/><path class="sd" pathLength="1" d="M83 106V40Q83 16 104 13" stroke-width=".9"/>` + n(12, i => `<path class="sn" style="--i:${i}" d="M88 ${100 - i * 5}h${i % 4 === 3 ? 11 : 6}" stroke-width="1.6"/>`) + '</g>';
  const svg = on => `<svg class="sign${on ? ' on' : ''}" viewBox="0 0 340 130" role="img" aria-label="${on ? 'Загрузка' : 'Знак Сешат'}"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">` + rib(1) + rib(-1) +
    `<path class="sd" pathLength="1" stroke-width="4" d="M129 60C129 35 138 24 158 24Q163 24 163 19V17a7 7 0 0 1 14 0V19Q177 24 182 24C202 24 211 35 211 60"/>` +
    `<circle class="sc" cx="170" cy="60" r="34.500" stroke-width=".7" stroke-dasharray="2 3"/>` +
    `<path class="ss" stroke-width="5" d="M170 72V104"/></g>` +
    `<g transform="translate(170 60)">` + n(7, pet) + `<circle r="5.500" fill="var(--sf)" stroke="currentColor" stroke-width="2"/><circle r="1.800" fill="currentColor"/></g>` +
    `<g class="sr"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M46 117H294"/>` + n(13, i => `<circle cx="${r(50 + i * 20)}" cy="117" r="2.500" fill="var(--sf)" stroke="currentColor" stroke-width="1.300"/>`) + '</g>' +
    [42, 298].map(x => `<path fill="var(--sf)" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" d="M${x - 3} 109H${x + 3}V121L${x} 128L${x - 3} 121Z"/><path fill="none" stroke="currentColor" stroke-width="1.600" d="M${x - 5} 109H${x + 5}"/>`).join('') + '</svg>';
  root.Sign = { svg };
  /* первый экран, пока читаются остальные файлы и прогресс */
  const tg = root.Telegram && root.Telegram.WebApp;
  if (root.document && (tg && tg.initData ? tg.colorScheme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches)) document.documentElement.dataset.theme = 'dark';
  const app = root.document && root.document.getElementById('app'); if (app && app.dataset.load !== undefined) app.innerHTML = `<div class="load">${svg(1)}</div>`;
})(typeof window === 'undefined' ? globalThis : window);
