#!/usr/bin/env python3
"""Переносит уроки из черновиков в content/. Запуск: apply.py <папка с черновиками> <курс> <номер>...
Черновик: <курс>_<номер>.py, точка в номере заменена на «_» (evv_2_13.py). L — урок, K — конспект и задания."""
import importlib.util,json,pathlib,re,sys
H=pathlib.Path(__file__).resolve().parent;R=H.parent.parent;sys.path.insert(0,str(H))
src=(H.parent/'build.py').read_text()
FILES={c:re.findall(r"'(\w+)'",f) for c,f in re.findall(r"\('(\w+)','[^']+','[^']+',\[(.+?)\],\d+\)",src)}
PRE=dict(re.findall(r"'(\w+)':'([^']+)'",re.search(r'^PRE=\{(.+)\}',src,re.M)[1]))
def place(cid,n):
    """Файл и место вопроса: начало и конец текста под заголовком."""
    for f in FILES[cid]:
        p=PRE.get(f,'')
        if not n.startswith(p) or (not p and not n.isdigit()): continue
        P=R/f'content/{f}.txt';s=P.read_text();i=('\n'+s).find(f'\n## {n[len(p):]} |')
        if i<0: continue
        h=s.index('\n',i)+1;return P,s,h,min([x for x in (s.find('\n## ',h),s.find('\n@@ ',h)) if x>0] or [len(s)])
    sys.exit(f'{cid} {n}: вопроса нет')
def key(k): return (k[0]=='П',[int(x) for x in k.strip('П').split('.')])
def main(d,cid,*nums):
    J=R/f'content/lesson-{cid}.json';les=json.loads(J.read_text()) if J.exists() else {}
    for n in nums:
        f=pathlib.Path(d)/f'{cid}_{n.replace(".","_")}.py'
        sp=importlib.util.spec_from_file_location('draft',f);m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
        P,s,h,j=place(cid,n);les[n]=m.L
        P.write_text(s[:h]+m.K.rstrip('\n')+'\n'*(j==len(s))+s[j:])
    J.write_text(json.dumps({k:les[k] for k in sorted(les,key=key)},ensure_ascii=False,indent=1)+'\n')
if __name__=='__main__':
    if len(sys.argv)<4: sys.exit(__doc__)
    main(*sys.argv[1:])
