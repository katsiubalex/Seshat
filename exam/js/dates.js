/* Календарь даты экзамена: сетка месяца и подписи. Только чистые функции, даты строками ГГГГ-ММ-ДД. */
(function (root) {
  const M = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  const MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  root.Dates = {
    iso, parse, of: d => iso(d.getFullYear(), d.getMonth(), d.getDate()),
    valid: s => /^20\d\d-\d\d-\d\d$/.test(s) && root.Dates.of(parse(s)) === s,
    /* дни месяца с понедельника, пустые места до первого числа */
    grid: (y, m) => [...Array((new Date(y, m, 1).getDay() + 6) % 7).fill(null), ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => iso(y, m, i + 1))],
    month: (y, m) => M[m][0].toUpperCase() + M[m].slice(1) + ' ' + y,
    text: s => { const d = parse(s); return `${d.getDate()} ${MG[d.getMonth()]} ${d.getFullYear()}`; },
    wday: s => WD[parse(s).getDay()],
    shift: (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return root.Dates.of(d); }
  };
})(window);
