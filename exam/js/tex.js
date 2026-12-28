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
  const text = n => {
    const t = n.data; if (!t.includes('$') || !n.parentNode || n.parentNode.closest('svg,script,style,textarea,.katex')) return;
    /* одна обёртка: иначе во flex-строке каждый кусок фразы станет отдельным столбцом */
    const box = doc.createElement('span'); let i = 0;
    /* знак препинания остаётся на строке с формулой */
    t.replace(/\$([^$]+)\$([.,;:!?)»]*)/g, (m, s, z, at) => {
      box.append(t.slice(i, at)); const e = doc.createElement('span'); e.className = 'tex'; e.dataset.f = m; e.innerHTML = html(s);
      const l = [...e.querySelectorAll('.katex-html>.base')].pop(); if (z) { const c = doc.createElement('span'); c.className = 'tp'; c.textContent = z; (l || e).append(c); } box.append(e); i = at + m.length;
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
  root.Tex = { html, plain, src, read };
  if (!doc) return;
  new MutationObserver(l => { for (const m of l) if (m.type === 'characterData') text(m.target); else m.addedNodes.forEach(walk); }).observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
  if (doc.body) walk(doc.body);
})(window);
