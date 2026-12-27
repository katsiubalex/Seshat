const fs=require('fs'),vm=require('vm');const html=fs.readFileSync('tests/exam.test.js','utf8');
const list=eval(html.match(/for \(const f of (\[[^\]]+\])/)[1]);const box={window:{}};for(const f of list)vm.runInNewContext(fs.readFileSync('exam/js/'+f+'.js','utf8'),box);
const F=box.window.Figures;const css=fs.readFileSync('exam/css/app.css','utf8').replace(/url\(\.\.\//g,'url(./');
const ids=Object.keys(F.V).filter(i=>/class="fno"/.test(F.V[i][1]));console.log(ids.length);
const all=process.argv[2]?process.argv[2].split(','):ids;
fs.writeFileSync('exam/_n.html',`<meta charset=utf-8><style>${css}body{display:grid;grid-template-columns:repeat(4,375px);gap:6px;width:1540px;background:${process.env.DK?'#18191C':'#fff'};align-items:start}</style><body class=kind-supply ${process.env.DK?'data-theme=dark':''}>`+all.map(id=>`<div><b>${id}</b>${!F.V[id]?F.svg(id):F.V[id][1].startsWith('<svg')?F.V[id][1]:F.frame(id,F.V[id][1],F.V[id][2]||130)}</div>`).join(''));
