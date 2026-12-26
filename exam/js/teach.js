/* Обучающие шаги урока: объяснение, ситуация, сортировка, поиск нарушений, тренажёр графика, ответ по памяти. Ошибки здесь не записываются, записывает проверка в конце. */
(function (root) {
  let S, s, api, box;
  const $ = q => box.querySelector(q), esc = t => api.esc(t);
  const btn = (b, t, off) => `<button class="btn" data-${b} ${off ? 'disabled' : ''}>${t}</button>`;
  const foot = (html, cls = '') => api.foot(`<div class="foot ${cls}" ${cls ? 'role="status"' : ''}><div>${html}</div></div>`);
  const say = (ok, h, t, b) => { if (b === NEXT) api.passed(); api.hap(ok ? 'success' : 'error'); foot(`<h3>${h}</h3><p>${esc(t)}</p>${b}`, ok ? 'ok' : 'bad'); };
  const NEXT = btn('a="next"', 'Дальше'), par = a => (a || []).map(t => `<p>${esc(t)}</p>`).join('');
  /* три вида, которые нельзя спутать (RULES.md, «Вид»): вопрос со знаком «?», вариант ответа с буквой, слово в словаре без рамки */
  const ask = (h, tag = 'p') => `<${tag} class="ask"><i aria-hidden="true">?</i><span>${h}</span></${tag}>`, letter = i => `<i class="lt1" aria-hidden="true">${'АБВГДЕЖЗ'[i]}</i>`;
  /* жирным только термин: слова до двоеточия, а если двоеточия нет, весь короткий ответ; каждая часть «термин: пояснение» размечается отдельно */
  const term = t => { const a = t.split(/(?<=\.)\s+(?=[А-ЯЁA-Z])/).reduce((r, x) => { if (r.length && /^\d+\.$/.test(r[r.length - 1])) r[r.length - 1] += ' ' + x; else r.push(x); return r; }, []); const c = a.some(x => /:\s/.test(x)); return a.map((x, i) => { const k = x.search(/:\s/); return k > 0 ? `<b>${esc(x.slice(0, k))}</b>${esc(x.slice(k))}` : !c && !i && x.length <= 70 ? `<b>${esc(x)}</b>` : esc(x); }).join(' '); };
  const flow = a => `<ol class="qa">${a.map((x, i) => { const q = x[0].endsWith('?'); return `<li class="${q ? 'qn' : ''}"><i aria-hidden="true">${q ? '?' : i + 1}</i><b>${esc(x[0])}</b>${q ? '<i class="to" aria-hidden="true">→</i>' : ''}<span>${q ? term(x[1]) : esc(x[1])}</span></li>`; }).join('')}</ol>`;
  /* термины урока: в объяснении открыты, в тренажёре свёрнуты, если слово не новое */
  const list = t => `<dl class="gl">${t.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>`;
  const words = () => s.k === 'text' ? s.t && s.t.length ? `<h2>Новые термины</h2>${list(s.t)}` : '' : api.words.length ? `<details class="wd" ${s.t && s.t.length ? 'open' : ''}><summary>${s.t && s.t.length ? 'Новые термины' : 'Глоссарий урока'}</summary>${list(s.t || api.words)}</details>` : '';
  const top = (h, k, q) => `${k ? `<p class="kick">${k}</p>` : ''}${q ? ask(esc(h), 'h1') : `<h1>${esc(h)}</h1>`}${s.v ? api.pic(s.v) : ''}${LEARN[s.k] ? words() : ''}`;
  const LEARN = { lab: 1, shift: 1 };
  /* порядок чтения один на всех экранах: предмет, рисунок, условие, вопрос, ответ. Вопрос стоит прямо перед действием, поэтому его отделяют от условия: [условие, вопрос] */
  const ABBR = /(?:^|[\s(«])(?:г|ул|им|т|д|е|п|рис|табл|ст|разд|см|пр|№)\.$/;
  const sents = t => t.split(/(?<=[.!?…]»?)\s+(?=[«(]?[А-ЯЁA-Z\d])/).reduce((a, x) => { if (a.length && ABBR.test(a[a.length - 1])) a[a.length - 1] += ' ' + x; else a.push(x); return a; }, []);
  const split = t => { const a = sents(t); let i = a.length - 1; for (let j = i; j >= 0; j--) if (/\?»?$/.test(a[j])) { i = j; break; } while (i && /\?$/.test(a[i - 1])) i--; return [a.slice(0, i).join(' '), a.slice(i).join(' ')]; };
  /* ситуация урока: вопрос задан полем q (при заголовке h), последним предложением условия или самим заголовком */
  const parts = s => {
    const p = s.p.slice(), [c, q] = split(p[p.length - 1]);
    if (s.h) return { h: s.h, p, q: s.q };
    if (/\?$/.test(q) || /^(Найдите|Определите|Выберите|Рассчитайте)/.test(q)) { p.pop(); if (c) p.push(c); return { h: s.q, p, q }; }
    return /\?$/.test(s.q) ? { h: 'Ситуация', p, q: s.q } : { h: s.q, p, q: 'Какое решение верное?' };
  };
  const max = c => c.max || Math.max(...(c.ms || [c.m]).map(m => Lab.plan(m, days(c, m), c.w, 'seq').T));
  const days = (c, m) => c.all ? c.w.map(() => c.all / m) : c.d;
  const stat = p => Array.isArray(s.d && s.d[0]) ? `<div class="st2 st3"><p><b class="num">${p.T}</b><span>дней срок</span></p><p><b class="num">${p.crew}</b><span>дней ждут бригады</span></p><p><b class="num">${p.site}</b><span>дней ждут участки</span></p></div>` : `<div class="st2"><p><b class="num">${p.T}</b><span>дней срок</span></p><p><b class="num">${p.R}</b><span>человек сразу</span></p></div>`;
  /* ползунок по целым комплектам бригад: доли бригады не бывает */
  const slide = (m, n) => `<label class="stack crews"><span class="row"><span class="g">Участков в работе одновременно</span><b class="num"></b></span><input type="range" data-r="crews" min="1" max="${m}" step="1" value="${n}"><span class="ends sm mut"><span>Последовательно</span><span>Параллельно</span></span></label>`;
  const slid = (c, m, n) => {
    const full = Lab.plan(m, c.d, c.w, m), p = Lab.plan(m, c.d, c.w, n), i = $('.crews input'); i.setAttribute('aria-valuetext', `${n} из ${m}, срок ${p.T} дн., людей сразу ${p.R}`);
    $('.crews b').textContent = `${n} из ${m}`; $('.stat').innerHTML = stat(p); $('.pic').innerHTML = Lab.svg(p, c.d, c.w, m * full.T, full.R);
    if ($('.sum')) $('.sum').textContent = `${p.T} дн. × ${api.fmt(p.work / p.T)} чел. в среднем = ${p.work} человеко-дня`;
  };
  const V = {
    text() {
      const c = s.chart;
      api.show(`${top(s.h)}<div class="read">${par(s.p)}</div>${s.flow ? flow(s.flow) : ''}${c ? `<div class="card site">${Lab.site(c.d, c.w)}</div>` : ''}${c && c.crews ? `<div class="stat"></div><div class="card pic"></div>${slide(c.m, 1)}<p class="sum" role="status"></p>` : c ? c.modes.map(m => { const p = Lab.plan(c.m, c.d, c.w, m); return `<div class="card stack"><h3>${Lab.MODE[m]}: ${p.T} дн.</h3>${Lab.svg(p, c.d, c.w, max(c))}</div>`; }).join('') : ''}${s.g ? `<div class="card">${api.figure(s.g)}</div>` : ''}${words()}${s.key ? `<p class="key">${esc(s.key)}</p>` : ''}`); if (c && c.crews) slid(c, c.m, 1); foot(NEXT);
    },
    pick() {
      S.o = api.shuf(s.o);
const c = parts(s);
      api.show(`${top(c.h)}<div class="read">${par(c.p)}</div>${words()}${ask(esc(c.q))}<div class="opts">${S.o.map((o, i) => `<button class="opt" data-b="pick" data-v="${i}">${letter(i)}<span>${esc(o[0])}</span></button>`).join('')}</div>`); foot(btn('a="next"', 'Выберите решение', 1));
    },
    sort() {
      S.q = api.shuf(s.i.map((_, i) => i)); S.log = []; S.at = 0;
      api.show(`${s.q ? top(s.h, 'Тренажёр') : top('Тренажёр')}<div class="read">${par([s.p])}</div>${words()}${ask(esc(s.q || s.h))}<p class="sm mut left"></p><div class="card item"></div><div class="opts bins">${s.b.map((b, i) => `<button class="opt" data-b="bin" data-v="${i}">${letter(i)}<span>${esc(b)}</span></button>`).join('')}</div>`); one();
    },
    find() {
      S.sel = new Set(); const [c, q] = split(s.p);
      api.show(`${top(s.h, 'Тренажёр')}${c ? `<div class="read">${par([c])}</div>` : ''}${words()}${ask(esc(q))}<div class="opts">${s.i.map((x, i) => `<button class="opt mk" data-b="mark" data-v="${i}" aria-pressed="false"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></i><span>${esc(x[0])}<b class="sm vd" hidden></b><span class="sm why" hidden>${esc(x[2])}</span></span></button>`).join('')}</div>`); foot(btn('b="found"', 'Проверить', 1));
    },
    lab() {
      Object.assign(S, { t: 0, log: [], m: s.m, mode: s.crews ? 1 : s.modes[0] });
      api.show(`${top(s.h, 'Тренажёр')}<div class="card goal"></div><div class="stat"></div><div class="card pic"></div><div class="ctl stack"></div>`); goal();
    },
    shift() {
      S.off = s.w.map((_, j) => j ? s.from[j - 1] : 0);
      api.show(`${top(s.h, 'Тренажёр')}<div class="card">${ask(esc(s.p))}<div class="site"></div></div><div class="stat"></div><div class="card pic"></div><div class="ctl stack"></div>`); ctl(); foot(btn('b="take"', 'Проверить график'));
    },
    test() { api.show(`${top('Проверка')}<div class="read">${par(['Объяснений больше не будет. Дальше задания на понимание: новые ситуации, которых в уроке не было.', 'После ошибки будет подсказка и вторая попытка. Такое задание вернётся в конце. Решите его верно, и ошибка снимется.'])}</div>`); foot(btn('a="next"', 'Начать проверку')); },
    tell() {
      api.show(`${top('Ответьте на билет', 'По памяти')}${ask(esc(api.title))}<p class="mut">Проговорите ответ вслух или набросайте тезисы. Потом сравните с планом. Текст никуда не отправляется и не сохраняется.</p><textarea class="inp" rows="7" aria-label="Ваш ответ" placeholder="Мои тезисы">${esc(S.txt || '')}</textarea>`); foot(btn('b="open"', 'Сравнить с планом'));
    }
  };
  /* карточки сортировки идут по одной; S.log помнит отвеченные, S.at показывает, какая открыта: стрелка «Назад» листает их, ответ при этом не меняется */
  function one() {
    const old = S.log[S.at], i = old ? old.i : S.q[0]; $('.left').textContent = `Осталось: ${old ? old.left : S.q.length}`; $('.item').innerHTML = esc(s.i[i][0]);
    const o = [...box.querySelectorAll('.bins .opt')]; o.forEach(b => b.classList.remove('ok', 'bad')); if (old) return sorted(old, o); foot(btn('a="next"', 'Выберите, куда отнести', 1));
  }
  function sorted({ i, v }, o) {
    const x = s.i[i], ok = v === x[1]; o[x[1]].classList.add('ok'); if (!ok) o[v].classList.add('bad');
    foot(`<h3>${ok ? 'Верно' : `Правильный ответ: ${s.b[x[1]]}`}</h3><p>${esc(x[2])}</p>${S.at < S.log.length - 1 || S.q.length ? btn('b="one"', 'Следующее') : NEXT}`, ok ? 'ok' : 'bad');
  }
  function goal() {
    const q = s.q[S.t], old = S.log[S.t]; if (q.at) S.m = q.at; S.ok = 0; if (s.crews) S.mode = 1; if (old) Object.assign(S, old); if (s.crews) $('.ctl').innerHTML = slide(S.m, S.mode);
    $('.goal').innerHTML = `<p class="sm mut">Задача ${S.t + 1} из ${s.q.length}</p>${ask(esc(q.q))}<div class="site"></div>`; ctl(); S.ok ? solved(q) : foot(btn('b="take"', 'Принять решение'));
  }
  const solved = q => foot(`<h3>Задача решена</h3><p>${esc(q.why)}</p>${S.t === s.q.length - 1 ? NEXT : btn('b="more"', 'Следующая задача')}`, 'ok');
  const hold = () => { S.log[S.t] = { m: S.m, mode: S.mode, ok: S.ok }; };
  const now = () => { const d = S.off ? s.d : days(s, S.m); return [Lab.plan(S.off ? s.m : S.m, d, s.w, S.mode, S.off), d]; };
  function ctl() {
    $('.site').innerHTML = Lab.site(now()[1], s.w, s.all && 'одной захватке');
    if (s.crews) return slid(s, S.m, S.mode);
    const [p, d] = now(), q = s.q && s.q[S.t]; let h = '';
    const step = (t, v, b, a) => `<div class="row stp"><span class="g">${esc(t)}</span><button class="chip" data-b="${b}" data-v="${a}:-1" aria-label="Меньше">−</button><b class="num">${v}</b><button class="chip" data-b="${b}" data-v="${a}:1" aria-label="Больше">+</button></div>`;
    if (S.off) h = '<div class="st2">' + s.w.slice(1).map((w, j) => step(`${w[0]}, после дня`, S.off[j + 1], 'off', j + 1)).join('') + '</div>';
    else { if (s.modes.length > 1) h = `<div class="chips">${s.modes.map(m => `<button class="chip" data-b="mode" data-v="${m}" aria-pressed="${m === S.mode}">${Lab.MODE[m]}</button>`).join('')}</div>`; if (s.ms && !q.at) h += step(s.all ? `Захваток (по ${api.fmt(s.all / S.m)} дн. каждой бригаде)` : 'Участков', S.m, 'm', 0); }
    $('.stat').innerHTML = stat(p); $('.pic').innerHTML = s.cyc ? Lab.cyc(p, d, s.max) : Lab.svg(p, d, s.w, S.off ? s.max : max(s)); $('.ctl').innerHTML = h;
  }
  const verdict = (bad, sel) => bad ? sel ? ['ok', 'Вы отметили верно: это нарушение'] : ['bad', 'Вы пропустили: это нарушение'] : sel ? ['bad', 'Вы отметили зря: нарушения нет'] : ['', 'Нарушения нет'];
  const again = () => { if (S.ok) return; foot(btn('b="take"', S.off ? 'Проверить график' : 'Принять решение')); };
  const H = {
    pick(v, b) { const o = S.o[v]; box.querySelectorAll('.opt').forEach(x => { if (x !== b && o[2]) x.classList.add('off'); }); if (S.done) return; b.classList.add(o[2] ? 'ok' : 'bad'); if (o[2]) S.done = 1; say(o[2], o[2] ? 'Верное решение' : 'Почему нет', o[1], o[2] ? NEXT : '<p class="sm mut">Выберите другое решение.</p>'); },
    bin(v, b) {
      if (S.log[S.at]) return; const left = S.q.length, i = S.q.shift(), ok = +v === s.i[i][1]; if (!ok) S.q.push(i);
      S.log.push({ i, v: +v, left }); api.hap(ok ? 'success' : 'error'); if (!S.q.length) api.passed(); sorted(S.log[S.at], [...box.querySelectorAll('.bins .opt')]);
    },
    one() { S.at++; one(); },
    mark(v, b) { if (S.done) return; v = +v; S.sel.has(v) ? S.sel.delete(v) : S.sel.add(v); b.classList.toggle('sel', S.sel.has(v)); b.setAttribute('aria-pressed', S.sel.has(v)); api.hap('sel'); foot(btn('b="found"', 'Проверить', !S.sel.size)); },
    found() {
      S.done = 1; const n = s.i.filter(x => x[1]).length, hit = s.i.filter((x, i) => x[1] && S.sel.has(i)).length, extra = S.sel.size - hit;
      /* цвет говорит, верно ли ответил ученик, галочка остаётся на том, что он отметил */
      box.querySelectorAll('.opt').forEach((b, i) => {
        const [c, t] = verdict(s.i[i][1], S.sel.has(i)), d = b.querySelector('.vd'); b.classList.remove('sel'); if (c) b.classList.add(c); d.textContent = t; d.hidden = b.querySelector('.why').hidden = false;
      });
      say(hit === n && !extra, `Найдено ${hit} из ${n}`, extra ? `Лишних отметок: ${extra}. Пояснения стоят под каждой записью.` : 'Пояснения стоят под каждой записью.', NEXT); scrollTo(0, 0);
    },
    mode(v) { S.mode = v; api.hap('sel'); ctl(); again(); },
    crews(v) { if (s.k === 'text') return slid(s.chart, s.chart.m, +v); S.mode = +v; ctl(); again(); },
    m(v) { const l = s.ms, i = l.indexOf(S.m) + +v.split(':')[1]; if (l[i]) { S.m = l[i]; ctl(); again(); } },
    off(v) { const [j, a] = v.split(':').map(Number), n = S.off[j] + a; if (n >= 0 && n + s.m * s.d[j] <= s.max) { S.off[j] = n; ctl(); again(); } },
    take() {
      const [p] = now(), q = S.off ? s : s.q[S.t], no = Lab.judge(q, p, S.mode, S.m);
      if (no) return say(0, 'Пока не подходит', no + (S.off && !p.clash.length ? ' Где-то бригада выходит позже, чем могла бы.' : ''), btn('b="take"', 'Проверить ещё раз'));
      S.ok = 1; say(1, 'Задача решена', q.why, S.off || S.t === s.q.length - 1 ? NEXT : btn('b="more"', 'Следующая задача'));
    },
    more() { hold(); S.t++; goal(); scrollTo(0, 0); },
    open() {
      const t = S.txt = $('textarea').value.trim(); S.chk = S.chk || {}; S.open = 1;
      api.show(`${top('Сравните с планом', 'По памяти')}<p class="mut">Отметьте то, что вы назвали. Остальное вернётся в повторении.</p>${t ? `<details class="card"><summary>Мои тезисы</summary><p style="white-space:pre-wrap">${esc(t)}</p></details>` : ''}<div class="card">${api.plan.map((x, i) => `<button class="chk" data-b="chk" data-v="${i}" aria-pressed="${!!S.chk[i]}"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg></i><span>${esc(x)}</span></button>`).join('')}</div><details class="card"><summary>Пример связного ответа</summary><p>${esc(s.a)}</p></details>`); foot(btn('b="told"', 'Дальше'));
    },
    chk(v, b) { S.chk[v] = !S.chk[v]; b.setAttribute('aria-pressed', S.chk[v]); api.hap('sel'); },
    told() { api.missed(api.plan.map((_, i) => i).filter(i => !S.chk[i])); }
  };
  /* «Назад» внутри шага: предыдущая карточка, предыдущая задача, свои тезисы. false: шаг открыт на первом окне, назад идёт приложение */
  function back() {
    if (s.k === 'sort' && S.at) { S.at--; one(); } else if (s.k === 'lab' && S.t) { hold(); S.t--; goal(); } else if (s.k === 'tell' && S.open) { S.open = 0; V.tell(); } else return false;
    scrollTo(0, 0); return true;
  }
  /* обзор вёрстки (all.html): окна внутри шага открываются по номеру, без ответа на предыдущие; ans: 'ok' или 'bad' сразу показывает экран после ответа */
  const wins = () => s.k === 'sort' ? s.i.length : s.k === 'lab' ? s.q.length : s.k === 'tell' ? 2 : 1;
  const win = () => s.k === 'sort' ? (S.log[S.at] || { i: S.q[0] }).i : s.k === 'lab' ? S.t : S.open ? 1 : 0;
  function peek(n, ans) {
    n = Math.max(0, Math.min(wins() - 1, n));
    if (s.k === 'sort') {
      Object.assign(S, { q: s.i.map((_, i) => i).slice(n), log: [], at: 0 }); one(); const r = s.i[n][1];
      if (ans) H.bin(ans === 'ok' ? r : (r + 1) % s.b.length);
    } else if (s.k === 'lab') {
      Object.assign(S, { t: n, log: [], m: s.m, mode: s.crews ? 1 : s.modes[0] }); goal();
      if (ans === 'ok') {
        const q = s.q[n], ms = s.crews || q.at ? [S.m] : s.ms || [S.m];
        for (const m of ms) for (const mode of s.crews ? [...Array(m).keys()].map(i => i + 1) : s.modes) if (!S.ok && !Lab.judge(q, Lab.plan(m, days(s, m), s.w, mode), mode, m)) { S.log[n] = { m, mode, ok: 1 }; goal(); }
      }
    } else if (s.k === 'tell') { if (n && !S.open) H.open(); else if (!n && S.open) back(); }
  }
  root.Teach = { term, back, wins, win, peek, ask, split, parts, letter, KINDS: Object.keys(V), verdict, list: (t, e) => { api = api || {}; api.esc = e; return list(t); }, get: () => [s, api, S], set: a => { [s, api, S] = a; box = api.box; }, render(step, a) { s = step; api = a; S = {}; box = a.box; V[s.k](); }, act(k, v, b) { H[k](v, b); } };
})(window);
