/* Значки разделов и курсов. Поле 64 × 48, линия currentColor, вода полупрозрачной заливкой, как в icons.js. */
(function (root) {
  const w = d => `<path d="${d}" fill="currentColor" fill-opacity=".13" stroke="none"/>`;
  const l = d => `<path d="${d}"/>`;
  const t = d => `<path d="${d}" stroke-width="1.4"/>`;
  const dots = (a, r) => a.map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="${k || r}" fill="currentColor" stroke="none"/>`).join('');
  const rings = (a, r) => a.map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="${k || r}" stroke-width="1.4"/>`).join('');
  const tx = (x, y, s, v) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="600" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif">${v}</text>`;
  const wave = (y, x = 4, n = 7) => `M${x} ${y}` + 'q4-4 8 0t8 0'.repeat(1) + 't8 0'.repeat(n - 2);
  const DROP = 'M24 5C16 16 11 22 11 30a13 13 0 0 0 26 0C37 22 32 16 24 5z';
  const P = {
    /* курсы */
    c_opv: w('M44 32c-4 5-6 7-6 10a6 5 0 0 0 12 0c0-3-2-5-6-10z') + l('M6 14v14h20a6 6 0 0 1 6 0M6 14h22M6 10v22M38 26h12V20A6 6 0 0 0 44 14H36M26 14v14h12V14M32 14V6M24 6h16') + l('M44 32c-4 5-6 7-6 9a6 5 0 0 0 12 0c0-2-2-4-6-9z'),
    c_osv: w('M32 13c-6 8-9 12-9 16a9 9 0 0 0 18 0c0-4-3-8-9-16z') + l('M32 13c-6 8-9 12-9 16a9 9 0 0 0 18 0c0-4-3-8-9-16z') + l('M12 30A21 21 0 0 1 44 7M44 7l-7-3M44 7l-4 6M52 18A21 21 0 0 1 20 41M20 41l7 3M20 41l4-6'),
    c_evv: w('M4 32h56v10H4z') + l('M4 32h18M42 32h18M4 42h56M22 28v14M42 28v14M22 28h20M32 28V18') + '<ellipse cx="32" cy="12" rx="15" ry="6"/>' + t('M17 12h30M32 6v12'),
    c_rvv: w('M2 40h60v6H2z') + l('M4 40V26h12v14M48 40V26h12v14M16 30L30 10M48 30L34 10M10 26v-6M54 26v-6') + t('M19 34l12-17M45 34L33 17') + l(wave(43, 4)),
    /* очистка природных вод */
    quality: w(DROP) + l(DROP) + l('M18 29l5 6 8-11') + t('M44 12h14M44 21h9M44 30h14M44 39h7'),
    scheme: w('M4 15h14v18H4zM46 15h14v18H46z') + '<circle cx="32" cy="24" r="8"/>' + l('M4 15h14v18H4zM46 15h14v18H46zM18 24h6M40 24h6') + t('M11 33v9h42v-6M50 39l3-3 3 3M28 24h8M32 20v8'),
    reagents: w('M42 24h18v18H42z') + l('M12 15C7 23 5 29 5 34c0 5 3 8 8 8h12c5 0 8-3 8-8 0-5-2-11-7-19zM12 15h14M12 15l-3-8c4 2 6-1 10 1 4-2 6 1 10-1l-3 8M42 16v26h18V16') + l('M34 12h17v6') + dots([[14, 34], [19, 29], [24, 35], [19, 37]], 1.5) + t('M42 24h18'),
    flocs: w('M6 16h52v26H6z') + l('M6 8v34h52V8') + l('M18 4v26M11 26l14 8M11 34l14-8') + dots([[34, 22], [34, 32, 2], [41, 27, 2.4]], 1.4) + rings([[50, 23, 4], [50, 35, 5]]) + t('M48 23h4M47 35h6M50 32v6'),
    settling: w('M4 14h56v22H4z') + l('M4 8v28l6 6h50V8M4 14h56') + dots([[13, 20], [26, 25], [39, 30]], 2.2) + t('M16 22l6 2M29 27l6 2M42 32l6 2M10 38h46M12 40h42') + t('M52 20h-8M49 17l3 3-3 3'),
    bed: w('M14 12h36v30H14z') + l('M14 6v36h36V6M32 2v12M28 11l4 4 4-4') + t('M14 21h36M14 34h36') + dots([[19, 25], [26, 25], [33, 25], [40, 25], [46, 25], [22, 29], [29, 29], [36, 29], [43, 29]], 1.3) + rings([[20, 38], [28, 38], [36, 38], [44, 38]], 2.2),
    disinfect: '<circle cx="30" cy="25" r="11" fill="currentColor" fill-opacity=".13"/>' + l('M30 14V7M30 43v-7M19 25h-7M48 25h-7M22 17l-5-5M43 38l-5-5M22 33l-5 5M38 17l5-5') + dots([[27, 22], [34, 25], [28, 29]], 1.6) + '<path d="M8 45L54 4" stroke-width="2.6"/>',
    femn: w('M6 6h26v26H6z') + l('M6 6h26v26H6zM36 16h22v26H28v-6') + tx(19, 25, 14, 'Fe') + tx(46, 34, 13, 'Mn'),
    /* очистка сточных вод */
    flask: w('M22 28L15 39a3 3 0 0 0 3 4h28a3 3 0 0 0 3-4l-7-11z') + l('M25 5h14M27 5v13L15 39a3 3 0 0 0 3 4h28a3 3 0 0 0 3-4L37 18V5') + t('M21 28h22') + dots([[24, 36], [31, 32], [38, 38], [31, 39], [40, 32]], 1.5),
    outfall: w('M4 36h56v9H4z') + l('M4 10h24v12H4M28 7v18M33 16c8 0 11 6 11 14') + t('M33 21c4 1 6 4 6 9') + l(wave(37, 4)) + t(wave(44, 4)) + t('M20 32l4 3-4 3-4-3z') ,
    rake: w('M4 20h56v20H4z') + l('M4 40h56M4 20h20M28 6v34M36 6v34M44 6v34M52 6v34') + t('M24 12h32M24 12v6M56 12v4') + dots([[10, 27, 2.4], [18, 33, 2], [21, 25, 1.6], [12, 35, 1.6]], 2),
    microscope: '<circle cx="27" cy="21" r="17" fill="currentColor" fill-opacity=".13"/>' + '<path d="M40 33l13 11" stroke-width="3.4"/>' + l('M17 17l6-4M31 30l7 0M16 27l5 4') + '<ellipse cx="31" cy="19" rx="7" ry="4.5" stroke-width="1.6"/>' + t('M25 15l-1-3M31 14v-3M37 15l1-3M38 22l2 2') + dots([[31, 19], [25, 25], [22, 21]], 1.4),
    aerobio: w('M4 16h27v26H4z') + l('M4 10v32h56V10M32 10v32M8 38h19') + rings([[11, 32], [18, 27], [24, 32], [13, 22], [22, 20]], 2) + rings([[39, 24], [47, 24], [55, 24], [43, 31], [51, 31], [39, 38], [47, 38], [55, 38]], 3.2) + t('M36 14h20M40 16v2M46 16v2M52 16v2'),
    uvlamp: w('M6 26h52v18H6z') + '<rect x="12" y="8" width="40" height="8" rx="4"/>' + t('M18 12h28M16 20v5M24 20v7M32 20v5M40 20v7M48 20v5') + l('M6 26v18h52V26M27 37l4 4 7-8') + l('M6 12h6M52 12h6'),
    layout: '<rect x="4" y="5" width="56" height="38" rx="1" stroke-dasharray="3 3" stroke-width="1.4"/>' + '<circle cx="18" cy="17" r="7" fill="currentColor" fill-opacity=".13"/><circle cx="18" cy="33" r="6" fill="currentColor" fill-opacity=".13"/>' + w('M32 11h21v12H32z') + l('M32 11h21v12H32zM32 30h9v8h-9zM46 30h7v8h-7zM25 17h7') + t('M39 11v12M46 11v12M24 33h8M18 24v3'),
    thickener: w('M8 12h48v14L36 40h-8L8 26z') + l('M8 6v20l20 14h8l20-14V6M32 40v6') + t('M8 12h48M32 6v22M18 28l14 9 14-9M22 25h20M26 29h12') + dots([[16, 18], [25, 19], [39, 18], [48, 19]], 1.4) + t('M22 31h20'),
    digester: w('M22 22c-4 0-13 0-16 2 0 8 5 14 9 20h14c4-6 9-12 9-20-3-2-12-2-16-2z') + l('M22 6C12 6 6 16 6 25c0 7 5 13 9 19h14c4-6 9-12 9-19C38 16 32 6 22 6zM22 6V3h28v10') + rings([[17, 30], [24, 34], [27, 27]], 2) + l('M50 15c-4 5-6 7-6 10a6 6 0 0 0 12 0c0-3-3-5-6-10z') + t('M42 36h16M42 41h16M14 22h16'),
    /* эксплуатация */
    clipboard: l('M14 9H8v35h34v-9M36 9h6v9M16 5h18v8H16z') + l('M14 21l3 3 5-6M14 32l3 3 5-6') + t('M27 22h8M27 33h6') + l('M59 14a8 8 0 0 0-11 9L38 34a3.5 3.5 0 0 0 5 5l10-11a8 8 0 0 0 9-10l-5 5-4-1-1-4z').replace('<path', '<path fill="currentColor" fill-opacity=".13"'),
    well: w('M4 24c10 0 18 3 22 10v9H4zM60 24c-10 0-18 3-22 10v9h22z') + l('M4 12h20M40 12h20M26 6v38M38 6v38M22 6h20') + t('M4 24c10 0 18 3 22 10M60 24c-10 0-18 3-22 10M26 37h12M26 40h12M26 43h12M32 6v18') + '<rect x="29.5" y="24" width="5" height="10" rx="1.5"/>',
    intake: w('M4 20h26l12 24H4z') + l('M4 20h27M26 10h8l12 34') + l('M42 10v33M58 10v33M39 10h22') + t('M50 10v26M46 40h8') + l('M8 32h12v6H8zM20 35h22') + t('M12 32v6M16 32v6'),
    leak: w('M4 14h56v12H4z') + l('M4 14h22M38 14h22M4 26h22M38 26h22M26 10v20h12V10z') + l('M31 34c-4 5-5 6-5 8a5 4.5 0 0 0 10 0c0-2-1-3-5-8z') + t('M44 32c3 3 3 8 0 11M49 30c5 4 5 11 0 15M18 32c-3 3-3 8 0 11'),
    pump: '<circle cx="24" cy="26" r="13" fill="currentColor" fill-opacity=".13"/>' + l('M37 26V6h-9v7M24 8h17M37 26h5M4 26h7M42 18h18v16H42z') + t('M24 26l0-7M24 26l6 4M24 26l-6 4M47 18v16M51 18v16M55 18v16') + dots([[24, 26]], 2) + l('M14 44h44M20 38l-3 6M52 34v10'),
    reservoir: w('M10 26h44v16H10z') + l('M10 18v24h44V18M6 18h52M20 18v-6h9v6M44 18V9M41 9h6') + t('M10 26h44M23 18v18M26 18v18M23 23h3M23 28h3M23 33h3M34 31h14M36 35h10M2 24c2-4 4-6 8-6M62 24c-2-4-4-6-8-6'),
    gauge: '<circle cx="32" cy="22" r="17" fill="currentColor" fill-opacity=".13"/>' + l('M32 39v7M22 46h20') + l('M32 22l8-8') + t('M19 26h3M21 15l2.5 1.5M32 9v3M42 26h3') + dots([[32, 22]], 2.4) + t('M26 31h12'),
    chlorine: w('M10 20h20v24H10z') + l('M10 20a10 8 0 0 1 20 0v24H10zM17 12V6h6v6M14 6h12') + t('M10 26h20M10 38h20') + l('M23 6h14v8') + tx(47, 34, 15, 'Cl₂') + t('M37 18v3M33 17l-1 2M41 17l1 2'),
    mixset: w('M4 14h22v28H4zM34 14h26v14L50 40h-6L34 28z') + l('M4 8v34h22V8M34 8v20l10 12h6l10-12V8M26 18h8') + t('M4 20h15M11 27h15M4 34h15') + dots([[40, 22], [47, 25], [54, 21], [45, 32], [50, 33]], 1.6) + t('M47 40v5'),
    backwash: w('M10 14h44v28H10z') + l('M10 6v36h44V6') + l('M20 34V19M16 23l4-4 4 4M44 34V19M40 23l4-4 4 4') + l('M27 8v5h10V8') + rings([[32, 32, 2], [30, 25, 1.6], [34, 20, 1.4]]) + t('M10 38h44') + dots([[14, 30], [27, 31], [37, 29], [50, 31]], 1.3),
    /* региональные вопросы */
    spire: w('M2 38h60v8H2z') + l('M32 3v11M28 14h8l2 10H26zM22 24h20v12H22zM10 36V29h12M42 29h12v7M4 36h56') + t('M29 28v5M35 28v5M15 33h3M46 33h3M32 7h5') + t(wave(42, 4)),
    tunnel: '<circle cx="32" cy="27" r="17"/><circle cx="32" cy="27" r="12.5" stroke-width="1.4"/>' + w('M20.500 31h23a12.500 12.500 0 0 1-23 0z') + t('M20.500 31h23M32 10v4.500M15 27h4.500M44.500 27H49M20 15l3.200 3.200M44 15l-3.200 3.200M20 39l3.200-3.200M44 39l-3.200-3.200') + l('M2 5h24M38 5h24M28 5v5M36 5v5'),
    rain: w('M18 26a9 9 0 0 1 0-18 12 12 0 0 1 22-1 9.500 9.500 0 0 1 4 19z') + l('M18 26a9 9 0 0 1 0-18 12 12 0 0 1 22-1 9.500 9.500 0 0 1 4 19z') + l('M20 31l-2 5M30 31l-2 5M40 31l-2 5') + l('M6 42h12M46 42h12') + t('M18 42v4M24 42v4M30 42v4M36 42v4M42 42v4M46 42v4M18 42h28'),
    norm: w('M10 4h24l8 8v32H10z') + l('M34 4H10v40h20M34 4l8 8v8M34 4v8h8') + tx(20, 25, 16, '§') + t('M16 32h10M16 37h8') + '<circle cx="42" cy="31" r="8"/>' + l('M48 37l8 7') + t('M38.500 31l2.500 3 5-6'),
    plant: w('M4 30h22v13H4z') + l('M4 43h56M4 43V30l8-6v6l8-6v6l6-4v17M31 43l2-31h6l2 31') + t('M36 8c0-4 5-2 5-5M43 8c1-3 5-1 6-4M9 36h4M18 36h4M32 20h8') + '<ellipse cx="52" cy="37" rx="8" ry="3.500"/>' + t('M44 37v4M60 37v4M52 33.500v-4'),
    suburb: w('M34 32h26v12H34z') + l('M4 22L17 10l13 12M8 19v23h18V19M14 42V31h6v11') + l('M34 28v14h26V28') + t('M34 33h26') + rings([[41, 38], [47, 36], [54, 38]], 1.6) + l('M47 24v-6M47 5c-5 5-7 7-7 10a7 5 0 0 0 14 0c0-3-2-5-7-10z') + l('M2 42h32'),
    site: l('M14 44V6M8 44h12M8 12h36M14 6L8 12M14 6l24 6M36 12v8') + t('M14 18l-3 4h6zM33 20h6v5h-6zM11 28h6M11 34h6') + w('M46 28c-9-1-12 3-12 9 7 1 11-2 12-9z') + l('M46 44V34M46 34c-1-6-5-8-12-7 0 6 4 9 12 7zM46 30c0-6 4-9 11-9 0 7-4 10-11 9zM28 44h32')
  };
  root.Pictos = { P, svg: id => P[id] ? `<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[id]}</svg>` : '' };
})(typeof window !== 'undefined' ? window : globalThis);
