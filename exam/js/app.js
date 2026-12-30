/* Сешат: экзамен. Экраны и логика заданий. Данные в data.js, модели в sims.js, схемы в figures.js. */
(function () {
  const D = window.SESHAT_EXAM, C = D.courses, tg = Store.tg, app = document.getElementById('app'), bot = document.getElementById('bottom');
  Lesson.hide(C, new URLSearchParams(location.search).get('demo') === 'step');
  const TICKETS = [[1, 11, 28], [2, 13, 27], [3, 14, 30], [4, 15, 29], [5, 16, 31], [6, 18, 34], [7, 19, 35], [8, 20, 36], [9, 21, 25], [10, 24, 26], [1, 11, 24], [2, 13, 30], [5, 17, 35], [19, 22, 21], [23, 15, 9], [33, 25, 26]];
  const BOT = 'https://t.me/seshat_exam_bot', DM = 'https://t.me/katsiubalex_DM';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = (v, n = 1) => v.toLocaleString('ru-RU', { maximumFractionDigits: n, minimumFractionDigits: 0 });
  const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; };
  const full = n => n.includes('.') ? `Коллоквиум ${n[0]}, вопрос ${n.slice(2)}` : n[0] === 'П' ? `Практический вопрос ${n.slice(1)}` : `Вопрос ${label(n)}`;
  const label = n => n.replace(/[a-zа-я]$/i, '');
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    path: I('<path d="M6 3v18M6 7h12M6 14h9"/><circle cx="6" cy="7" r="2" fill="currentColor"/><circle cx="6" cy="14" r="2" fill="currentColor"/>'), rev: I('<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>'),
    exam: I('<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>'), me: I('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
    x: I('<path d="M6 6l12 12M18 6L6 18"/>'), back: I('<path d="M15 5l-7 7 7 7"/>'), down: I('<path d="M6 9l6 6 6-6"/>'), cal: I('<path d="M5 6h14v14H5zM5 10.5h14M9 3.5V8M15 3.5V8"/>'), fwd: I('<path d="M9 5l7 7-7 7"/>'), ok: I('<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.6"/>')
  };
  const EXTRA = {
    dose: '<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="24" r="13" fill="currentColor" fill-opacity=".13"/><path d="M25 16l16 8-16 8zM4 24h15M45 24h15"/></svg>',
    sludge: '<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 12h30l14 8v8l-14 8H10z" fill="currentColor" fill-opacity=".13"/><path d="M4 24h56M16 14l4 20M25 14l4 20M34 14l4 20M43 17l2 14M50 30v12M14 36v8"/></svg>'
  };
  /* значок шага технологической цепочки: первое совпадение по названию */
  const STEP = [[/вторичн/i, 'sec'], [/тонкослой/i, 'lamella'], [/отстойник|отстаивание|септик/i, 'primary'], [/барабанн|микрофильтр/i, 'drum'], [/реш[её]т|сетк|сита|механическая установка/i, 'screens'], [/песколов|гидроциклон/i, 'sand'], [/нефте/i, 'grease'], [/аэротенк|^аэробная|станция аэрации|биологическ/i, 'at'], [/аноксид|денитриф/i, 'mle'], [/анаэроб/i, 'a2o'], [/мембран/i, 'mbr'], [/биоротор/i, 'mbbr'], [/окислители$/i, 'tf'], [/сорбц/i, 'gac'], [/фильтр |фильтр$|осветлитель$|префильтр|доочистка/i, 'filter'], [/взвешенным/i, 'reag'], [/ультрафиолет|ламп/i, 'uv'], [/озон/i, 'ozone'], [/гипохлорит|электролиз/i, 'hypo'], [/хлор|обеззараж/i, 'hypo'], [/камера хлопь|смеситель|реагенты|растворный|расходный бак|известкового/i, 'coag'], [/дозатор|наладка доз|насос/i, 'dose'], [/декантер|обезвоживание|кек|кондиционир|уплотн|осадок|избыточный ил/i, 'sludge'], [/метантенк|стабилизация/i, 'uasb'], [/усреднит|регулирующая|рчв|резервуар/i, 'equal']];
  const stepIcon = (t, f) => { if (/грязевик|электрофильтр|хлоратор/i.test(t) || t === 'Фильтр' && f.some(x => /испаритель|компрессор/i.test(x))) return ''; const m = STEP.find(([r]) => r.test(t)); return m && (EXTRA[m[1]] || SeshatIcons.icon(m[1], 40)) || ''; };
  const icon = id => Pictos.svg(id) || EXTRA[id] || SeshatIcons.icon(id, 46);
  const hap = t => { try { if (Store.inTg) t === 'sel' ? tg.HapticFeedback.selectionChanged() : tg.HapticFeedback.notificationOccurred(t); } catch (e) { } };
  const ts = () => Store.s.meta;
  const cur = () => C.find(c => c.id === ts().c) || C[0];
  const Q = (c, n) => c.q.find(q => q.n === String(n));
  /* нормативные документы стоят своим разделом как материал темы: полное название и о чём документ, без ссылок; адреса и пункты стоят в «Источниках» */
  /* книги, статьи и паспорта машин нормами не являются: их полное название и описание стоят в «Источниках» */
  const BOOK = new Set('sam81 me14 hen iwa20 rudn cher bgau bgau5 saf15 vol08 nrc40 iwa250 wrc186 susu kpm gstu09 knzd ppv18 amel09 bstu klyach suez yuh prol enc92 eipc tar26 gaz10 mirv rpnv zelk megs telr gkhp geol pmi spb300 kombi rospipe drag mpei salm omsk'.split(' '));
  const isDoc = ([k]) => D.src[k][2] && !BOOK.has(k);
  const docs = q => q.s.filter(isDoc).map(([k]) => { const [, , t, a] = D.src[k]; return `<div><dt>${nb(t)}</dt><dd>${nb(a)}</dd></div>`; }).join('');
  const srcs = q => q.s.map(([k, d]) => { const s = D.src[k]; return `<li>${s[1] ? `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>` : esc(s[0])}${d ? ', ' + esc(d) : ''}${BOOK.has(k) && s[2] ? `<small class="bk">${nb(s[2])}. ${nb(s[3])}</small>` : ''}</li>`; }).join('');
  /* место в списке вопросов каждого курса: число пикселей или номер вопроса, к которому нужно вернуться */
  const pos = {};
  let tab = 'path', view = null, filter = '', L = null, E = null, timer = 0;

  /* оформление */
  function theme() {
    const m = ts().theme, t = m === 'auto' ? (Store.inTg ? tg.colorScheme : matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : m;
    document.documentElement.dataset.theme = t; const bg = t === 'dark' ? '#111214' : '#EFEFEC';
    document.querySelector('meta[name=theme-color]').content = bg;
    if (Store.inTg) try { tg.setHeaderColor(bg); tg.setBackgroundColor(bg); tg.setBottomBarColor && tg.isVersionAtLeast('7.10') && tg.setBottomBarColor(bg); } catch (e) { }
  }
  /* правило 32 AGENTS.md: окна без рисунка нет; если экран не дал своего, ставится знак Сешат */
  const ILL = /class="(fig|hero|unit|card pic)[ "]|src="\.\/img\//;
  const illus = html => ILL.test(html) ? html : /<\/h1>(<\/div>)?/.test(html) ? html.replace(/<\/h1>(<\/div>)?/, m => m + sgn()) : /<div class="stack[^>]*>/.test(html) ? html.replace(/<div class="stack[^>]*>/, m => m + sgn()) : html + sgn();
  /* замечание автору: кнопка внизу каждого экрана, место называется так, чтобы его можно было найти */
  const REP = `<button class="rep" data-a="report" aria-haspopup="dialog">${I('<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>')}<span>Есть замечание?</span></button>`;
  function where() {
    const c = cur(), q = L ? L.q || L.cur && L.cur.q : view && view.t === 'q' ? Q(c, view.n) : view && view.t === 'E' && E.ns.length === 1 ? Q(c, E.ns[0]) : null;
    const h = [...app.querySelectorAll('h1,h2,h3')].map(e => Tex.read(e).trim()).find(Boolean) || '', part = L ? { lesson: 'урок', review: 'повторение', test: 'тест' }[L.mode] + (L.i < L.steps.length ? `, шаг ${L.i + 1}` : ', итог') : view ? { q: 'страница вопроса', E: E && E.t, src: 'источники' }[view.t] : { path: 'список вопросов', rev: 'повторение', exam: 'экзамен', me: 'настройки' }[tab];
    return { c: c.id, n: q ? q.n : '', name: [c.t, q && full(q.n), part].filter(Boolean).join(', ') + (h ? `: «${h.slice(0, 90)}»` : '') };
  }
  function show(html, foot, keep) {
    const y = scrollY; document.body.classList.remove('tipon'); app.innerHTML = illus(html); app.insertAdjacentHTML('beforeend', REP); bot.innerHTML = foot || '';
    const f = bot.firstElementChild; app.style.paddingBottom = f ? f.offsetHeight + 20 + 'px' : '';
    scrollTo(0, keep ? y : 0);
    if (Store.inTg) try { view ? tg.BackButton.show() : tg.BackButton.hide(); L && L.mode !== 'lesson' ? tg.enableClosingConfirmation() : tg.disableClosingConfirmation(); if (tg.isVersionAtLeast('7.7')) L ? tg.disableVerticalSwipes() : tg.enableVerticalSwipes(); } catch (e) { }
  }
  const tabs = () => {
    const n = Store.due(cur().id).length;
    return `<nav class="tabs"><div>${[['path', 'Курс'], ['rev', 'Повторение'], ['exam', 'Экзамен'], ['me', 'Настройки']].map(([k, t]) => `<button data-a="tab" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}>${IC[k]}${t}${k === 'rev' && n ? `<em>${n}</em>` : ''}</button>`).join('')}</div></nav>`;
  };
  const head = t => `<div class="lt"><button class="ib" data-a="back" aria-label="Назад">${IC.back}</button><h1>${t}</h1></div>`;
  const doneN = c => c.q.filter(q => (Store.rec(c.id, q.n) || [0])[0]).length;
  const nextOf = c => c.u.flatMap(u => u.q).find(n => !(Store.rec(c.id, n) || [0])[0]);
  const daysLeft = iso => iso ? Store.day(Dates.parse(iso)) - Store.day() : null;
  function planText(c, iso = ts().ex[c.id]) {
    const d = daysLeft(iso), left = c.q.length - doneN(c);
    if (d === null) return ''; if (d < 0) return 'Экзамен прошёл';
    if (d === 0) return 'Экзамен сегодня'; if (d === 1) return left ? `Экзамен завтра, осталось ${left} ${plural(left, 'вопрос', 'вопроса', 'вопросов')}` : 'Экзамен завтра. Все вопросы пройдены'; const w = `До экзамена ${d} ${plural(d, 'день', 'дня', 'дней')}`;
    if (!left) return `${w}. Все вопросы пройдены`; const k = Math.ceil(left / d); return `${w}: по ${k} ${plural(k, 'вопросу', 'вопроса', 'вопросов')} в день`;
  }

  /* состояние вопроса, одно для списка и страницы вопроса: пройден, пройден и пора повторить, начат, не начат (без подписи) */
  function state(c, q) {
    const r = Store.rec(c.id, q.n), g = Lesson.has(c, q) && Lesson.find(Store.s.go.l, c.id, q.n), d = r ? r[2] - Store.day() : 0;
    if (g) { const p = Math.max(4, Math.round(100 * Math.min(g.i, g.k) / g.k)); return { k: r && r[0] ? 'on' : 'part', p, i: '', t: `${r && r[0] ? 'Пройден, повторение начато' : 'Начат'}: ${Lesson.step(g)}`, s: 'part' }; }
    if (r && r[0]) return d <= 0 ? { k: 'on', i: '↻', t: 'Пройден, пора повторить', s: 'weak' } : { k: 'on', i: '✓', t: `Пройден, повторение через ${d} ${plural(d, 'день', 'дня', 'дней')}`, s: 'done' };
    return r ? { k: '', i: '↻', t: 'Не пройден, нужно повторить', s: 'weak' } : null;
  }
  const stText = s => s ? `<span class="pst ${s.s}"${s.p ? ` style="--p:${s.p}"` : ''}><i aria-hidden="true">${s.i}</i>${s.t}</span>` : '';
  /* курс */
  function vPath(typing) {
    const c = cur(), dn = doneN(c), next = nextOf(c), day = Store.day(), f = filter.trim().toLowerCase();
    let body = '';
    c.u.forEach(u => {
      const qs = u.q.map(n => Q(c, n)).filter(q => !f || q.t.toLowerCase().includes(f) || label(q.n).toLowerCase() === f || label(q.n).endsWith('.' + f)); if (!qs.length) return;
      const k = u.q.filter(n => (Store.rec(c.id, n) || [0])[0]).length;
      body += `<section><div class="unit"><span class="ic">${icon(u.i)}</span><div class="g"><h2>${esc(u.t)}</h2><span class="sm mut">Пройдено <span class="num">${k}</span> из <span class="num">${u.q.length}</span></span></div></div><div class="nodes">` +
        qs.map(q => { const s = state(c, q); return `<button class="node ${s ? s.k : ''} ${q.n === next && !f ? 'next' : ''}"${s && s.p ? ` style="--p:${s.p}"` : ''} data-a="q" data-v="${q.n}"><span class="dot num">${label(q.n)}</span><span class="tx">${q.l ? '<span class="st sm">Урок с тренажёром' + mark(q.l.ok ? 'alpha' : 'beta') + '</span>' : ''}${pMark(q) && `<span class="st sm">Вопрос готов${pMark(q)}</span>`}<span class="tt">${esc(q.t)}</span>${stText(s)}</span></button>`; }).join('') + '</div></section>';
    });
    /* одна кнопка к делу: начатый урок, если его нет, следующий непройденный вопрос */
    const g = Lesson.last(Store.s.go.l.filter(e => Lesson.has(c, Q(c, e.n))), c.id), go = g ? g.n : next, on = go && g && go === g.n;
    const card = go && !f ? `<section class="card stack" style="gap:10px"><p class="sm mut">${on ? `${full(go)}, ${Lesson.step(g)}` : full(go)}</p><h3 class="cl">${esc(Q(c, go).t)}</h3><button class="btn" data-a="${on ? 'go' : 'nextq'}" data-v="${go}">${on ? 'Продолжить урок' : Lesson.has(c, Q(c, go)) ? dn ? 'Следующий урок' : 'Открыть урок' : dn ? 'Следующий вопрос' : 'Открыть вопрос'}</button></section>` : '';
    const p = planText(c);
    show(`<header class="top"><img src="./assets/seshat-icon.svg" alt="Сешат"><button class="course" data-a="courses" aria-haspopup="dialog"><b>${esc(c.t)}${cMark(c)}</b>${IC.down}</button>${ts().streak ? `<span class="streak"><b class="num">${ts().streak}</b><span class="sm mut">${plural(ts().streak, 'день', 'дня', 'дней')}</span></span>` : ''}</header>
      <div class="stack" style="margin-top:14px;gap:8px"><div class="bar" role="progressbar" aria-label="Пройдено" aria-valuenow="${dn}" aria-valuemax="${c.q.length}"><i style="width:${100 * dn / c.q.length}%"></i></div>
      <p class="sm mut">Пройдено ${dn} из ${c.q.length}</p>
      <button class="exd" data-a="date" data-v="${c.id}" aria-haspopup="dialog">${IC.cal}<span>${p || 'Указать дату экзамена'}</span></button>
      ${card}
      <input class="inp" id="find" type="search" placeholder="Номер или слово из вопроса" aria-label="Поиск вопроса" value="${esc(filter)}"></div>
      <div id="line">${body || '<p class="mut" style="padding:24px 0">Такого вопроса нет в этом курсе.</p>'}</div>`, tabs(), typing);
    if (typing) return; const at = pos[c.id];
    if (typeof at === 'string') app.querySelector(`.node[data-v="${at}"]`)?.scrollIntoView({ block: 'center' }); else scrollTo(0, at || 0);
  }
  /* курс, тождественный модулю платформы, берёт его пиктограмму (c.g из js/modules.js), остальные свою */
  /* готовность: метку курса задаёт BETA в tools/build.py; урок до приёмки заказчиком beta, после неё alpha (content/approved.json) */
  const mark = t => t === 'page' ? ' <span class="stg page" title="Вопрос готов, урока пока нет">конспект</span>' : ` <span class="stg ${t}">${t}</span>`,
    /* у вопроса с открытым уроком стоит метка урока, вторая рядом не нужна */ pMark = q => q.pg && !q.l ? mark('page') : '', cMark = c => mark(c.st);
  const cIcon = c => Pictos.glyph(c.g || Pictos.G[c.id]);
  function dlgCourses() {
    const d = document.createElement('dialog'); d.className = 'dlg';
    d.innerHTML = `<h2>Курсы</h2><div class="list" style="margin-top:8px">${C.map(c => { const n = doneN(c); return `<button class="li kind-${c.k}" data-c="${c.id}"${c.id === cur().id ? ' aria-current="true"' : ''}><span class="cic">${cIcon(c)}</span><span class="g" style="flex:1"><b>${esc(c.t)}${cMark(c)}</b><span class="bar" style="display:block;margin-top:8px"><i style="width:${100 * n / c.q.length}%"></i></span></span><span class="sm mut num" style="width:auto">${n}/${c.q.length}</span></button>`; }).join('')}</div>`;
    d.onclick = e => { const b = e.target.closest('[data-c]'); if (b) { ts().c = b.dataset.c; Store.saveMeta(); filter = ''; delete pos[ts().c]; d.close(); render(); } else if (e.target === d) d.close(); };
    d.onclose = () => d.remove(); document.body.append(d); d.showModal(); d.querySelector('[aria-current]').focus(); /* иначе окно само ставит фокус на первый курс списка */
  }

  /* дата экзамена: свой календарь, потому что поле type=date сохраняло год после каждой цифры */
  function dlgDate(id) {
    const c = C.find(x => x.id === id), today = Dates.of(new Date()), t0 = Dates.parse(today), MAX = 24, saved = ts().ex[id];
    let sel = saved && saved >= today ? saved : null, foc = sel || today, d0 = Dates.parse(foc), y = d0.getFullYear(), m = d0.getMonth();
    const off = () => (y - t0.getFullYear()) * 12 + m - t0.getMonth(), d = document.createElement('dialog'); d.className = 'dlg cal'; d.setAttribute('aria-labelledby', 'cal-h');
    const draw = f => {
      const g = Dates.grid(y, m).map(s => s ? `<button class="cd num" data-d="${s}" ${s < today ? 'disabled' : ''} ${s === today ? 'aria-current="date"' : ''} aria-pressed="${s === sel}" tabindex="${s === foc ? 0 : -1}" aria-label="${Dates.text(s)}, ${Dates.wday(s)}">${+s.slice(8)}</button>` : '<i></i>').join('');
      d.innerHTML = `<div class="stack"><div class="row"><span class="cic">${cIcon(c)}</span><div class="g"><h2 id="cal-h">Дата экзамена</h2><p class="sm mut">${esc(c.t)}</p></div></div>
        <div class="cn"><button class="ib" data-m="-1" aria-label="Предыдущий месяц" ${off() > 0 ? '' : 'disabled'}>${IC.back}</button><b aria-live="polite">${Dates.month(y, m)}</b><button class="ib" data-m="1" aria-label="Следующий месяц" ${off() < MAX ? '' : 'disabled'}>${IC.fwd}</button></div>
        <div class="cg">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(x => `<span class="sm mut" aria-hidden="true">${x}</span>`).join('')}${g}</div>
        <p class="cp" role="status">${sel ? `<b>${Dates.text(sel)}, ${Dates.wday(sel)}</b><span class="sm mut">${planText(c, sel)}</span>` : '<span class="mut">Выберите день</span>'}</p>
        <div class="cb">${saved ? '<button class="btn sec" data-x="1">Убрать дату</button>' : ''}<button class="btn" data-s="1" ${sel ? '' : 'disabled'}>Сохранить</button></div></div>`;
      if (f) d.querySelector(f)?.focus();
    };
    const save = v => { if (v) ts().ex[id] = v; else delete ts().ex[id]; Store.saveMeta(); d.close(); render(); app.querySelector(`[data-a=date][data-v=${id}]`)?.focus({ preventScroll: true }); };
    const go = (n, f) => { const k = new Date(y, m + n, 1); y = k.getFullYear(); m = k.getMonth(); const own = Dates.grid(y, m).filter(s => s && s >= today); foc = own.includes(sel) ? sel : own[0]; draw(f); };
    const pick = s => { sel = foc = s; hap('sel'); draw(`[data-d="${s}"]`); };
    d.onclick = e => {
      const b = e.target.closest('button'); if (!b) return e.target === d && d.close();
      if (b.dataset.m) { go(+b.dataset.m, `[data-m="${b.dataset.m}"]:not([disabled])`); } else if (b.dataset.d) pick(b.dataset.d); else if (b.dataset.x) save(null); else if (b.dataset.s) save(sel);
    };
    d.onkeydown = e => {
      const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!n || !e.target.dataset.d) return; e.preventDefault();
      const s = Dates.shift(foc, n), k = Dates.parse(s); if (s < today || (k.getFullYear() - t0.getFullYear()) * 12 + k.getMonth() - t0.getMonth() > MAX) return;
      foc = s; y = k.getFullYear(); m = k.getMonth(); draw(`[data-d="${s}"]`);
    };
    d.onclose = () => d.remove(); draw(); document.body.append(d); d.showModal(); d.querySelector(`[data-d="${foc}"]`)?.focus();
  }

  /* страница вопроса */
  const flow = f => `<ol class="flow">${f.map(x => `<li><span>${esc(x)}</span>${stepIcon(x, f)}</li>`).join('')}</ol>`;
  const link = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t);
  const photo = (id, big) => { const p = D.ph[id]; return `<figure class="ph"><img src="./img/${id}.webp" width="${p.w}" height="${p.h}" alt="${esc(p.t)}" ${big ? 'loading="lazy"' : ''} decoding="async"><figcaption>${esc(p.t)}<span class="mut">${link(p.p, p.a)}, ${link(p.lu, p.l)}</span>${p.m ? `<span>${link(p.m, 'Рассмотреть подробно на карте')}</span>` : ''}</figcaption></figure>`; };
  /* служебный экран без своего предмета: знак Сешат, рисунки отрасли остаются урокам */
  const sgn = () => `<div class="hero sg">${Sign.svg()}</div>`;
  const hero = (svg, sm) => `<div class="hero" aria-hidden="true"${sm ? ' style="height:112px"' : ''}>${svg}</div>`;
  const uIcon = (c, n) => c.u.find(u => u.q.includes(n)).i;
  const thes = (a, k = 0) => `<ol class="th">${a.map((x, i) => `<li><span>${i + 1 + k}</span><span>${nb(x)}</span></li>`).join('')}</ol>`;
  const figure = (id, fold) => `<div class="figbox">${Figures.svg(id)}${fold ? '<details class="wd"><summary>Обозначения</summary>' : ''}<div class="leg">${Figures.F[id].l.map((x, i) => `<button data-a="pin" data-v="${i}"><span class="n">${i + 1}</span><span>${nb(x[0])}</span></button>`).join('')}</div>${fold ? '</details>' : ''}</div>`;
  /* у высокого рисунка размер задаёт ширина, иначе он сожмётся до высоты карточки */
  const tall = id => (Figures.V[id] || [])[2] || (Figures.F[id] || {}).h;
  const ill = (id, sm) => `<div class="ill${sm && !tall(id) ? ' sm' : ''}">${Figures.pic(id)}</div>`;
  /* схема с номерами и подписями рядом с объяснением */
  /* окно с названием номера: появляется внизу по нажатию на номер схемы, закрывается нажатием на любое другое место.
     Лежит в bot, поэтому при смене экрана исчезает само */
  const BOX = '.figbox,.ill';
  const mark1 = (f, v) => f.querySelectorAll('.pin,.leg button').forEach(e => e.classList.toggle('sel', (e.dataset.pin ?? e.dataset.v) === v));
  function tipOff() {
    const t = bot.querySelector('.tip'); if (!t) return false;
    t.remove(); document.body.classList.remove('tipon'); app.querySelectorAll('.pin.sel,.leg .sel').forEach(e => e.classList.remove('sel')); return true;
  }
  /* круг номера меньше пальца, поэтому берём ближайший номер не дальше 20 единиц рисунка от нажатия */
  function pinAt(e) {
    const g = e.target.closest('svg.fig'), f = g && g.closest(BOX); if (!f || !f.querySelector('.leg,.lgs')) return null;
    const m = g.getScreenCTM(); let best = null, d = 20;
    g.querySelectorAll('.pin').forEach(p => { const c = p.firstElementChild, k = Math.hypot((e.clientX - m.e) / m.a - c.getAttribute('cx'), (e.clientY - m.f) / m.d - c.getAttribute('cy')); if (k < d) { d = k; best = p; } });
    return best;
  }
  function tipOn(p) {
    const f = p.closest(BOX), v = p.dataset.pin, was = p.classList.contains('sel') && bot.querySelector('.tip'); tipOff(); if (was) return;
    const n = f.querySelector(`.leg [data-v="${v}"] span:last-child`), li = f.querySelectorAll('.lgs li')[v], x = Tex.src(n || li.lastChild);
    mark1(f, v); hap('sel');
    const foot = bot.firstElementChild, h = foot ? foot.offsetHeight : 0, t = document.createElement('div'); t.className = 'tip'; t.setAttribute('role', 'status');
    t.innerHTML = `<div><span class="n">${+v + 1}</span><span>${esc(x)}</span></div>`; bot.append(t); document.body.classList.add('tipon');
    /* в обзоре (all.html) рамка выше экрана: поднимаем окно к видимому краю */
    let up = 0; try { const q = window.frameElement; if (q) up = Math.max(0, q.getBoundingClientRect().bottom - parent.innerHeight); } catch (e) { }
    t.style.bottom = up ? up + 12 + 'px' : h ? h + 10 + 'px' : '';
    const over = p.getBoundingClientRect().bottom + 12 - t.getBoundingClientRect().top; if (over > 0 && !up) scrollBy({ top: over, behavior: 'smooth' });
  }
  const illN = id => `<div class="ill">${Figures.svg(id)}<ol class="lgs">${Figures.F[id].l.map((x, i) => `<li><b>${i + 1}</b>${nb(x[0])}</li>`).join('')}</ol></div>`;
  /* рисунок к заданию: свой, если он нарисован; иначе схема вопроса, если её надписи не выдают ответ, иначе фото, иначе пиктограмма раздела */
  const illX = (c, q, x) => { if (x.v) return ill(x.v, 1); const g = Lesson.pic(q, x, Figures); return g ? ill(g, 1) : (q.p || []).length ? photo(q.p[0]) : hero(icon(uIcon(c, q.n)), 1); };
  /* справочный раздел внизу страницы вопроса: заголовок виден, содержимое открывается нажатием */
  const fold = (t, h) => `<details class="card fold"><summary><h3>${t}</h3></summary>${h}</details>`;
  function vQ() {
    const c = cur(), q = Q(c, view.n), r = Store.rec(c.id, q.n), les = Lesson.has(c, q), g = les && Lesson.find(Store.s.go.l, c.id, q.n);
    /* порядок страницы задан заказчиком (RULES.md): фото, схема, урок, конспект, глоссарий, документы, источники */
    const pics = q.g.map((g, i) => `<section class="card stack"><h3>${Figures.F[g].t}</h3>${i ? '' : '<p class="sm mut">Нажмите на номер, чтобы увидеть название</p>'}${figure(g, 1)}</section>`);
    show(`<div class="stack"><div class="lt"><button class="ib" data-a="back" aria-label="Назад">${IC.back}</button><span class="mut">${full(q.n)}${pMark(q)}</span></div>
      <h1>${esc(q.t)}</h1>${stText(state(c, q))}
      ${g ? '<p class="sm"><button class="lnk" data-a="anew">Начать урок заново</button></p>' : ''}
      ${(q.p || []).map(p => photo(p, 1)).join('')}
      ${pics.join('')}
      ${q.l ? `<section class="card stack"><h3>Урок с тренажёром${mark(q.l.ok ? 'alpha' : 'beta')}</h3><p>${esc(q.l.h)}</p><p class="mut">После урока вы сможете:</p><ul class="src">${q.l.c.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
      ${q.l || q.gl ? '<h2>Конспект</h2>' : ''}
      <section class="card stack"><h3>План ответа</h3>${thes(q.th)}</section>
      ${q.f.length && !q.fd ? `<section class="card stack"><h3>${['eco', 'osp'].includes(cur().id) ? 'Порядок' : 'Технологическая схема'}</h3>${q.f.map(flow).join('')}</section>` : ''}
      ${q.z.map((z, i) => `<section class="card stack sim" data-sim="${z}"></section>`).join('')}
      ${q.l ? fold('Глоссарий урока', Teach.list(q.l.s.flatMap(x => x.t || []), nb)) : q.gl ? fold('Глоссарий', Teach.list(q.gl, nb)) : ''}
      ${q.s.some(isDoc) ? fold('Нормативные документы', `<dl class="gl dc">${docs(q)}</dl>`) : ''}
      ${fold('Источники', `<ul class="src sm">${srcs(q)}</ul>`)}</div>`,
      !les ? '<div class="foot"><div><button class="btn" data-a="tell">Пересказать и сверить с планом</button></div></div>' : `<div class="foot"><div style="grid-template-columns:1fr 1.4fr"><button class="btn sec" data-a="tell">Пересказ</button><button class="btn" data-a="learn">${g ? 'Продолжить урок' : r && r[0] ? 'Повторить урок' : 'Начать урок'}</button></div></div>`);
    app.querySelectorAll('[data-sim]').forEach(b => sim(b, b.dataset.sim));
  }

  /* расчётная модель */
  function sim(box, id, onGoal) {
    const S = Sims[id], v = S.p.map(p => p[5]); let hit = false;
    box.innerHTML = `<h3>${S.t}</h3><p class="fm">${S.fm}</p><p>${S.goal}</p>${S.vis ? '<div class="vis"></div>' : ''}<output></output><div class="gauge"><i></i><u style="left:${100 * S.ok[0] / S.max}%;width:${Math.max(1.5, 100 * (S.ok[1] - S.ok[0]) / S.max)}%"></u></div>` +
      S.p.map((p, i) => `<label><span class="sm"><span>${p[0]}</span><b class="num"></b></span><input type="range" data-i="${i}" min="${p[2]}" max="${p[3]}" step="${p[4]}" value="${p[5]}"></label>`).join('') + '<p class="sm mut why" hidden></p>';
    const upd = () => {
      const r = S.f(v), g = r >= S.ok[0] && r <= S.ok[1] && (!S.also || S.also(v));
      box.querySelector('output').textContent = `${fmt(r, S.n)} ${S.u}`; box.querySelector('.gauge i').style.width = Math.min(100, 100 * r / S.max) + '%';
      box.querySelectorAll('label b').forEach((b, i) => b.textContent = `${fmt(v[i], 2)} ${S.p[i][1]}`);
      box.querySelector('output').style.color = g ? 'var(--ok)' : '';
      const vis = box.querySelector('.vis');
      if (S.vis === 'path') { const x = Math.min(320, 20 + r * 2.5), y = r > 120 ? 20 + 80 * 120 / r : 100; vis.innerHTML = `<svg class="fig" viewBox="0 0 340 122" role="img" aria-label="Путь частицы в отстойнике"><path class="fw" d="M20 20H320V100H20Z"/><path class="fl" d="M20 10V100H320V10"/><path class="fa" d="M20 20L${x} ${y}"/><circle class="fsand" cx="${x}" cy="${y}" r="5"/><path class="ft" stroke-dasharray="4 4" d="M132.5 10V108"/><text class="fx" x="114" y="119">45 м</text><text class="fx" x="290" y="119">120 м</text></svg>`; }
      if (S.vis === 'vol') { const h = Math.max(1, r * .9), dry = (100 - v[0]) * .9; vis.innerHTML = `<svg class="fig" viewBox="0 0 340 124" role="img" aria-label="Объём до и после"><rect class="fw" x="50" y="10" width="90" height="90"/><rect class="fs" x="50" y="${100 - dry}" width="90" height="${dry}"/><rect class="fl" x="50" y="10" width="90" height="90"/><rect class="fw" x="200" y="${100 - h}" width="90" height="${h}"/><rect class="fs" x="200" y="${100 - dry}" width="90" height="${dry}"/><rect class="fl" x="200" y="${100 - h}" width="90" height="${h}"/><text class="fx" x="66" y="117">было 100 м³</text><text class="fx" x="228" y="117">стало</text></svg>`; }
      if (g && !hit) { hit = true; hap('success'); const w = box.querySelector('.why'); w.hidden = false; w.textContent = S.why; onGoal && onGoal(); }
    };
    box.oninput = e => { const i = e.target.dataset.i; if (i !== undefined) { v[i] = +e.target.value; upd(); } }; upd();
  }
  /* задача с числами из той же модели */
  function drill(id) {
    const S = Sims[id]; let v, r, k = 0;
    do { v = S.p.map(p => { const n = Math.round((p[3] - p[2]) / p[4]); return +(p[2] + p[4] * (1 + Math.random() * (n - 1) | 0)).toFixed(4); }); r = S.f(v); } while ((!isFinite(r) || r < S.max * .02 || r > S.max) && ++k < 60);
    return { k: 'N', q: S.t, given: S.p.map((p, i) => [p[0], `${fmt(v[i], 2)} ${p[1]}`]), a: r, d: 3, u: S.u, fm: S.fm, e: `${S.fm}. Ответ: ${fmt(r, S.n + 1)} ${S.u}.` };
  }

  /* урок */
  const figTask = g => { const l = Figures.F[g].l, i = Math.random() * l.length | 0; return { k: 'Q', g, i, q: 'Что отмечено на схеме?', o: [l[i][0], ...shuf(l.filter((_, j) => j !== i)).slice(0, 3).map(x => x[0])], e: `${Figures.F[g].t}: ${l[i][0].replace(/\$[^$]*\$|[^$]+/g, m => m[0] === '$' ? m : m.toLowerCase())}.` }; };
  const pack = (c, q, x, bit) => ({ c, q, x, bit });
  const tasks = (c, q) => q.l ? q.x.map((x, i) => pack(c, q, x, 1 << i)) : [...q.x.map((x, i) => pack(c, q, x, 1 << i)), ...q.g.map((g, i) => pack(c, q, figTask(g), 1 << (12 + i))), ...q.z.map((z, i) => pack(c, q, drill(z), 1 << (16 + i)))];
  /* разбор расчётной задачи: формула, обозначения, пример с другими числами */
  const nb = t => esc(t).replace(/ %/g, '\u00a0%').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=(?:к?Вт|[мкс]?м[²³]?|МПа|кПа|л|мг|г|кг|т|ч|мин|с|сут|А|В|°C)(?![а-яёА-ЯЁ]))/g, '$1\u00a0').replace(/(м³|мг|кг|г|л|м|км)\/(?=(?:ч|сут|с|л|м³|мин)(?![а-яёА-ЯЁ]))/g, '$1\u2060/\u2060');
  const how = r => `${r[0].split(', затем ').map(t => `<p class="fm">${nb(t)}</p>`).join('')}<ul class="src">${r[1].map(t => `<li>${esc(t)}</li>`).join('')}</ul><h3>Пример</h3><p>${nb(r[2].replace(/\.$/, ''))}.</p>${r[3].map(t => `<p class="num">${esc(t)}</p>`).join('')}`;
  /* незаконченный урок живёт в памяти вместе с экранами шагов: после выхода он открывается ровно таким, каким его оставили */
  const paused = {};
  function stash() {
    const s = L && L.cur; if (!s) return; L.cur = null; const f = n => { const d = document.createDocumentFragment(); d.append(...n.childNodes); return d; };
    s.dom = { a: f(app), b: f(bot), A, t: s.l && Teach.get() };
  }
  function startLesson(q) {
    /* порция из 2–3 пунктов плана, сразу за ней задания именно по этим пунктам */
    const c = cur(), ex = q.x.map((x, i) => pack(c, q, x, 1 << i)), steps = [], n = q.th.length, parts = Math.ceil(n / 3), top = t => Math.max(-1, ...t.x.h);
    let k = 0;
    for (let p = 0; p < parts; p++) {
      const len = Math.ceil((n - k) / (parts - p)); steps.push({ th: q.th.slice(k, k + len), k });
      steps.push(...ex.filter(t => !t.x.f && top(t) >= k && top(t) < k + len).sort((a, b) => !a.x.c - !b.x.c || top(a) - top(b)).flatMap(t => t.x.r ? [{ r: t.x.r }, t] : [t])); k += len;
    }
    /* порядок, который уже виден на схеме, отдельным списком не повторяется: вместо него сразу идёт схема */
    const order = ex.filter(t => t.x.f), figs = q.g.flatMap((g, i) => [{ g }, pack(c, q, figTask(g), 1 << (12 + i))]);
    steps.push(...(q.fd ? [...figs, ...order] : [...q.f.map(f => ({ f })), ...order, ...figs]));
    q.z.forEach((z, i) => { steps.push({ z }); steps.push(pack(c, q, drill(z), 1 << (16 + i))); });
    /* полный урок: сначала объяснения и тренажёры, потом проверка и ответ по памяти */
    if (q.l) steps.splice(0, Infinity, ...q.l.s.map(l => ({ l })), { l: { k: 'test' } }, ...ex, { l: { k: 'tell', a: q.l.a } });
    const g = Lesson.find(Store.s.go.l, c.id, q.n), old = paused[c.id + q.n];
    if (old && (g ? g.i === old.top && g.k === old.n : !old.top)) { L = old; L.i = L.top; view = { t: 'L' }; return vL(); }
    const e = Lesson.restore(steps, g) || { steps, i: 0, a: [], b: 0 };
    L = { mode: 'lesson', c, q, steps: e.steps, i: e.i, top: e.i, a: e.a, wrong: 0, n: steps.length, bad: e.b ? { [q.n]: e.b } : {} }; view = { t: 'L' }; vL();
  }
  /* место в уроке: первый шаг, который ещё не пройден; возврат назад его не сдвигает */
  function keep(i) {
    if (L.mode !== 'lesson') return; L.top = Math.max(L.top, i);
    if (L.top) Store.saveGo(Lesson.put(Store.s.go.l, { c: L.c.id, n: L.q.n, i: L.top, k: L.n, a: L.a, b: L.bad[L.q.n] || 0 }));
  }
  function startReview() {
    const c = cur(), qs = shuf(Store.due(c.id)).slice(0, 8).map(n => Q(c, n)).filter(Boolean), steps = [];
    qs.forEach(q => { const all = tasks(c, q), m = Store.rec(c.id, q.n)[3], w = all.filter(t => t.bit & m); steps.push(...(w.length ? w : shuf(all)).slice(0, 2)); });
    L = { mode: 'review', c, steps: shuf(steps), i: 0, bad: {}, qs, n: steps.length }; view = { t: 'L' }; vL();
  }
  function startTest() {
    const c = cur(), steps = shuf(c.q).slice(0, 15).map(q => shuf(tasks(c, q))[0]);
    L = { mode: 'test', c, steps, i: 0, bad: {}, n: 15, right: 0, log: [] }; view = { t: 'L' }; vL();
  }
  function vL() {
    stash(); const s = L.steps[L.i]; if (!s) return finish(); L.cur = s;
    /* полоса показывает самое дальнее место: возврат назад его не уменьшает, кнопка под ней ведёт обратно */
    const old = s.dom, far = Math.max(L.top || 0, L.i), ret = L.mode === 'lesson' && L.i < L.steps.length && far > L.i + (old ? 1 : 0) && far < L.steps.length;
    const bar = `<div class="lh"><div class="lt"><button class="ib" data-a="back" aria-label="Назад">${IC.back}</button><div class="bar"><i style="width:${100 * far / L.steps.length}%"></i></div><button class="ib" data-a="quit" aria-label="Закрыть">${IC.x}</button></div>${ret ? `<button class="lnk ret" data-a="far">Вернуться к шагу ${far + 1}</button>` : ''}</div>`;
    if (old) { /* шаг уже открывали: возвращаем его экран с ответами и начатой работой */
      s.dom = null; app.replaceChildren(old.a); bot.replaceChildren(old.b); A = old.A; if (old.t) Teach.set(old.t);
      app.querySelector('.lh').outerHTML = bar; const f = bot.firstElementChild; app.style.paddingBottom = f ? f.offsetHeight + 20 + 'px' : ''; return scrollTo(0, 0);
    }
    const go = t => `<div class="foot"><div><button class="btn" data-a="next">${t || 'Дальше'}</button></div></div>`;
    if (s.l) return Teach.render(s.l, { box: app, esc: nb, fmt, shuf, hap, figure, title: L.q.t, plan: L.q.th, pic: ill, show: h => show(`<div class="stack les">${bar}${h}</div>`), foot: h => { bot.innerHTML = h; app.style.paddingBottom = bot.firstElementChild.offsetHeight + 20 + 'px'; }, missed, passed: () => keep(L.i + 1), words: L.q.l.s.slice(0, L.q.l.s.indexOf(s.l) + 1).flatMap(x => x.t || []) });
    if (s.th) return show(`<div class="stack les">${bar}${L.i === 0 ? `<h1>${esc(L.q.t)}</h1>${(L.q.p || []).slice(0, 1).map(p => photo(p)).join('')}` : ''}${L.i === 0 && (L.q.p || []).length ? '' : illN(L.q.g[L.steps.slice(0, L.i).filter(t => t.th).length % L.q.g.length])}${thes(s.th, s.k)}</div>`, go());
    if (s.r) return show(`<div class="stack les">${bar}<h1>Как считать</h1>${ill(L.q.g[0], 1)}<section class="card stack">${how(s.r)}</section></div>`, go('К задаче'));
    if (s.f) return show(`<div class="stack les">${bar}<h1>Порядок в схеме</h1>${ill(L.q.g[0], 1)}<div class="card">${flow(s.f)}</div></div>`, go());
    if (s.g) return show(`<div class="stack les">${bar}<h1>${Figures.F[s.g].t}</h1><p class="mut">Нажимайте на номера и запоминайте элементы.</p><div class="card">${figure(s.g)}</div></div>`, go('Запомнил'));
    if (s.z) { show(`<div class="stack les">${bar}<section class="card stack sim"></section></div>`, go('Пропустить')); return sim(app.querySelector('.sim'), s.z, () => { const b = bot.querySelector('.btn'); if (b) b.textContent = 'Дальше'; }); }
    vEx(s, bar);
  }
  /* пункты, не названные в ответе по памяти, возвращаются в повторение своими заданиями */
  function missed(l) {
    L.q.x.forEach((x, i) => { if (x.h.some(h => l.includes(h))) L.bad[L.q.n] = (L.bad[L.q.n] || 0) | 1 << i; }); act.next();
  }
  let A = null;
  function vEx(s, bar) {
    const x = s.x; A = { s, x, sel: null, seq: [], left: null, miss: 0, done: false };
    /* условие, рисунок, затем вопрос прямо над ответами */
    const [cond, quest] = x.k === 'T' ? [x.q, 'Верно ли это утверждение?'] : Teach.split(x.q); let b = '';
    if (x.g) b += `<div class="card">${Figures.svg(x.g, { only: x.i })}</div>`;
    if (x.c) b += `<div class="card gapc"><p>${esc(x.c[0])}<span class="gap">&nbsp;</span>${esc(x.c[1])}</p></div>`;
    if (x.k === 'Q') { A.o = shuf(x.o); b += `<div class="opts">${A.o.map((o, i) => `<button class="opt" data-a="sel" data-v="${i}">${Teach.letter(i)}<span>${esc(o)}</span></button>`).join('')}</div>`; }
    if (x.k === 'T') { A.o = [true, false]; b += `<div class="opts two">${['Верно', 'Неверно'].map((o, i) => `<button class="opt" style="justify-content:center;font-size:16px" data-a="sel" data-v="${i}">${o}</button>`).join('')}</div>`; }
    if (x.k === 'O') { do A.o = shuf(x.o); while (A.o.join() === x.o.join()); b += '<div class="seq" aria-label="Ваш порядок"></div><div class="opts pool"></div>'; }
    if (x.k === 'P') { A.l = shuf(x.o.map(p => p[0])); A.r = shuf(x.o.map(p => p[1])); b += `<div class="opts two">${A.l.map((l, i) => `<button class="opt" data-a="pl" data-v="${i}">${esc(l)}</button><button class="opt" data-a="pr" data-v="${i}">${esc(A.r[i])}</button>`).join('')}</div>`; }
    if (x.given) b += `<div class="card list">${x.given.map(g => `<p class="row" style="min-height:42px"><span class="g">${g[0]}</span><b class="num">${g[1]}</b></p>`).join('')}</div>`;
    if (x.r && L.mode !== 'test') b += `<details><summary class="sm" style="min-height:36px;cursor:pointer">Как считать</summary><div class="card stack">${how(x.r)}</div></details>`;
    if (x.k === 'N') b += `${x.fm ? `<details class="sm"><summary style="min-height:36px;cursor:pointer">Показать формулу</summary><p class="fm">${x.fm}</p></details>` : ''}<div class="row"><input class="inp num" id="num" style="flex:1;font-size:20px" inputmode="decimal" autocomplete="off" aria-label="Ответ" placeholder="Ответ"><span>${x.u}</span></div>`;
    show(`<div class="stack">${bar}${L.mode !== 'lesson' ? `<p class="sm mut">${full(s.q.n)}</p>` : ''}${cond ? `<p class="read">${nb(cond)}</p>` : ''}${x.g ? '' : illX(s.c, s.q, x)}${Teach.ask(nb(quest), 'h1')}${b}</div>`, x.k === 'P' ? '' : '<div class="foot"><div><button class="btn" data-a="check" disabled>Проверить</button></div></div>');
    if (x.k === 'O') drawO();
  }
  const ready = v => { const b = bot.querySelector('[data-a=check]'); if (b) b.disabled = !v; };
  function drawO() {
    const { x, o, seq } = A;
    app.querySelector('.seq').innerHTML = seq.map((i, k) => `<button class="opt" data-a="un" data-v="${k}"><span class="num mut">${k + 1}</span><span>${esc(o[i])}</span></button>`).join('') || '<span class="sm mut">Нажимайте шаги по порядку</span>';
    app.querySelector('.pool').innerHTML = o.map((t, i) => seq.includes(i) ? '' : `<button class="opt" data-a="put" data-v="${i}">${esc(t)}</button>`).join(''); ready(seq.length === x.o.length);
  }
  function check() {
    const { x } = A; if (A.done) return; let ok = false, ans = '';
    const num = document.getElementById('num'), v = num ? parseFloat(num.value.replace(/\s/g, '').replace(',', '.')) : 0;
    if (!A.tried && !A.s.again && L.mode !== 'test' && Lesson.wrong(x, x.k === 'N' ? v : x.k === 'O' ? A.seq.map(i => A.o[i]) : A.o && A.o[A.sel])) return second(v);
    if (x.k === 'Q') { ok = A.o[A.sel] === x.o[0]; ans = x.o[0]; app.querySelectorAll('.opt').forEach((b, i) => b.classList.add(A.o[i] === x.o[0] ? 'ok' : i === A.sel ? 'bad' : 'off')); }
    if (x.k === 'T') { ok = A.o[A.sel] === x.a; ans = x.a ? 'Утверждение верно' : 'Утверждение неверно'; app.querySelectorAll('.opt').forEach((b, i) => b.classList.add(A.o[i] === x.a ? 'ok' : i === A.sel ? 'bad' : 'off')); }
    if (x.k === 'O') { const t = A.seq.map(i => A.o[i]); ok = t.join('|') === x.o.join('|'); ans = x.o.join(' → '); app.querySelectorAll('.seq .opt').forEach((b, i) => b.classList.add(t[i] === x.o[i] ? 'ok' : 'bad')); }
    if (x.k === 'N') { ok = Lesson.near(x, v); ans = `${fmt(x.a, 2)} ${x.u}`; num.blur(); }
    if (x.k === 'P') { ok = !A.miss; ans = 'Все пары на месте'; }
    result(ok, ans);
  }
  /* вторая попытка: подсказка без ответа; ошибка всё равно засчитана, задание вернётся */
  function second(v) {
    const { s, x } = A, seq = A.seq.map(i => A.o[i]); why = x.k === 'Q' && x.w && x.w[A.o[A.sel]]; A.tried = true; hap('error');
    if (x.k === 'Q') { const b = app.querySelectorAll('.opt')[A.sel]; b.classList.remove('sel'); b.classList.add('bad'); b.disabled = true; A.sel = null; }
    if (x.k === 'O') { A.seq = A.seq.slice(0, Lesson.prefix(x, seq)); drawO(); }
    if (x.k === 'N') { document.getElementById('num').blur(); const d = app.querySelector('details'); if (d) d.open = true; }
    bot.innerHTML = `<div class="foot bad" role="status"><div><h3>Неверно, попробуйте ещё раз</h3><p>${nb(why || Lesson.hint(x, s.q, x.k === 'N' ? v : seq))}</p><div class="cb"><button class="btn sec" data-a="give">Показать ответ</button><button class="btn" data-a="check" disabled>Проверить</button></div></div></div>`;
    app.style.paddingBottom = bot.firstElementChild.offsetHeight + 20 + 'px';
  }
  function result(ok, ans) {
    const { s, x } = A, late = ok && A.tried, miss = !ok || A.tried; A.done = true; hap(ok ? 'success' : 'error');
    /* верный ответ на повторе в конце занятия снимает ошибку */
    L.bad[s.q.n] = Lesson.mark(L.bad[s.q.n] || 0, s.bit, miss, s.again); if (miss) (L.err = L.err || {})[s.q.n] = 1;
    if (L.mode === 'test') { if (ok) L.right++; L.log.push([s.q.n, ok]); }
    else if (miss && !s.again && !(L.a && L.a.includes(L.i))) { L.steps.push({ ...s, again: 1 }); if (L.a) L.a.push(L.i); }
    keep(L.i + 1);
    /* пояснение к этому заданию: своё, а если его нет, пункт плана, который задание проверяет; источники сюда не выводятся */
    const no = !ok && x.k === 'Q' && x.w && x.w[A.o[A.sel]], e = [no && !x.e ? no : '', x.e || (x.h && x.h.length ? s.q.th[x.h[0]] : '')].filter(Boolean).join(' '), pre = !ok && x.k !== 'P' && !(x.e && (x.k === 'N' || x.g)) ? `Правильно: ${ans}. ` : '';
    bot.innerHTML = `<div class="foot ${ok ? 'ok' : 'bad'}" role="status"><div><h3>${late ? 'Верно со второй попытки' : ok ? 'Верно' : x.k === 'P' ? 'Собрано с ошибкой' : 'Неверно'}</h3>${pre || e ? `<p>${esc(pre + e)}</p>` : ''}${late ? '<p>В конце задание повторится. Решите его верно, и ошибка снимется.</p>' : ''}<button class="btn" data-a="next">Дальше</button></div></div>`;
    app.style.paddingBottom = bot.firstElementChild.offsetHeight + 20 + 'px';
    const g = app.querySelector('.gap'), num = document.getElementById('num'); if (g) { g.textContent = x.o[0]; g.classList.add('on'); }
    if (num) { num.setAttribute('value', num.value); num.disabled = true; }
    if (x.k === 'P') app.querySelectorAll('.bad').forEach(b => b.classList.remove('bad'));
  }
  function finish() {
    const l = L, c = l.c; L = null; if (l.q) delete paused[c.id + l.q.n];
    if (l.mode === 'lesson') {
      const w = l.bad[l.q.n] || 0; Store.saveGo(Lesson.drop(Store.s.go.l, c.id, l.q.n)); const fx = !w && l.a.length > 0; Store.done(c.id, l.q.n, w, fx); const next = nextOf(c); view = { t: 'end', n: l.q.n }; hap('success');
      return show(`<div class="stack" style="padding-top:6vh">${sgn()}<h1>${w ? l.q.l ? 'Вопрос пройден, есть что повторить' : 'Вопрос пройден, есть ошибки' : 'Вопрос пройден'}</h1><p>${w ? `Он уже в повторении: там будут задания, где вы ошиблись${l.q.l ? ' или не назвали пункт плана' : ''}.` : fx ? 'Ошибки вы исправили. Повторение завтра.' : 'Повторение завтра.'}</p><p class="mut">Пройдено ${doneN(c)} из ${c.q.length}. Сегодня: ${ts().today}.</p><button class="btn sec" data-a="tell">Пересказать ответ вслух</button></div>`,
        `<div class="foot"><div>${next ? `<button class="btn" data-a="nextq" data-v="${next}">Следующий вопрос</button>` : ''}<button class="btn sec" data-a="home">К курсу</button></div></div>`);
    }
    view = { t: 'end' };
    if (l.mode === 'review') { l.qs.forEach(q => Store.result(c.id, q.n, !l.bad[q.n], l.bad[q.n] || 0, !!(l.err || {})[q.n])); Store.tick(); const b = l.qs.filter(q => l.bad[q.n]).length; return show(`<div class="stack" style="padding-top:6vh">${sgn()}<h1>Повторение закончено</h1><p>Закреплено: ${l.qs.length - b}. ${b ? `Осталось повторить: ${b}.` : 'Ошибок нет.'}</p></div>`, '<div class="foot"><div><button class="btn" data-a="home">Готово</button></div></div>'); }
    l.log.forEach(([n, ok]) => { if (!ok) Store.result(c.id, n, false, l.bad[n]); });
    const badq = l.log.filter(x => !x[1]);
    show(`<div class="stack"><p class="mut" style="padding-top:16px">Результат теста</p><p class="big">${l.right}/${l.n}</p>${badq.length ? `<p>Вопросы с ошибками добавлены в повторение.</p><div class="card list">${badq.map(([n]) => `<button class="li" data-a="q" data-v="${n}"><span class="num">${label(n)}</span><span>${esc(Q(c, n).t)}</span></button>`).join('')}</div>` : '<p>Ошибок нет.</p>'}</div>`, '<div class="foot"><div><button class="btn" data-a="home">Готово</button></div></div>');
  }

  /* повторение */
  function vRev() {
    const c = cur(), d = Store.due(c.id), later = Object.entries(Store.s.p[c.id].q).filter(([, r]) => r[2] > Store.day()).sort((a, b) => a[1][2] - b[1][2]);
    const li = n => { const q = Q(c, n); return q ? `<button class="li" data-a="q" data-v="${n}"><span class="num">${label(n)}</span><span>${esc(q.t)}</span></button>` : ''; };
    show(`<div class="stack"><h1>Повторение</h1><p class="mut">${esc(c.t)}</p>${d.length ? `<div class="card stack"><p><span class="big">${d.length}</span></p><p>${plural(d.length, 'вопрос ждёт', 'вопроса ждут', 'вопросов ждут')} повторения. За подход до 8 вопросов.</p><button class="btn" data-a="review">Повторить</button></div><div class="card list">${d.map(li).join('')}</div>` : `${sgn()}<div class="card"><p>${later.length ? `На сегодня всё. Следующее повторение через ${later[0][1][2] - Store.day()} ${plural(later[0][1][2] - Store.day(), 'день', 'дня', 'дней')}.` : 'Здесь появятся пройденные вопросы. Начните с первого вопроса в курсе.'}</p></div>`}</div>`, tabs());
  }

  /* экзамен */
  const rndChips = p => `<div class="chips">${[1, 2, 3].map(n => `<button class="chip" data-a="rndn" data-v="${n}" data-p="${p}"><span class="num">${n}</span>&nbsp;${plural(n, 'вопрос', 'вопроса', '')}</button>`).join('')}</div>`;
  function vExam() {
    const c = cur(); let pick;
    if (c.id === 'rvv') pick = `<h3>Билет</h3><p class="sm mut">16 билетов с листа кафедры. В них нет вопросов 12 и 32, их проверит тест.</p><div class="chips">${TICKETS.map((t, i) => `<button class="chip num" data-a="ticket" data-v="${t.join()}" data-t="Билет ${i + 1}">${i + 1}</button>`).join('')}</div><button class="btn" data-a="rnd">Случайный билет</button>`;
    else if (c.id === 'evv') pick = `<h3>Коллоквиум 1, вариант по шифру</h3><p class="sm mut">Последняя цифра шифра даёт три вопроса.</p><div class="chips">${[...Array(10)].map((_, i) => `<button class="chip num" data-a="ticket" data-v="${[i + 1, i + 11, i + 21].map(n => '1.' + n).join()}" data-t="Вариант ${i}">${i}</button>`).join('')}</div><h3>Коллоквиум 2, случайные вопросы</h3>${rndChips('2.')}`;
    else pick = `<h3>Случайные вопросы</h3><p class="sm mut">Билетов для этого курса в папке нет, поэтому набор случайный.</p>${rndChips('')}`;
    show(`<div class="stack"><h1>Экзамен</h1><p class="mut">${esc(c.t)}</p>${sgn()}<section class="card stack">${pick}</section><section class="card stack"><h3>Тест</h3><p class="sm mut">15 заданий из разных вопросов.</p><button class="btn sec" data-a="test">Начать тест</button></section></div>`, tabs());
  }
  function startTicket(ns, t) { E = { t, ns: ns.map(String), t0: Date.now(), open: false, chk: {} }; view = { t: 'E' }; vE(); }
  function vE() {
    const c = cur(); clearInterval(timer);
    const clock = () => { const s = (Date.now() - E.t0) / 1000 | 0; return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
    if (!E.open) {
      show(`<div class="stack">${head(E.t)}<p class="mut">Ответьте вслух или на бумаге, затем сверьтесь с планом.</p>${E.ns.map(n => `<div class="card"><p class="sm mut tk"><span>${full(n)}</span>${icon(uIcon(c, n))}</p><h2 style="margin-top:6px">${esc(Q(c, n).t)}</h2></div>`).join('')}<p class="big" id="clk" role="timer">${clock()}</p></div>`, '<div class="foot"><div><button class="btn" data-a="open">Сверить с планом</button></div></div>');
      timer = setInterval(() => { const e = document.getElementById('clk'); e ? e.textContent = clock() : clearInterval(timer); }, 1000); return;
    }
    show(`<div class="stack">${head(E.t)}<p class="mut">Отметьте то, что вы назвали.</p>${E.ns.map(n => { const q = Q(c, n); return `<section class="card"><h3 style="margin-bottom:12px">${esc(q.t)}</h3>${ill(q.g[0], 1)}${q.th.map((x, i) => `<button class="chk" data-a="chk" data-v="${n}:${i}" aria-pressed="${!!E.chk[n + ':' + i]}"><i>${IC.ok}</i><span>${esc(x)}</span></button>`).join('')}</section>`; }).join('')}</div>`, '<div class="foot"><div><button class="btn" data-a="grade">Подвести итог</button></div></div>');
  }
  function grade() {
    const c = cur(), r = E.ns.map(n => { const q = Q(c, n), k = q.th.filter((_, i) => E.chk[n + ':' + i]).length / q.th.length; if (k < .6) Store.result(c.id, n, false, 0); else if (!Lesson.has(c, q)) Store.done(c.id, n, 0); return [n, Math.round(k * 100)]; });
    const m = Math.round(r.reduce((a, x) => a + x[1], 0) / r.length); Store.tick(); view = { t: 'end' };
    /* в курсе без уроков вопрос засчитывает пересказ, поэтому отсюда же открывается следующий */
    const next = E.ns.length === 1 && !Lesson.has(c, Q(c, E.ns[0])) && nextOf(c);
    show(`<div class="stack"><p class="mut" style="padding-top:16px">${esc(E.t)}: названо пунктов плана</p><p class="big">${m} %</p><p>${r.some(x => x[1] < 60) ? 'Вопросы, где названо меньше 60 %, добавлены в повторение.' : 'Каждый вопрос раскрыт не меньше чем на 60 %.'}</p><div class="card list">${r.map(([n, p]) => `<button class="li" data-a="q" data-v="${n}"><span class="num">${label(n)}</span><span class="g" style="flex:1">${esc(Q(c, n).t)}</span><b class="num" style="width:auto;color:var(--ink)">${p} %</b></button>`).join('')}</div></div>`, `<div class="foot"><div>${next ? `<button class="btn" data-a="nextq" data-v="${next}">Следующий вопрос</button><button class="btn sec" data-a="home">К курсу</button>` : '<button class="btn" data-a="home">Готово</button>'}</div></div>`);
  }

  /* настройки */
  function vMe() {
    const m = ts();
    show(`<div class="stack"><h1>Настройки</h1><section class="card stack"><h3>Даты экзаменов</h3><p class="sm mut">По дате приложение считает, сколько вопросов проходить в день.</p><div class="list">${C.map(c => { const v = m.ex[c.id], p = planText(c); return `<button class="li" data-a="date" data-v="${c.id}" aria-haspopup="dialog"><span class="g" style="flex:1"><span>${esc(c.t)}</span>${p ? `<span class="sm mut" style="display:block">${p}</span>` : ''}</span><span class="dv${v ? '' : ' mut'}">${v ? Dates.text(v) : 'Выбрать'}</span></button>`; }).join('')}</div></section>
      <section class="card stack"><h3>Тема</h3><div class="chips">${[['auto', Store.inTg ? 'Как в Telegram' : 'Как в системе'], ['light', 'Светлая'], ['dark', 'Тёмная']].map(([k, t]) => `<button class="chip" data-a="theme" data-v="${k}" aria-pressed="${m.theme === k}">${t}</button>`).join('')}</div></section>
      <section class="card list"><a class="li" href="${BOT}" target="_blank" rel="noopener"><span style="flex:1">Страница бота</span><span class="dv">@seshat_exam_bot</span></a><a class="li" href="${DM}" target="_blank" rel="noopener"><span style="flex:1">Обратная связь</span><span class="dv">@katsiubalex_DM</span></a></section>
      <section class="card"><button class="li" data-a="src"><span class="g" style="flex:1">Источники и границы точности</span></button><button class="li" data-a="reset" style="border-top:1px solid var(--line);color:var(--bad)"><span>Сбросить прогресс курса «${esc(cur().t)}»</span></button></section>
      <p class="sm mut">Прогресс хранится ${Store.inTg ? 'в облаке вашего Telegram' : 'в этом браузере'}. Приложение не собирает личные данные. Ваше имя в Telegram автор видит, только если вы отправили замечание. <a href="https://katsiubalex.github.io/Seshat/" target="_blank" rel="noopener">Платформа Сешат</a></p></div>`, tabs(), true);
  }
  function vSrc() {
    const used = [...new Set(C.flatMap(c => c.q.flatMap(q => q.s.map(s => s[0]))))].map(k => D.src[k]);
    show(`<div class="stack">${head('Источники')}<section class="card stack"><p>Статус: черновик. Преподаватель и эксперт материалы ещё не проверяли.</p><p>Планы ответов составлены по нормам, учебникам и открытым материалам Водоканала. Конспект лекций важнее, если он расходится с приложением.</p><p>Учебники указаны по главам, не по страницам. Нумерацию пунктов раздела 9 СП 31 сверьте с официальным изданием.</p><p>В курсе «Очистка сточных вод» часть чисел дана из общих инженерных знаний, без постраничной сверки. Сроки и дозы в уроках по скважинам сверены с МДК 3-02.2001. Для проектных расчётов их не берите. Аэрозольная дезинфекция описана так же.</p><p>Мощности станций Петербурга даны за 2019 год, состояние сетей по схеме 2021 года. Сведения об ультрафиолете на Центральной станции в источниках расходятся.</p><p>В курсе «Экономика отрасли» билетов от кафедры нет: вопросы составлены для приложения по лекциям и нормам. Ставки налогов, взносов и МРОТ даны на 2026 и 2027 годы. Где в тексте сказано «условно», ставка придумана для примера.</p></section><section class="card"><ul class="src">${used.map(s => `<li>${s[1] ? `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>` : esc(s[0])}</li>`).join('')}</ul></section><section class="card stack"><h3>Фотографии</h3><p>Снимки взяты с Викисклада, размер уменьшен. Подпись говорит, что и где снято. Схемы нарисованы для приложения, без масштаба.</p><ul class="src">${Object.values(D.ph).map(p => `<li>${esc(p.t)}. ${link(p.p, p.a)}, ${link(p.lu, p.l)}</li>`).join('')}</ul></section></div>`);
  }

  function render() {
    document.documentElement.className = 'kind-' + cur().k;
    if (view) return { q: vQ, L: vL, E: vE, src: vSrc }[view.t]?.();
    ({ path: vPath, rev: vRev, exam: vExam, me: vMe })[tab]();
  }
  /* касание и мышь контура фокуса не дают, клавиатура даёт: рамка не должна выглядеть как выбор */
  addEventListener('pointerdown', () => { document.documentElement.dataset.tap = ''; }, true);
  addEventListener('keydown', () => { delete document.documentElement.dataset.tap; }, true);
  const ask = (t, f) => { if (Store.inTg && tg.isVersionAtLeast('6.2')) tg.showConfirm(t, y => y && f()); else {
    const d = document.createElement('dialog'); d.className = 'dlg';
    d.innerHTML = `<div class="stack">${sgn()}<p>${t}</p><button class="btn" data-y="1">Да</button><button class="btn sec" data-y="">Отмена</button></div>`;
    d.onclick = e => { const b = e.target.closest('[data-y]'); if (!b && e.target !== d) return; d.close(); if (b && b.dataset.y) f(); };
    d.onclose = () => d.remove(); document.body.append(d); d.showModal();
  } };
  function quit() {
    if (L.mode === 'lesson') { stash(); paused[L.c.id + L.q.n] = L; view = { t: 'q', n: L.q.n }; L = null; return render(); } /* место уже сохранено, спрашивать не о чем */
    ask('Закончить? Прогресс этого занятия не сохранится.', () => { L = null; view = null; render(); });
  }
  function back() {
    if (Report.stop()) return;
    /* назад на одно окно: сначала внутри тренажёра, потом к прошлому шагу */
    if (L && L.cur && L.cur.l && Teach.back()) return;
    if (L) return L.i ? act.prev() : quit();
    if (view && view.t === 'E' && E.open) { E.open = false; return vE(); }
    clearInterval(timer); view = view && view.from ? view.from : null; render();
  }
  const act = {
    tab: v => { if (v === 'path' && tab === v && !view) delete pos[cur().id]; tab = v; view = null; render(); }, courses: dlgCourses, date: dlgDate, prev: () => { if (L.i) { L.i--; vL(); } }, q: v => { view = { t: 'q', n: v }; render(); }, back, quit,
    report: () => Report.open({ page: where(), dm: DM, tg, inTg: Store.inTg, esc }), home: () => { view = null; render(); }, learn: () => startLesson(Q(cur(), view.n)), go: v => startLesson(Q(cur(), v)), nextq: v => { if (view) pos[cur().id] = v; act.q(v); }, far: () => { L.i = L.top; vL(); }, anew: () => { delete paused[cur().id + view.n]; Store.saveGo(Lesson.drop(Store.s.go.l, cur().id, view.n)); startLesson(Q(cur(), view.n)); }, tell: () => { const n = view.n; startTicket([n], 'Пересказ'); view.from = { t: 'q', n }; },
    next: () => { L.i++; keep(L.i); vL(); }, check, give: check, review: startReview, test: startTest, open: () => { E.open = true; const f = view.from; vE(); view.from = f; }, grade,
    ticket: (v, b) => startTicket(v.split(','), b.dataset.t), rnd: () => { const i = Math.random() * 16 | 0; startTicket(TICKETS[i], 'Билет ' + (i + 1)); }, rndn: (v, b) => startTicket(shuf(cur().q.filter(q => q.n.startsWith(b.dataset.p))).slice(0, +v).map(q => q.n), 'Случайные вопросы'),
    chk: (v, b) => { E.chk[v] = !E.chk[v]; b.setAttribute('aria-pressed', !!E.chk[v]); hap('sel'); },
    theme: v => { ts().theme = v; Store.saveMeta(); theme(); vMe(); }, src: () => { view = { t: 'src' }; render(); }, reset: () => ask('Удалить прогресс этого курса? Вернуть его нельзя.', () => { Store.reset(cur().id); render(); }),
    pin: (v, b) => { tipOff(); mark1(b.closest('.figbox'), v); hap('sel'); },
    sel: v => { if (A.done) return; A.sel = +v; app.querySelectorAll('.opt').forEach((b, i) => b.classList.toggle('sel', i === A.sel)); hap('sel'); ready(true); },
    put: v => { if (!A.done) { A.seq.push(+v); drawO(); hap('sel'); } }, un: v => { if (!A.done) { A.seq.splice(+v, 1); drawO(); } },
    pl: (v, b) => { if (b.classList.contains('ok')) return; A.left = +v; app.querySelectorAll('[data-a=pl]').forEach(e => e.classList.toggle('sel', e === b)); if (A.right != null) pair(); },
    pr: (v, b) => { if (b.classList.contains('ok')) return; A.right = +v; app.querySelectorAll('[data-a=pr]').forEach(e => e.classList.toggle('sel', e === b)); if (A.left != null) pair(); }
  };
  function pair() {
    const l = app.querySelector(`[data-a=pl][data-v="${A.left}"]`), r = app.querySelector(`[data-a=pr][data-v="${A.right}"]`), ok = A.x.o.some(p => p[0] === A.l[A.left] && p[1] === A.r[A.right]);
    [l, r].forEach(b => { b.classList.remove('sel'); b.classList.add(ok ? 'ok' : 'bad'); if (!ok) setTimeout(() => b.classList.remove('bad'), 600); });
    A.left = A.right = null; if (!ok) { A.miss++; hap('error'); } else { hap('sel'); if (app.querySelectorAll('[data-a=pl].ok').length === A.x.o.length) check(); }
  }
  /* обзор вёрстки: all.html открывает экран по адресу ?demo=<экран>&step=<шаг>&card=<окно внутри шага>&ans=ok|bad, без прокликивания урока */
  function demo(u) {
    const c = cur(), v = u.get('demo'), root = document.documentElement; ts().theme = u.get('theme') || 'auto'; theme(); root.className = 'kind-' + c.k;
    c.q.slice(0, 6).forEach((q, i) => { Store.s.p[c.id].q[q.n] = [1, 1, Store.day() + (i > 3 ? 3 : 0), 0]; });
    const pq = c.q[6]; if (pq && (v === 'path' || !v) && Lesson.has(c, pq)) Store.s.go.l = [{ c: c.id, n: pq.n, i: 8, k: 19, a: [], b: 0 }];
    if (v === 'step') {
      Store.s.p[c.id].q = {}; view = null; startLesson(Q(c, u.get('q'))); root.dataset.steps = L.steps.map(s => s.l ? s.l.k : s.x ? 'x' + s.x.k : Object.keys(s)[0]).join();
      const n = +u.get('step') || 0; if (n) { L.i = L.top = n; vL(); }
      if (L && L.cur && L.cur.l && Teach.wins() > 1) return Teach.peek(+u.get('card') || 0, u.get('ans'));
      const a = u.get('ans'), x = a && A && L && A.x; if (!x) return;
      if (x.k === 'Q' || x.k === 'T') { const r = x.k === 'Q' ? x.o[0] : x.a; act.sel(A.o.findIndex(o => (o === r) === (a === 'ok'))); check(); }
      if (x.k === 'O') { const o = a === 'ok' ? x.o : x.o.slice().reverse(); A.seq = o.map(t => A.o.indexOf(t)); drawO(); check(); }
      if (x.k === 'N') { document.getElementById('num').value = String(a === 'ok' ? x.a : x.a * 3 + 1).replace('.', ','); check(); }
      return;
    }
    if (v === 'review' || v === 'test') return act[v]();
    if (v === 'ticket' || v === 'plan') { startTicket(c.q.slice(0, 2).map(q => q.n), 'Случайные вопросы'); return v === 'plan' ? act.open() : 0; }
    if (['path', 'rev', 'exam', 'me'].includes(v)) tab = v; if (v === 'src') view = { t: 'src' };
    render(); if (v === 'courses') dlgCourses(); if (v === 'date') dlgDate(c.id); if (v === 'report') act.report();
  }
  document.addEventListener('click', e => {
    const p = pinAt(e); if (p) return tipOn(p);
    tipOff();
    const a = e.target.closest('a[href^=http]'); if (a && Store.inTg) { e.preventDefault(); return a.href.startsWith('https://t.me/') ? tg.openTelegramLink(a.href) : tg.openLink(a.href); }
    const t = e.target.closest('[data-b]'); if (t && !t.disabled) return Teach.act(t.dataset.b, t.dataset.v, t);
    const b = e.target.closest('[data-a]'); if (b && !b.disabled && !view && tab === 'path') pos[cur().id] = scrollY;
    if (b && !b.disabled) act[b.dataset.a](b.dataset.v, b);
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'find') { filter = e.target.value; const s = e.target.selectionStart; vPath(true); const f = document.getElementById('find'); f.focus(); try { f.setSelectionRange(s, s); } catch (x) { } }
    if (e.target.dataset.r) Teach.act(e.target.dataset.r, e.target.value);
    if (e.target.id === 'num') ready(/\d/.test(e.target.value));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') tipOff(); if (e.key === 'Enter' && e.target.id === 'num') { const b = bot.querySelector('[data-a=check]'); if (b && !b.disabled) check(); } });
  /* настройка «Fullscreen» в @BotFather не действует на кнопки в чате, поэтому полный экран запрашиваем сами; на компьютере остаётся окно */
  if (Store.inTg) { tg.ready(); tg.expand(); if (/^(ios|android)/.test(tg.platform) && tg.isVersionAtLeast('8.0') && !tg.isFullscreen) tg.requestFullscreen(); tg.onEvent('themeChanged', theme); tg.BackButton.onClick(back); }
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
  theme(); Store.load(C.map(c => c.id)).then(() => {
    /* кнопка бота открывает приложение сразу на нужном курсе: ?c=osv */
    const u = new URLSearchParams(location.search), c = u.get('c'); if (C.some(x => x.id === c) && ts().c !== c) { ts().c = c; Store.saveMeta(); }
    /* ссылка из замечания открывает сам вопрос: ?c=osp&q=11 */
    if (u.get('q') && Q(cur(), u.get('q'))) view = { t: 'q', n: u.get('q') };
    if (Store.demo) return demo(u);
    theme(); render();
  });
})();
