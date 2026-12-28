#!/usr/bin/env node
/* Контуры формул для схем (SVG): KaTeX внутри рисунка не работает. Запись на схеме: fx('LaTeX', x, y, кегль, 'middle').
   Собирает все fx('…') из js/figures*.js и обновляет строку FX в js/figures.js.
   Один раз: mkdir -p /tmp/mj && cd /tmp/mj && npm i mathjax-full@3 computer-modern && pip install fonttools
   Запуск: node exam/tools/author/formula.js [/tmp/mj] */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const lib = path.resolve(process.argv[2] || '/tmp/mj'), js = path.join(__dirname, '..', '..', 'js'), R = m => require(path.join(lib, 'node_modules/mathjax-full/js', m));
const py = `
import json,sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
f=TTFont(sys.argv[1]);g=f.getGlyphSet();c=f.getBestCmap();k=1000/f['head'].unitsPerEm;o={}
for i in [0x401,0x451,*range(0x410,0x450)]:
    p=SVGPathPen(g,ntos=lambda v:str(round(v)));b=BoundsPen(g);g[c[i]].draw(TransformPen(p,(k,0,0,k,0,0)));g[c[i]].draw(b)
    o[i]=[max(0,b.bounds[3]*k/1000),max(0,-b.bounds[1]*k/1000),g[c[i]].width*k/1000,{'p':p.getCommands()[1:-1]}]
print(json.dumps(o))`;
const cyr = JSON.parse(execFileSync('python3', ['-c', py, path.join(lib, 'node_modules/computer-modern/fonts/cmu-serif-500-roman.ttf')]));
const a = R('adaptors/liteAdaptor.js').liteAdaptor(); R('handlers/html.js').RegisterHTMLHandler(a);
const doc = R('mathjax.js').mathjax.document('', { InputJax: new (R('input/tex.js').TeX)({ packages: ['base', 'ams'] }), OutputJax: new (R('output/svg.js').SVG)({ fontCache: 'none' }) });
for (const v of ['normal', 'italic']) doc.outputJax.font.defineChars(v, cyr);
const out = {};
for (const f of fs.readdirSync(js).filter(f => /^figures\d*\.js$/.test(f))) for (const m of fs.readFileSync(path.join(js, f), 'utf8').matchAll(/\bfx\('((?:[^'\\]|\\.)+)'/g)) {
  const s = m[1].replace(/\\\\/g, '\\'), h = a.innerHTML(doc.convert(s, { display: true }));
  if (/<text|merror/.test(h)) throw Error('не набирается: ' + s);
  out[s] = [Math.round(+h.match(/viewBox="0 \S+ (\S+)/)[1]), h.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/ data-[\w-]+="[^"]*"/g, '').replace(/ (?:stroke|fill|stroke-width)="[^"]*"/g, '').replace(/><\/(?:path|rect)>/g, '/>')];
}
const p = path.join(js, 'figures.js'), t = fs.readFileSync(p, 'utf8');
if (!/^  const FX = .*$/m.test(t)) throw Error('в figures.js нет строки FX');
fs.writeFileSync(p, t.replace(/^  const FX = .*$/m, () => `  const FX = ${JSON.stringify(out)};`)); console.log('формул на схемах:', Object.keys(out).length);
