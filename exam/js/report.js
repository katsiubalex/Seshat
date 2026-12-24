/* «Не согласны или нашли ошибку?»: снимок экрана, текст поправки и отправка автору через бота (bot/server/worker.mjs, адрес /report).
   Если бот недоступен или приложение открыто в браузере, открывается чат с автором с готовым текстом. */
(function (root) {
  const API = 'https://seshat-bot.katsiubalex.workers.dev/report', MAX = 700;
  const Report = {
    MAX, draft: '',
    /* ссылка на то же место: курс и вопрос */
    url: p => `https://katsiubalex.github.io/Seshat/exam/?c=${encodeURIComponent(p.c)}${p.n ? '&q=' + encodeURIComponent(p.n) : ''}`,
    text: (p, t) => `${p.name}\n${Report.url(p)}\n\n${t}`,
    dm: (dm, p, t) => `${dm}?text=${encodeURIComponent(Report.text(p, t))}`,
    /* внутри картинки нет <html> и <body>: их правила переносятся на обёртку, закреплённые панели привязываются к ней же */
    css: s => s.replace(/@font-face\{[^}]*\}/g, '').replace(/(^|[\s,}])body(?=[\s,{:])/g, '$1.shot') + '.foot,.tabs{position:absolute!important}*{animation:none!important;transition:none!important}'
  };
  const data = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  const file = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return data(await r.blob()); };
  const cache = {}, once = u => cache[u] = cache[u] || file(u).catch(e => { delete cache[u]; throw e; });
  async function style() {
    const href = document.querySelector('link[rel=stylesheet]').href, raw = await (await fetch(href)).text(), fonts = raw.match(/@font-face\{[^}]*\}/g) || [];
    return (await Promise.all(fonts.map(async f => { const u = f.match(/url\(([^)]+)\)/)[1]; return f.replace(u, await once(new URL(u, href).href)); }))).join('') + Report.css(raw);
  }
  /* копия видимой части экрана снимается сразу, картинка готовится потом */
  Report.shot = () => {
    const H = document.documentElement, w = innerWidth, h = innerHeight, bg = getComputedStyle(document.body).backgroundColor, box = document.createElement('div');
    box.className = 'shot ' + H.className; box.dataset.theme = H.dataset.theme; box.setAttribute('style', `${H.getAttribute('style') || ''};position:relative;width:${w}px;height:${h}px;overflow:hidden`);
    const near = [];
    for (const id of ['app', 'bottom']) {
      const a = document.getElementById(id), b = a.cloneNode(true), q = 'input,textarea', im = [...a.querySelectorAll('img')];
      const vals = [...a.querySelectorAll(q)]; b.querySelectorAll(q).forEach((e, i) => { e.setAttribute('value', vals[i].value); if (e.tagName === 'TEXTAREA') e.textContent = vals[i].value; });
      b.querySelectorAll('img').forEach((e, i) => { const r = im[i].getBoundingClientRect(); if (r.bottom > 0 && r.top < h) near.push([e, im[i].currentSrc || im[i].src]); e.removeAttribute('src'); e.removeAttribute('loading'); e.style.height = r.height + 'px'; });
      if (id === 'app') { b.style.position = 'absolute'; b.style.top = -scrollY + 'px'; b.style.left = a.getBoundingClientRect().left + 'px'; b.style.width = a.offsetWidth + 'px'; b.style.margin = 0; }
      box.append(b);
    }
    const make = async () => {
      const [css] = await Promise.all([style(), ...near.map(async ([e, u]) => e.setAttribute('src', await once(u)))]);
      const st = document.createElement('style'); st.textContent = css; box.prepend(st);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(box)}</foreignObject></svg>`;
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
      const k = Math.min(2, 2400 / Math.max(w, h)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w * k; c.height = h * k;
      x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/png'));
    };
    return Promise.race([make(), new Promise((_, no) => setTimeout(() => no(new Error('time')), 8000))]).catch(() => null);
  };
  Report.send = async (init, p, t, img) => {
    const f = new FormData(); f.append('init', init); f.append('c', p.c); f.append('n', p.n || ''); f.append('page', p.name); f.append('text', t); if (img) f.append('photo', img, 'screen.png');
    const s = new AbortController(), k = setTimeout(() => s.abort(), 20000);
    try { const r = await fetch(API, { method: 'POST', body: f, signal: s.signal }); return r.ok && (await r.json()).ok === true; } catch (e) { return false; } finally { clearTimeout(k); }
  };
  /* o: page, dm, tg, inTg, esc */
  Report.open = o => {
    const shot = Report.shot(), d = document.createElement('dialog'), p = o.page; let img = null, busy = false, url = '';
    d.className = 'dlg'; d.setAttribute('aria-labelledby', 'rep-h');
    const note = o.inTg ? 'Автор получит текст, снимок и ваше имя в Telegram, чтобы ответить.' : 'Откроется чат с автором в Telegram с готовым текстом.';
    d.innerHTML = `<div class="stack"><h2 id="rep-h">Что здесь не так?</h2><p class="sm mut">${o.esc(p.name)}</p><textarea class="inp" rows="4" maxlength="${MAX}" aria-label="Поправка" placeholder="Напишите, с чем не согласны и как правильно"></textarea>
      <div class="rshot"><span class="sm mut">Готовлю снимок экрана</span></div><p class="sm mut" role="status">${note}</p><div class="cb"><button class="btn sec" data-r="no">Отмена</button><button class="btn" data-r="go" disabled>${o.inTg ? 'Отправить' : 'Открыть чат'}</button></div></div>`;
    const $ = s => d.querySelector(s), ta = $('textarea'), go = $('[data-r=go]'), st = $('[role=status]'), pic = $('.rshot'); ta.value = Report.draft; go.disabled = !ta.value.trim();
    shot.then(b => { img = b; if (!b) return pic.innerHTML = '<span class="sm mut">Снимок не получился. Место в приложении всё равно будет указано.</span>'; url = URL.createObjectURL(b); pic.innerHTML = `<img alt="Снимок экрана" src="${url}">`; });
    const chat = async () => {
      let copied = false; if (img) try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': img })]); copied = true; } catch (e) { }
      const u = Report.dm(o.dm, p, ta.value.trim()); if (o.inTg) o.tg.openTelegramLink(u); else if (!root.open(u, '_blank')) location.href = u;
      st.textContent = copied ? 'Чат открыт, текст уже в поле ввода. Снимок скопирован: вставьте его в сообщение.' : 'Чат открыт, текст уже в поле ввода. Снимок приложите сами.';
    };
    let mode = o.inTg ? 'send' : 'chat';
    d.oninput = () => { Report.draft = ta.value; go.disabled = busy || !ta.value.trim(); };
    d.onclick = async e => {
      const b = e.target.closest('[data-r]'); if (!b) return e.target === d && !busy && d.close(); if (b.dataset.r === 'no') return d.close(); if (busy) return;
      if (mode === 'chat') return chat();
      busy = true; go.disabled = true; go.textContent = 'Отправляю'; await shot;
      const ok = await Report.send(o.tg.initData, p, ta.value.trim(), img); busy = false; if (!d.isConnected) return;
      if (ok) { Report.draft = ''; ta.hidden = true; st.textContent = 'Ответ автора придёт в чат с ботом.'; $('h2').textContent = 'Замечание отправлено'; go.remove(); $('[data-r=no]').textContent = 'Закрыть'; return; }
      mode = 'chat'; go.disabled = false; go.textContent = 'Открыть чат'; st.textContent = 'Отправить через бота не получилось. Напишите автору в чат: текст уже готов.';
    };
    d.onclose = () => { if (url) URL.revokeObjectURL(url); d.remove(); }; document.body.append(d); d.showModal(); ta.focus();
  };
  root.Report = Report;
})(typeof window === 'undefined' ? globalThis : window);
