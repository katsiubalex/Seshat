/* Обзор вёрстки: экраны открываются в рамках самим приложением (app.js, demo), прогресс не меняется */
(function () {
  const C = window.SESHAT_EXAM.courses, F = window.Figures, u = new URLSearchParams(location.search), ctl = document.getElementById('ctl'), out = document.getElementById('out');
  const S = { t: 'steps', c: 'osp', q: '', th: 'dark', w: '375', a: '' }; Object.keys(S).forEach(k => { if (u.get(k)) S[k] = u.get(k); });
  const SCR = { path: 'Курс', courses: 'Выбор курса', date: 'Дата экзамена', rev: 'Повторение', review: 'Занятие повторения', exam: 'Экзамен', ticket: 'Билет', plan: 'Сверка с планом', test: 'Тест', me: 'Настройки', src: 'Источники', report: 'Замечание' };
  const KIND = { text: 'объяснение', pick: 'ситуация', sort: 'сортировка', find: 'поиск нарушений', lab: 'тренажёр графика', shift: 'расстановка бригад', test: 'начало проверки', tell: 'ответ по памяти', th: 'тезисы', r: 'как считать', f: 'порядок', g: 'схема', z: 'расчёт', xQ: 'выбор ответа', xT: 'верно или неверно', xO: 'порядок', xP: 'пары', xN: 'задача с числом' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const course = () => C.find(c => c.id === S.c) || C[0];
  const sel = (k, t, o) => `<label>${t}<select data-k="${k}">${o.map(([v, n]) => `<option value="${v}"${S[k] === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
  let run = 0;
  /* высота рамки равна высоте экрана, поэтому видно всё сразу и без прокрутки внутри */
  function fit(f, min) {
    const d = f.contentDocument, a = d && d.getElementById('app'); if (!a) return;
    const h = () => { f.style.height = Math.max(min, Math.ceil(a.getBoundingClientRect().height + f.contentWindow.scrollY + a.offsetTop)) + 'px'; };
    d.fonts.ready.then(h); new f.contentWindow.ResizeObserver(h).observe(a); h();
  }
  function frame(name, p, min = 420) {
    const g = document.createElement('figure'), url = './?' + new URLSearchParams({ c: S.c, theme: S.th, ...p });
    g.innerHTML = `<figcaption><b>${esc(name)}</b><span class="act"><button type="button" aria-label="Сбросить: ${esc(name)}">Сбросить</button><a href="${esc(url)}" target="_blank">Отдельно</a></span></figcaption><iframe loading="lazy" title="${esc(name)}" width="${S.w}" src="${esc(url)}"></iframe>`;
    const f = g.firstElementChild.nextElementSibling; f.onload = () => { if (min) fit(f, min); else f.style.height = '720px'; };
    /* сброс: рамка заново открывает свой исходный адрес, остальная страница не трогается */
    g.querySelector('button').onclick = () => { g.querySelector('a').href = url; if (f.pager) f.addEventListener('load', f.pager, { once: true }); f.contentWindow.location.replace(f.src); };
    out.append(g); return f;
  }
  /* переключатель окон внутри шага: карточки сортировки, задачи тренажёра, тезисы и план */
  const WIN = { sort: 'Карточка', lab: 'Задача', tell: 'Окно' };
  function pager(f, kind, ans) {
    if (!WIN[kind]) return; const my = run, box = document.createElement('div'); box.className = 'pg'; f.parentNode.querySelector('.pg')?.remove(); f.before(box); f.pager = () => pager(f, kind, ans);
    const wait = setInterval(() => {
      const w = f.contentWindow, d = f.contentDocument; if (my !== run) return clearInterval(wait); if (!d || !d.documentElement || !d.documentElement.dataset.steps || !w.Teach) return; clearInterval(wait);
      const n = w.Teach.wins(), link = f.parentNode.querySelector('a'); if (n < 2) return box.remove();
      box.innerHTML = '<button type="button" data-d="-1" aria-label="Назад">‹</button><span role="status"></span><button type="button" data-d="1" aria-label="Вперёд">›</button>';
      const [prev, next] = box.querySelectorAll('button'), upd = () => {
        const i = w.Teach.win(), u = new URL(link.href); box.querySelector('span').textContent = `${WIN[kind]} ${i + 1} из ${n}`; prev.disabled = !i; next.disabled = i === n - 1;
        u.searchParams.set('card', i); link.href = u;
      };
      box.onclick = e => { const b = e.target.closest('button'); if (b) { w.Teach.peek(w.Teach.win() + +b.dataset.d, ans); upd(); } };
      /* окно можно сменить и в самой рамке, ответив на карточку; после ухода с шага листать нечего */
      d.addEventListener('click', e => { if (e.target.closest('[data-a]')) { const x = e.target.closest('[data-a]').dataset.a; if (/next|quit|far/.test(x) || !d.querySelector('.item,.goal,textarea,.chk')) return box.remove(); } upd(); });
      upd();
    }, 60);
  }
  function steps() {
    const my = run, p = { demo: 'step', q: S.q };
    frame('Страница вопроса', { demo: 'q', q: S.q }); if (!Lesson.has(course(), course().q.find(q => q.n === S.q))) return;
    const f = frame('Шаг 1', { ...p, step: 0 }); f.loading = 'eager';
    /* число и вид шагов знает само приложение: их сообщает первая рамка */
    const wait = setInterval(() => {
      const d = f.contentDocument, l = d && d.documentElement && d.documentElement.dataset.steps; if (my !== run) return clearInterval(wait); if (!l) return; clearInterval(wait);
      const a = l.split(','); f.parentNode.querySelector('b').textContent = 'Шаг 1, ' + KIND[a[0]]; pager(f, a[0]);
      a.forEach((k, i) => {
        const n = `Шаг ${i + 1}, ${KIND[k] || k}`; if (i) pager(frame(n, { ...p, step: i }), k);
        if (S.a && /^x[QTON]$/.test(k)) { frame(n + ': верно', { ...p, step: i, ans: 'ok' }); frame(n + ': ошибка', { ...p, step: i, ans: 'bad' }); }
        if (S.a && WIN[k] && k !== 'tell') for (const [ans, t] of k === 'sort' ? [['ok', 'верно'], ['bad', 'ошибка']] : [['ok', 'верно']]) pager(frame(`${n}: ${t}`, { ...p, step: i, ans }), k, ans);
      });
      frame('Конец урока', { ...p, step: a.length });
    }, 60);
  }
  function pics() {
    const c = course(), add = (t, n, s) => { out.insertAdjacentHTML('beforeend', `<figure><figcaption><b>${esc(t)}</b><span class="mut">${esc(n)}</span></figcaption>${s}</figure>`); };
    c.q.forEach(q => { (q.l ? q.l.s : []).forEach((s, i) => { if (F.V[s.v]) add(s.h || s.q, `${q.n}, шаг ${i + 1}`, F.pic(s.v)); }); q.g.forEach(g => add(F.F[g].t, 'вопрос ' + q.n, F.svg(g))); });
  }
  function draw() {
    const c = course(), own = c.q.filter(q => q.l); run++; if (!c.q.some(q => q.n === S.q)) S.q = (own[0] || c.q[0]).n;
    document.documentElement.dataset.theme = S.th; document.documentElement.className = 'kind-' + c.k;
    history.replaceState(null, '', '?' + new URLSearchParams(S)); const opt = l => l.map(q => [q.n, `${q.n}. ${q.t}`.slice(0, 90)]);
    ctl.innerHTML = sel('t', 'Что показать', [['steps', 'Вопрос и весь урок'], ['app', 'Остальные экраны'], ['pics', 'Все рисунки курса']]) + sel('c', 'Курс', C.map(x => [x.id, x.t])) + (S.t === 'steps' ? sel('q', 'Вопрос', [...opt(own), ...opt(c.q.filter(q => !q.l))]) : '') +
      sel('th', 'Тема', [['dark', 'Тёмная'], ['light', 'Светлая']]) + (S.t === 'pics' ? '' : sel('w', 'Ширина экрана', [['320', '320'], ['375', '375'], ['430', '430'], ['768', '768']])) + (S.t === 'steps' ? `<label class="ck"><input type="checkbox" data-k="a"${S.a ? ' checked' : ''}>Экраны после ответа</label>` : '');
    out.replaceChildren(); out.className = S.t === 'pics' ? 'pics' : ''; out.style.setProperty('--w', (S.t === 'pics' ? 360 : S.w) + 'px'); scrollTo(0, 0);
    if (S.t === 'app') Object.entries(SCR).forEach(([k, t]) => frame(t, { demo: k }, /courses|date|report/.test(k) ? 0 : 420)); else if (S.t === 'pics') pics(); else steps();
  }
  ctl.addEventListener('change', e => { const k = e.target.dataset.k; S[k] = e.target.type === 'checkbox' ? (e.target.checked ? '1' : '') : e.target.value; if (k === 'c') S.q = ''; draw(); });
  draw();
})();
