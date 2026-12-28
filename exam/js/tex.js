/* Формулы: в тексте пишутся как $…$ (LaTeX), на странице их набирает KaTeX. Наблюдатель меняет текст до отрисовки, поэтому экранам о формулах знать не нужно.
   На схемах (SVG) формулы готовыми контурами: h.fx в figures.js, сценарий tools/author/formula.js. */
(function (root) {
  const re = /\$([^$]+)\$/g, doc = root.document;
  const html = s => root.katex.renderToString('\\displaystyle ' + s.replace(/\u2060/g, ''), { throwOnError: false, strict: 'ignore' });
  /* то же обычным текстом: для подписей, которые читает программа экранного доступа */
  const SIGN = { cdot: '·', times: '×', sum: '∑', ldots: '…', rightleftarrows: '⇄', to: '→', le: '≤', ge: '≥', approx: '≈', alpha: 'α', beta: 'β', gamma: 'γ', Delta: 'Δ', zeta: 'ζ', eta: 'η', lambda: 'λ', mu: 'μ', nu: 'ν', rho: 'ρ', tau: 'τ', phi: 'φ', psi: 'ψ', Psi: 'Ψ', omega: 'ω', max: 'max', min: 'min', left: '', right: '' };
  const plain = t => t.replace(re, (_, s) => {
    for (let p; p !== s;) { p = s; s = s.replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, '$1').replace(/\{,\}/g, ',').replace(/_\{([^{}]*)\}/g, '$1').replace(/\^\{([^{}]*)\}/g, '^$1'); }
    return s.replace(/\\([a-zA-Z]+)/g, (m, k) => SIGN[k] ?? k).replace(/\\%/g, '%').replace(/\\[, ]/g, ' ').replace(/[{}_]/g, '').replace(/ {2,}/g, ' ');
  });
  /* Выносная формула: отдельной строкой по центру. Это определение величины (слева обозначение, справа действие с обозначениями) или уравнение реакции,
     после которых фраза закончена знаком препинания, единицей измерения или концом текста. Возвращает единицу, которая уходит в строку формулы, или null */
  const ONE = '(?:%|кВт|МПа|кПа|Па|руб|сут|год|мин|чел|дн|мм|см|км|кг|мг|м³|м²|м|г|т|л|ч|с|га)', UNIT = new RegExp(`^[ \\u00a0]${ONE}(?:\\.?[-·/\\u2060]+${ONE})*(?:[.,;:]+|$)(?=\\s|$)`);
  const apart = (s, z, before, after) => {
    const at = s.indexOf('='), left = s.slice(0, at), right = s.slice(at + 1), vars = t => /[A-Za-zА-Яа-яЁё]/.test(t.replace(/\\(?!text|mathrm|alpha|beta|gamma|Delta|zeta|eta|lambda|mu|nu|rho|tau|phi|psi|Psi|omega)[a-zA-Z]+/g, ''));
    const def = at > 0 && vars(left) && !/\\(?:cdot|le|ge|approx)\b|[<>+]/.test(left) && vars(right) && /\\(?:d?frac|cdot|sqrt|sum)|[+\-/]/.test(right.replace(/_\{[^{}]*\}/g, ''));
    if (!def && !/\\(?:rightleftarrows|rightleftharpoons|rightarrow|to)\b/.test(s) || /[(«]\s*$/.test(before) || /[)»]/.test(z)) return null;
    const u = after.match(UNIT); return u ? u[0] : z || !after.trim() ? '' : null;
  };
  /* выносная формула шире строки: до четверти уменьшается, чтобы остаться целой; если этого мало, делится по знакам действий, а неделимая дробь ужимается */
  const fit = e => {
    const k = e.querySelector('.katex'), w = e.clientWidth; if (!k || !w) return;
    k.style.fontSize = ''; k.style.whiteSpace = 'nowrap'; const size = r => { k.style.fontSize = (1.08 * r).toFixed(3) + 'em'; }, one = w / (k.getBoundingClientRect().width + 2);
    if (one >= 1) return; if (one >= .75) return size(one);
    k.style.whiteSpace = ''; const part = w / (Math.max(...[...k.querySelectorAll('.katex-html>.base')].map(x => x.getBoundingClientRect().width)) + 2); if (part < 1) size(part);
  };
  /* ширина строки становится известна, когда раздел раскрыт, и меняется при повороте экрана */
  const seen = new WeakMap(), sized = doc && root.ResizeObserver && new root.ResizeObserver(l => l.forEach(({ target: e }) => { if (seen.get(e) !== e.clientWidth) { seen.set(e, e.clientWidth); fit(e); } }));
  if (doc && doc.fonts && doc.fonts.addEventListener) doc.fonts.addEventListener('loadingdone', () => doc.querySelectorAll('.tex.eq').forEach(fit));
  const INLINE = 'button,summary,label,h1,h2,h3,dt,table,.row,.leg,.lgs,.tip,.flow,.foot';
  const text = n => {
    /* части одной формулы, записанные через пробел «$…$ $…$» ради задания с пропуском, показываются вместе */
    const t = n.data.replace(/\$ \$/g, ' '); if (!t.includes('$') || !n.parentNode || n.parentNode.closest('svg,script,style,textarea,.katex')) return;
    /* одна обёртка: иначе во flex-строке каждый кусок фразы станет отдельным столбцом */
    const box = doc.createElement('span'), can = !n.parentNode.closest(INLINE); let i = 0;
    /* знак препинания остаётся на строке с формулой */
    t.replace(/\$([^$]+)\$([.,;:!?)»]*)/g, (m, s, z, at) => {
      const u = can ? apart(s, z, t.slice(0, at), t.slice(at + m.length)) : null; if (u) { z += u; m += u; }
      box.append(t.slice(i, at)); const e = doc.createElement('span'); e.className = u === null ? 'tex' : 'tex eq'; e.dataset.f = m; e.innerHTML = html(s);
      const l = [...e.querySelectorAll('.katex-html>.base')].pop(); if (z) { const c = doc.createElement('span'); c.className = 'tp'; c.textContent = z; (l || e).append(c); } box.append(e); if (u !== null && sized) sized.observe(e); i = at + m.length;
    });
    if (i) { box.append(t.slice(i)); n.replaceWith(box); }
  };
  const walk = n => {
    if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 || n.classList.contains('tex')) return;
    const w = doc.createTreeWalker(n, 5), a = []; for (let x = n; x; x = w.nextNode()) a.push(x);
    for (const x of a) if (x.nodeType === 3) text(x); else for (const k of ['aria-label', 'alt', 'title', 'placeholder']) { const v = x.getAttribute(k); if (v && v.includes('$')) x.setAttribute(k, plain(v)); }
  };
  /* текст элемента с формулами: src как написано ($…$), read обычными знаками */
  const src = e => { const c = e.cloneNode(true); if (c.querySelectorAll) c.querySelectorAll('.tex').forEach(x => x.replaceWith(x.dataset.f)); return c.textContent; }, read = e => plain(src(e));
  root.Tex = { html, plain, apart, src, read };
  if (!doc) return;
  new MutationObserver(l => { for (const m of l) if (m.type === 'characterData') text(m.target); else m.addedNodes.forEach(walk); }).observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
  if (doc.body) walk(doc.body);
})(window);
