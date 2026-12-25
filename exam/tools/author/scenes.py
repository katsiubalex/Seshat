#!/usr/bin/env python3
"""Собирает js/figures<N>.js из файлов со сценами и подключает его.
Запуск: scenes.py <N> '<комментарий>' <файл со сценами>...
Детали берутся из parts.js, в готовый файл попадают только использованные."""
import json,pathlib,re,subprocess,sys
H=pathlib.Path(__file__).resolve().parent;R=H.parent.parent;ROOT=R.parent
def used(t,names): return {k for k in names if re.search(r"(?<![\w.'])"+k+(r'\[' if k=='CO' else r'\('),t)}
def pool():
    p={};com=''
    for l in (H/'parts.js').read_text().split('\n'):
        m=re.match(r'const (\w+) = ',l)
        if m: p[m[1]]=(f'  {com}\n' if com else '')+'  '+l
        com=l if l.startswith('/*') and l.endswith('*/') else ''
    return p
def base(n):
    """Имена деталей из Figures.h: они уже есть в приложении, собирать их не надо."""
    fs=[str(R/'js'/f) for f in re.findall(r'js/(figures\d*\.js)',(R/'index.html').read_text()) if f!=f'figures{n}.js']
    js="const w={};for(const f of process.argv.slice(1))new Function('window',require('fs').readFileSync(f,'utf8'))(w);console.log(JSON.stringify(Object.keys(w.Figures.h)))"
    return json.loads(subprocess.run(['node','-e',js,*fs],capture_output=True,text=True,check=True).stdout)
def make(n,comment,files):
    P=pool();sc='\n'.join(pathlib.Path(f).read_text().strip('\n') for f in files);need=used(sc,P)
    while True:
        m=need.union(*[used(P[k].split(' = ',1)[1],P) for k in need]) if need else need
        if m==need: break
        need=m
    lib='\n'.join(P[k] for k in P if k in need);t=lib+sc;B=[k for k in base(n) if k not in need];use=sorted(used(t,B))
    miss=set(re.findall(r"(?<![\w.'$#-])([a-zA-Z]\w*)\(",re.sub(r"'[^']*'",'',t)))-set(use)-need-{'function','var','url'}
    if miss: sys.exit('Нет таких деталей: '+', '.join(sorted(miss)))
    F=R/f'js/figures{n}.js'
    F.write_text(f"/* {comment} */\n(function (root) {{\n  const F = root.Figures, {{ {', '.join(use)} }} = F.h;\n{lib}\n  Object.assign(F.V, {{\n{sc}\n  }});\n}})(window);\n")
    subprocess.run(['node','--check',str(F)],check=True)
def edit(p,f):
    s=p.read_text();t=f(s)
    if t==s: sys.exit(f'{p}: не нашёл, куда подключить файл рисунков')
    p.write_text(t)
def connect(n):
    a,b=f'figures{n-1}',f'figures{n}'
    if b+'.js' in (R/'index.html').read_text(): return
    for p in (R/'index.html',R/'all.html'): edit(p,lambda s:re.sub(rf'(<script src="\./js/){a}(\.js\?v=[\d.]+"></script>)',rf'\g<0>\n\g<1>{b}\g<2>',s))
    for p in (ROOT/'tests/exam.test.js',R/'tools/landing.js'): edit(p,lambda s:s.replace(f"'{a}'",f"'{a}', '{b}'"))
    edit(R/'tools/build.py',lambda s:s.replace(f"'{n-1}'))",f"'{n-1}','{n}'))").replace(f',{n-1}))',f',{n-1},{n}))'))
if __name__=='__main__':
    if len(sys.argv)<4: sys.exit(__doc__)
    n=int(sys.argv[1]);make(n,sys.argv[2],sys.argv[3:]);connect(n)
