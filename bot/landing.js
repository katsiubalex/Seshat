/* Страница бота: выбор темы, пример задания, светлая и тёмная тема. Данные собирает exam/tools/landing.js. */
(function () {
  const T = window.BOT_TOPICS, BOT = 'https://t.me/seshat_exam_bot', root = document.documentElement, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c;
  const I = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const SUN = I('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'), MOON = I('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>');
  const KEY = 'seshat-theme', mq = matchMedia('(prefers-color-scheme: dark)');
  let own = null; try { own = localStorage.getItem(KEY); } catch (e) { /* хранилище закрыто: тема живёт до перезагрузки */ }
  const theme = () => {
    const dark = own === 'dark' || (own !== 'light' && mq.matches); root.dataset.theme = dark ? 'dark' : 'light';
    $('theme').innerHTML = dark ? SUN : MOON; $('theme').setAttribute('aria-label', dark ? 'Светлая тема' : 'Тёмная тема');
    document.querySelector('meta[name=theme-color]').content = dark ? '#111214' : '#EFEFEC';
  };
  $('theme').onclick = () => { own = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY, own); } catch (e) { /* то же */ } theme(); };
  mq.addEventListener('change', theme); theme();

  let cur = T[0];
  $('tabs').innerHTML = T.map(t => `<button class="tab kind-${t.k}" role="radio" data-id="${t.id}">${t.i}<span>${esc(t.t)} <i class="stg ${t.m}">${t.m === 'page' ? 'конспект' : t.m}</i></span><b class="num" aria-label="${t.n} ${plural(t.n, 'вопрос', 'вопроса', 'вопросов')}">${t.n}</b></button>`).join('');
  function show(t) {
    cur = t; root.className = 'kind-' + t.k;
    for (const b of $('tabs').children) { const on = b.dataset.id === t.id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
    $('demo').innerHTML = `<div><h3>${esc(t.t)}</h3><p class="sm mut">${t.n} ${plural(t.n, 'вопрос', 'вопроса', 'вопросов')}. Пример задания: ${esc(t.d.t.toLowerCase())}</p></div>${t.d.svg}
      <p><b>Что отмечено на схеме?</b></p><div class="opts">${t.d.o.map((o, i) => `<button class="opt" data-o="${i}">${esc(o)}</button>`).join('')}</div><p class="res" role="status"></p>
      <details><summary>Разделы курса</summary><ul>${t.u.map(u => `<li>${esc(u)}</li>`).join('')}</ul></details>
      <a class="btn" href="${BOT}?start=${t.id}" target="_blank" rel="noopener">Готовиться в Telegram</a>`;
  }
  $('tabs').onclick = e => {
    const b = e.target.closest('.tab'); if (!b) return; show(T.find(t => t.id === b.dataset.id));
    if (innerWidth < 860) $('demo').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  $('tabs').onkeydown = e => {
    const n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!n) return; e.preventDefault();
    const i = (T.indexOf(cur) + n + T.length) % T.length; show(T[i]); $('tabs').children[i].focus();
  };
  $('demo').onclick = e => {
    const b = e.target.closest('.opt'); if (!b) return; const i = +b.dataset.o, a = cur.d.a;
    $('demo').querySelectorAll('.opt').forEach((x, j) => { x.classList.add(j === a ? 'ok' : j === i ? 'bad' : 'off'); x.setAttribute('aria-disabled', 'true'); });
    $('demo').querySelector('.res').textContent = i === a ? 'Верно.' : `Неверно. Правильный ответ: ${cur.d.o[a].toLowerCase()}.`;
    $('demo').querySelector('.opts').style.pointerEvents = 'none';
  };
  show(cur);
})();
