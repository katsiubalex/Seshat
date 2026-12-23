#!/usr/bin/env python3
"""content/*.txt -> js/data.js. Проверяет структуру курсов."""
import json,re,sys,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
C=[('opv','Очистка природных вод','ОПВ',['opv1','opv2'],46),
   ('osv','Очистка сточных вод','ОСВ',['osv1','osv2'],50),
   ('k1','Эксплуатация, коллоквиум 1','К1',['k1'],31),
   ('k2','Эксплуатация, коллоквиум 2','К2',['k2'],17),
   ('rvv','Региональные вопросы водоотведения','РВВ',['rvv1','rvv2'],36)]
S=json.loads((R/'content/sources.json').read_text())
PH=json.loads((R/'content/photos.json').read_text());used=set()
err=[];out=[];figs=set();sims=set();nex=0
def parts(s):
    a=s.split('>>',1);return a[0].strip(),(a[1].strip() if len(a)>1 else '')
for cid,title,short,files,need in C:
    units=[];qs=[];cur=None
    for f in files:
        for ln,l in enumerate((R/f'content/{f}.txt').read_text().splitlines(),1):
            l=l.strip();w=f'{f}:{ln}'
            if not l: continue
            if l.startswith('@@'):
                t,i=[x.strip() for x in l[2:].split('|')];units.append(dict(t=t,i=i,q=[]));continue
            if l.startswith('##'):
                n,t=[x.strip() for x in l[2:].split('|',1)]
                cur=dict(n=n,t=t,th=[],f=[],g=[],s=[],z=[],x=[]);qs.append(cur);units[-1]['q'].append(n);continue
            if l.startswith('- '): cur['th'].append(l[2:]);continue
            k,b=l[0],l[2:].strip()
            if k=='F': cur['f'].append([x.strip() for x in b.split('>')])
            elif k=='G': cur['g'].append(b);figs.add(b)
            elif k=='Z': cur['z'].append(b);sims.add(b)
            elif k=='I':
                cur.setdefault('p',[]).append(b);used.add(b)
                if b not in PH or not (R/f'img/{b}.webp').exists(): err.append(f'{w} нет фото {b}')
            elif k=='S':
                for x in b.split(';'):
                    a=x.strip().split(' ',1)
                    if a[0] not in S: err.append(f'{w} нет источника {a[0]}')
                    cur['s'].append(a)
            elif k in 'QTONP':
                m,e=parts(b);p=[x.strip() for x in m.split('|')];x=dict(k=k,q=p[0],e=e)
                if k=='Q':
                    x['o']=p[1:]
                    if len(p)!=5 or len(set(p[1:]))!=4: err.append(f'{w} вариантов {len(p)-1}')
                elif k=='T':
                    x['a']=p[1]=='+'
                    if p[1] not in '+-': err.append(w)
                elif k=='O': x['o']=[y.strip() for y in p[1].split('>')]
                elif k=='P':
                    x['o']=[[z.strip() for z in y.split(' = ',1)] for y in p[1:]]
                    if any(len(y)!=2 for y in x['o']): err.append(f'{w} пара')
                elif k=='N':
                    x.update(a=float(p[1]),d=float(p[2].replace('%','')),u=p[3])
                cur['x'].append(x);nex+=1
            else: err.append(f'{w} строка? {l[:50]}')
    for q in qs:
        if not 4<=len(q['th'])<=8: err.append(f'{cid} {q["n"]} тезисов {len(q["th"])}')
        if len(q['x'])+len(q['z'])<2: err.append(f'{cid} {q["n"]} заданий мало')
        if not q['s']: err.append(f'{cid} {q["n"]} нет источника')
    if len(qs)!=need or len({q['n'] for q in qs})!=need: err.append(f'{cid}: {len(qs)} вместо {need}')
    out.append(dict(id=cid,t=title,s=short,u=units,q=qs))
for k,p in PH.items():
    if k not in used: err.append(f'фото {k} не используется')
    if not all(p.get(x) for x in ('t','a','l','p','w','h')): err.append(f'фото {k}: нет подписи, автора или лицензии')
print('без изображения',[c['id']+' '+q['n'] for c in out for q in c['q'] if not (q['g'] or q.get('p'))])
print('вопросов',sum(len(c['q']) for c in out),'заданий',nex,'рисунки',sorted(figs),'симуляции',sorted(sims))
for e in err: print('!',e)
(R/'js/data.js').write_text('/* Создано tools/build.py, не править вручную */\nwindow.SESHAT_EXAM='+json.dumps(dict(courses=out,src=S,ph=PH),ensure_ascii=False,separators=(',',':'))+';\n')
sys.exit(bool(err))
