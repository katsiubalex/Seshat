/* «Есть замечание?»: снимок экрана, текст поправки и отправка автору через бота (bot/server/worker.mjs, адрес /report).
   Если бот недоступен или приложение открыто в браузере, открывается чат с автором с готовым текстом. */
(function (root) {
  const API = 'https://seshat-bot.katsiubalex.workers.dev/report', MAX = 700;
  const Report = {
    MAX, draft: '',
    /* ссылка на то же место: курс и вопрос */
    url: p => `https://katsiubalex.github.io/Seshat/exam/?c=${encodeURIComponent(p.c)}${p.n ? '&q=' + encodeURIComponent(p.n) : ''}`,
    text: (p, t) => `${p.name}\n${Report.url(p)}\n\n${t}`,
    dm: (dm, p, t) => `${dm}?text=${encodeURIComponent(Report.text(p, t))}`,
    /* рамка задана отступами от краёв поля w × h; угол [x, y] (−1 левый или верхний, 1 правый или нижний) сдвигается на dx, dy */
    frame: (f, x, y, dx, dy, w, h, min = 72) => {
      const lim = (v, other, size) => Math.max(0, Math.min(v, Math.max(0, size - other - min))), n = { ...f };
      if (x < 0) n.l = lim(f.l + dx, f.r, w); else n.r = lim(f.r - dx, f.l, w);
      if (y < 0) n.t = lim(f.t + dy, f.b, h); else n.b = lim(f.b - dy, f.t, h);
      return n;
    },
    /* внутри картинки нет <html> и <body>: их правила переносятся на обёртку, закреплённые панели привязываются к ней же */
    css: s => s.replace(/@font-face\{[^}]*\}/g, '').replace(/(^|[\s,}])body(?=[\s,{:])/g, '$1.shot') + '.foot,.tabs{position:absolute!important}*{animation:none!important;transition:none!important}'
  };
  const data = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  const file = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return data(await r.blob()); };
  const cache = {}, once = u => cache[u] = cache[u] || file(u).catch(e => { delete cache[u]; throw e; });
  async function style() {
    /* стили приложения и формул; из шрифтов KaTeX только те, которыми набраны формулы экзамена, и только если на экране есть формула */
    const math = !!document.querySelector('#app .katex,#bottom .katex'), links = [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).filter(h => math || !h.includes('katex'));
    return (await Promise.all(links.map(async href => {
      const raw = await (await fetch(href)).text(), fonts = (raw.match(/@font-face\{[^}]*\}/g) || []).filter(f => !f.includes('KaTeX_') || /KaTeX_(Main-Regular|Math-Italic|Size[1-4]-Regular)\./.test(f));
      return (await Promise.all(fonts.map(async f => { const u = f.match(/url\(([^)]+)\)/)[1]; return f.replace(/src:[^;}]*/, `src:url(${await once(new URL(u, href).href)})`); }))).join('') + Report.css(raw);
    }))).join('');
  }
  /* копия видимой части экрана снимается сразу, картинка готовится потом; area {x, y, w, h}: только этот участок, без нижней панели */
  Report.shot = area => {
    const H = document.documentElement, w = innerWidth, h = innerHeight, bg = getComputedStyle(document.body).backgroundColor, box = document.createElement('div');
    box.className = 'shot ' + H.className; box.dataset.theme = H.dataset.theme; box.setAttribute('style', `${H.getAttribute('style') || ''};${['--sat', '--sab'].map(k => k + ':' + getComputedStyle(H).getPropertyValue(k)).join(';')};position:relative;width:${w}px;height:${h}px;overflow:hidden`);
    /* отступы под шапку Telegram внутри картинки обнуляются, поэтому переданы числом. Блоки за краем экрана заменены пустыми той же высоты: перенос строк в них не сдвигает видимую часть */
    const near = [], hold = (a, b) => [...a.children].forEach((x, i) => {
      const y = b.children[i], r = x.getBoundingClientRect(), s = getComputedStyle(x); if (!/^(block|flex|grid|list-item)$/.test(s.display) || /absolute|fixed/.test(s.position) || !r.height || x.closest('svg')) return;
      if (r.bottom < -40 || r.top > h + 40) { y.textContent = ''; y.style.cssText += `;box-sizing:border-box;height:${r.height}px;min-height:0;flex:none`; } else hold(x, y);
    });
    for (const id of area ? ['app'] : ['app', 'bottom']) {
      const a = document.getElementById(id), b = a.cloneNode(true), q = 'input,textarea', im = [...a.querySelectorAll('img')]; b.removeAttribute('inert');
      const vals = [...a.querySelectorAll(q)]; b.querySelectorAll(q).forEach((e, i) => { e.setAttribute('value', vals[i].value); if (e.tagName === 'TEXTAREA') e.textContent = vals[i].value; });
      b.querySelectorAll('img').forEach((e, i) => { const r = im[i].getBoundingClientRect(); if (r.bottom > 0 && r.top < h) near.push([e, im[i].currentSrc || im[i].src]); e.removeAttribute('src'); e.removeAttribute('loading'); e.style.height = r.height + 'px'; });
      if (id === 'app') { hold(a, b); b.style.position = 'absolute'; b.style.top = -scrollY + 'px'; b.style.left = a.getBoundingClientRect().left + 'px'; b.style.width = a.offsetWidth + 'px'; b.style.margin = 0; }
      box.append(b);
    }
    const make = async () => {
      const [css] = await Promise.all([style(), ...near.map(async ([e, u]) => e.setAttribute('src', await once(u)))]);
      const st = document.createElement('style'); st.textContent = css; box.prepend(st);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(box)}</foreignObject></svg>`;
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
      const z = area || { x: 0, y: 0, w, h }, k = Math.min(2, 2400 / Math.max(w, h)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = z.w * k; c.height = z.h * k;
      x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, -z.x * k, -z.y * k, w * k, h * k);
      return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/png'));
    };
    return Promise.race([make(), new Promise((_, no) => setTimeout(() => no(new Error('time')), 8000))]).catch(() => null);
  };
  Report.send = async (init, p, t, img) => {
    const f = new FormData(); f.append('init', init); f.append('c', p.c); f.append('n', p.n || ''); f.append('page', p.name); f.append('text', t); if (img) f.append('photo', img, 'screen.png');
    const s = new AbortController(), k = setTimeout(() => s.abort(), 20000);
    try { const r = await fetch(API, { method: 'POST', body: f, signal: s.signal }); const j = r.ok && await r.json(); return j && j.ok === true ? j : null; } catch (e) { return null; } finally { clearTimeout(k); }
  };
  /* выбор места: страница прокручивается под рамкой, углы рамки двигаются; done получает обещание снимка или null */
  let cancel = null;
  Report.stop = () => cancel ? (cancel(), true) : false;
  Report.pick = (tg, done) => {
    const app = document.getElementById('app'), bot = document.getElementById('bottom'), y0 = scrollY, pad = app.style.paddingBottom, el = document.createElement('div');
    let f = { l: 8, t: 8, r: 8, b: 8 }, from = null, swipes = false;
    el.className = 'pick';
    el.innerHTML = `<div class="pz"><div class="pf">${[[-1, -1, 'левый верхний'], [1, -1, 'правый верхний'], [-1, 1, 'левый нижний'], [1, 1, 'правый нижний']].map(([x, y, t]) => `<button data-x="${x}" data-y="${y}" aria-label="Угол рамки: ${t}. Двигается стрелками"></button>`).join('')}</div></div>
      <div class="pb"><p class="sm" role="status">Прокрутите страницу, углы рамки двигаются</p><div class="cb"><button class="btn sec" data-r="no">Отмена</button><button class="btn" data-r="ok">Снять</button></div></div>`;
    const zone = el.querySelector('.pz'), box = el.querySelector('.pf'), draw = () => { box.style.inset = `${f.t}px ${f.r}px ${f.b}px ${f.l}px`; };
    const move = (b, dx, dy, a = f) => { f = Report.frame(a, +b.dataset.x, +b.dataset.y, dx, dy, zone.clientWidth, zone.clientHeight); draw(); };
    const end = area => {
      cancel = null; removeEventListener('keydown', key); el.remove(); app.inert = bot.inert = false; bot.style.visibility = ''; app.style.paddingBottom = pad; scrollTo(0, y0);
      if (swipes) try { tg.enableVerticalSwipes(); } catch (e) { } done(area);
    };
    const key = e => {
      const b = e.target.closest && e.target.closest('.pf button'), d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
      if (e.key === 'Escape') { e.preventDefault(); end(null); } else if (b && d) { e.preventDefault(); move(b, ...d); }
    };
    box.onpointerdown = e => { const b = e.target.closest('button'); if (!b) return; b.setPointerCapture(e.pointerId); from = { b, x: e.clientX, y: e.clientY, f }; };
    box.onpointermove = e => { if (from) move(from.b, e.clientX - from.x, e.clientY - from.y, from.f); };
    box.onpointerup = box.onpointercancel = () => { from = null; };
    el.onclick = e => {
      const b = e.target.closest('[data-r]'); if (!b) return; if (b.dataset.r === 'no') return end(null);
      const r = box.getBoundingClientRect(), pic = Report.shot({ x: r.left, y: r.top, w: r.width, h: r.height }); end(pic);
    };
    try { if (tg && tg.isVersionAtLeast('7.7') && tg.isVerticalSwipesEnabled) { tg.disableVerticalSwipes(); swipes = true; } } catch (e) { }
    app.inert = bot.inert = true; bot.style.visibility = 'hidden'; cancel = () => end(null); addEventListener('keydown', key);
    document.body.append(el); app.style.paddingBottom = el.querySelector('.pb').offsetHeight + 20 + 'px'; draw(); el.querySelector('[data-r=ok]').focus({ preventScroll: true });
  };
  /* без разрешения бот не сможет написать человеку: Telegram спрашивает его один раз */
  const allow = tg => new Promise(ok => {
    try { const u = tg.initDataUnsafe.user; if (u.allows_write_to_pm || !tg.isVersionAtLeast('6.9')) return ok(); tg.requestWriteAccess(() => ok()); setTimeout(ok, 30000); } catch (e) { ok(); }
  });
  /* o: page, dm, tg, inTg, esc */
  Report.open = o => {
    let shot = Report.shot(), hid = false; const d = document.createElement('dialog'), p = o.page, long = document.documentElement.scrollHeight > innerHeight + 40; let img = null, busy = false, url = '';
    d.className = 'dlg'; d.setAttribute('aria-labelledby', 'rep-h');
    const note = o.inTg ? 'Автор получит текст, снимок и ваше имя в Telegram, чтобы ответить.' : 'Откроется чат с автором в Telegram с готовым текстом.';
    d.innerHTML = `<div class="stack"><h2 id="rep-h">Что исправить или добавить?</h2><p class="sm mut">${o.esc(p.name)}</p><textarea class="inp" rows="3" maxlength="${MAX}" aria-label="Сообщение" placeholder="Напишите, с чем не согласны или что предлагаете"></textarea>
      <div class="rshot"><span class="sm mut">Готовлю снимок экрана</span></div>${long ? '<button class="btn sec" data-r="pick">Выбрать место на странице</button>' : ''}<p class="sm mut" role="status">${note}</p><div class="cb"><button class="btn sec" data-r="no">Отмена</button><button class="btn" data-r="go" disabled>${o.inTg ? 'Отправить' : 'Открыть чат'}</button></div></div>`;
    const $ = s => d.querySelector(s), ta = $('textarea'), go = $('[data-r=go]'), st = $('[role=status]'), pic = $('.rshot'); ta.value = Report.draft; go.disabled = !ta.value.trim();
    const put = () => {
      const now = shot; img = null; pic.innerHTML = '<span class="sm mut">Готовлю снимок экрана</span>';
      now.then(b => { if (now !== shot) return; if (url) URL.revokeObjectURL(url); url = ''; img = b; if (!b) return pic.innerHTML = '<span class="sm mut">Снимок не получился. Место в приложении всё равно будет указано.</span>'; url = URL.createObjectURL(b); pic.innerHTML = `<img alt="Снимок экрана" src="${url}">`; });
    };
    const pick = () => { hid = true; ta.blur(); d.close(); Report.pick(o.inTg && o.tg, s => { if (s) { shot = s; put(); } hid = false; d.showModal(); $('[data-r=pick]').focus({ preventScroll: true }); }); };
    put();
    const chat = async () => {
      let copied = false; if (img) try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': img })]); copied = true; } catch (e) { }
      const u = Report.dm(o.dm, p, ta.value.trim()); if (o.inTg) o.tg.openTelegramLink(u); else if (!root.open(u, '_blank')) location.href = u;
      st.textContent = copied ? 'Чат открыт, текст уже в поле ввода. Снимок скопирован: вставьте его в сообщение.' : 'Чат открыт, текст уже в поле ввода. Снимок приложите сами.';
    };
    let mode = o.inTg ? 'send' : 'chat';
    d.oninput = () => { Report.draft = ta.value; go.disabled = busy || !ta.value.trim(); };
    d.onclick = async e => {
      const b = e.target.closest('[data-r]'); if (!b) return e.target === d && !busy && d.close(); if (b.dataset.r === 'no') return d.close(); if (busy) return; if (b.dataset.r === 'pick') return pick();
      if (mode === 'chat') return chat();
      busy = true; go.disabled = true; go.textContent = 'Отправляю'; await shot; await allow(o.tg);
      const ok = await Report.send(o.tg.initData, p, ta.value.trim(), img); busy = false; if (!d.isConnected) return;
      if (ok) { Report.draft = ''; ta.hidden = true; const k = $('[data-r=pick]'); if (k) k.remove(); st.textContent = ok.chat === false ? 'Чтобы получить ответ, откройте чат с @seshat_exam_bot и нажмите «Старт».' : 'Ответ придёт в чат с ботом.'; $('h2').textContent = ok.n ? `Заявка #${ok.n} принята` : 'Заявка отправлена'; go.remove(); $('[data-r=no]').textContent = 'Закрыть'; return; }
      mode = 'chat'; go.disabled = false; go.textContent = 'Открыть чат'; st.textContent = 'Отправить через бота не получилось. Напишите автору в чат: текст уже готов.';
    };
    d.onclose = () => { if (hid || d.open) return; if (url) URL.revokeObjectURL(url); d.remove(); }; document.body.append(d); d.showModal(); ta.focus();
  };
  root.Report = Report;
})(typeof window === 'undefined' ? globalThis : window);
