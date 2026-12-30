#!/usr/bin/env python3
"""content/*.txt -> js/data.js. Проверяет структуру курсов."""
import json,re,sys,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
C=[('opv','Очистка природных вод','ОПВ',['opv1','opv2'],46),
   ('osv','Очистка сточных вод','ОСВ',['osv1','osv2'],50),
   ('evv','Эксплуатация систем водоснабжения','ЭВС',['k1','k2'],48),
   ('rvv','Региональные вопросы водоотведения','РВВ',['rvv1','rvv2'],36),
   ('eco','Экономика отрасли','ЭКО',['eco1','eco2'],47),
   ('osp','Основы организации строительного производства','ООСП',['osp1','osp2','osp3','osp4'],68)]
# курс, тождественный модулю платформы, берёт из js/modules.js его пиктограмму и вид воды (цвет)
MOD={'opv':'anahita','osv':'tlazolteotl','eco':'economics','osp':'construction'}
# у остальных курсов вид воды задан здесь, пиктограмма в js/pictos.js
KIND={'evv':'supply','rvv':'waste'}
MJ=(R.parent/'js/modules.js').read_text()
def look(cid):
    if cid not in MOD: return dict(k=KIND[cid])
    m=MOD[cid];g=re.search(rf"^    {m}: \['(.+?)', '(.+?)'\],?$",MJ,re.M);k=re.search(rf"id: '{m}'.*?kind: '(\w+)'",MJ)
    if not g or not k: sys.exit(f'{cid}: в js/modules.js нет модуля {m}')
    return dict(m=m,k=k[1],g=[g[1],g[2]])
# метка курса в меню: beta у курсов из списка; «конспект» (page) у курсов, где есть готовые вопросы без урока; у остальных WIP
BETA={'evv'}
# вопросы с обновлённой главной страницей: список номеров или «все»; вопрос без открытого урока получает метку «конспект»
PAGES=json.loads((R/'content/pages.json').read_text())
APPROVED=json.loads((R/'content/approved.json').read_text())
# beta-уроки, открытые ученику; остальные beta-уроки получают пометку hid, и приложение их не показывает (Lesson.hide)
OPEN=json.loads((R/'content/open.json').read_text())
# полные уроки: content/lesson-<курс>.json, номер вопроса -> h вступление, c чему научит, s шаги, a пример ответа
NEED={'text':['h','p'],'pick':['q','p','o'],'sort':['h','p','b','i'],'find':['h','p','i'],'lab':['h','m','w','q'],'shift':['h','p','m','d','w','from','max','T','why']}
def lessons(cid,qs):
    f=R/f'content/lesson-{cid}.json'
    if not f.exists(): return
    for n,l in json.loads(f.read_text()).items():
        q=next((q for q in qs if q['n']==n),None);w=f'{cid} {n} урок'
        if not q: err.append(f'{w}: нет вопроса');continue
        if not all(l.get(k) for k in 'hcsa'): err.append(f'{w}: нет h, c, s или a')
        for i,s in enumerate(l['s'],1):
            if s.get('k') not in NEED: err.append(f'{w}, шаг {i}: вид {s.get("k")}');continue
            if any(k not in s for k in NEED[s['k']]): err.append(f'{w}, шаг {i}: не хватает полей')
            if s['k']=='pick' and [o[2] for o in s['o']].count(1)!=1: err.append(f'{w}, шаг {i}: верное решение не одно')
            if s['k']=='sort' and {x[1] for x in s['i']}!=set(range(len(s['b']))): err.append(f'{w}, шаг {i}: пустая группа')
            if s['k'] in ('sort','find','pick') and any(len(x)!=3 for x in s['i' if s['k']!='pick' else 'o']): err.append(f'{w}, шаг {i}: нет пояснения')
            if s['k'] not in ('lab','shift') and 'chart' not in s and s.get('v') not in FIG|SC: err.append(f'{w}, шаг {i}: нет рисунка v')
            if s['k']=='lab' and not s.get('modes') and not s.get('crews'): err.append(f'{w}, шаг {i}: нет методов')
            if 'g' in s and s['g'] not in FIG: err.append(f'{w}, шаг {i}: нет схемы')
        # слова урока t: [слово, объяснение, основа]; основа не должна встретиться раньше шага, где слово объяснено
        seen=''
        for i,s in enumerate(l['s'],1):
            for x in s.get('t',[]):
                if len(x)!=3 or not x[0] or not x[1]: err.append(f'{w}, шаг {i}: слово без объяснения')
                elif x[2] and re.search(x[2],seen): err.append(f'{w}, шаг {i}: «{x[0]}» встретилось раньше объяснения')
            seen+=json.dumps({k:v for k,v in s.items() if k not in ('t','v','k')},ensure_ascii=False).lower()
        # x: свой рисунок к каждому заданию проверки, по порядку заданий; в приложении он лежит у задания в поле v
        x=l.pop('x',[])
        if len(x)!=len(q['x']) or len(set(x))!=len(x) or set(x)-SC: err.append(f'{w}: рисунков к проверке {len(x)}, заданий {len(q["x"])}, нужны свои и без повторов')
        for y,v in zip(q['x'],x): y['v']=v
        q['l']=l
        if q['n'] in APPROVED.get(cid,[]): l['ok']=1  # заказчик принял урок: метка alpha вместо beta
        elif q['n'] not in OPEN.get(cid,[]): l['hid']=1
# в объединённом курсе номер вопроса: коллоквиум.номер
PRE={'k1':'1.','k2':'2.','osp4':'П'}
FIG=set(re.findall(r'(?:^    |[ {])(\w+): (?:\{ t:|chain)',''.join((R/f'js/figures{i}.js').read_text() for i in ('','2','3','4','5','6','8','10','11','12','14','18','19','21','22','23','24','25','26','27','28','29','30','31','32','33','34','35','36','37','38','40','41')),re.M))
FIG|=set(re.findall(r"^  add\('(\w+)'",''.join((R/f'js/figures{i}.js').read_text() for i in (42,43,44,46,47,48,49,50,51,52,53,54,55,56,57,58,60,61,62,63,64,65,66)),re.M))
SC=set(re.findall(r'^    (\w+): \[',''.join((R/f'js/figures{i}.js').read_text() for i in (7,9,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,40,41)),re.M))
PIC=set(re.findall(r'^    (\w+):',(R/'js/pictos.js').read_text(),re.M))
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
                t,i=[x.strip() for x in l[2:].split('|')];units.append(dict(t=t,i=i,q=[]))
                if i not in PIC: err.append(f'{w} нет значка {i}')
                continue
            if l.startswith('##'):
                n,t=[x.strip() for x in l[2:].split('|',1)]
                n=PRE.get(f,'')+n;cur=dict(n=n,t=t,th=[],f=[],g=[],s=[],z=[],x=[]);qs.append(cur);units[-1]['q'].append(n);continue
            if l.startswith('- '): cur['th'].append(l[2:]);continue
            k,b=l[0],l[1:].strip()
            if k in 'QTONPC':
                m=re.match(r'([\dFG]+(?:,[\dFG]+)*) (.*)',b)
                if not m: err.append(f'{w} нет пункта плана');continue
                h,b=m[1].split(','),m[2]
            if k=='R':
                r=[x.strip() for x in b.split('|')]
                if len(r)!=4 or not all(r) or not cur['x'] or cur['x'][-1]['k']!='N': err.append(f'{w} разбор: формула | обозначения | условие | решение, сразу после N');continue
                cur['x'][-1]['r']=[r[0],[y.strip() for y in r[1].split(';')],r[2],[y.strip() for y in r[3].split(';')]]
            elif k=='F':
                # «F=»: весь порядок уже виден на схеме вопроса, отдельным списком он не показывается
                if b[:1]=='=': cur['fd']=1;b=b[1:]
                cur['f'].append([x.strip() for x in b.split('>')])
            elif k=='G': 
                cur['g'].append(b);figs.add(b)
                if b not in FIG: err.append(f'{w} нет схемы {b}')
            elif k=='D':
                # слово глоссария там, где урока нет; в курсах с уроками слова берутся из урока
                a=[x.strip() for x in b.split('|')]
                if len(a)!=2 or not all(a) or a[1][-1]!='.': err.append(f'{w} глоссарий: слово | полное определение с точкой')
                cur.setdefault('gl',[]).append(a)
            elif k=='Z': cur['z'].append(b);sims.add(b)
            elif k=='I':
                cur.setdefault('p',[]).append(b);used.add(b)
                if b not in PH or not (R/f'img/{b}.webp').exists(): err.append(f'{w} нет фото {b}')
            elif k=='S':
                for x in b.split(';'):
                    a=x.strip().split(' ',1)
                    if a[0] not in S: err.append(f'{w} нет источника {a[0]}')
                    cur['s'].append(a)
            elif k in 'QTONPC':
                m,e=parts(b);p=[x.strip() for x in m.split('|')];x=dict(k=k,q=p[0],e=e)
                if k=='C':
                    i=int(h[0])-1;th=cur['th'][i] if i<len(cur['th']) else ''
                    if th.count(p[0])!=1: err.append(f'{w} нет в пункте плана: {p[0]}');continue
                    a,z=th.split(p[0]);x.update(k='Q',q='Что пропущено?',c=[a,z]);p=[p[0]]+p;k='Q'
                x['h']=[int(y)-1 for y in h if y.isdigit()]
                if k!='C' and x['q'][-1] not in '?.:': err.append(f'{w} в конце условия нет знака: вопрос «?», утверждение или поручение «.», начало фразы «:»')
                if 'F' in h: x['f']=1
                if 'G' in h: x['f']=1
                if k=='Q':
                    # «вариант ~ почему он неверен»: пояснение показывается тому, кто его выбрал
                    pw=[[z.strip() for z in y.split(' ~ ',1)] for y in p[1:]];p=p[:1]+[y[0] for y in pw]
                    if any(len(y)>1 for y in pw): x['w']={y[0]:y[1] for y in pw if len(y)>1}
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
    lessons(cid,qs)
    for q in qs:
        if not 4<=len(q['th'])<=8: err.append(f'{cid} {q["n"]} тезисов {len(q["th"])}')
        if len(q['x'])+len(q['z'])<2: err.append(f'{cid} {q["n"]} заданий мало')
        cov={i for x in q['x'] for i in x['h']}
        for i in range(len(q['th'])):
            if i not in cov: err.append(f'{cid} {q["n"]} пункт {i+1} плана не проверяется')
        if cov-set(range(len(q['th']))): err.append(f'{cid} {q["n"]} задание вне плана')
        if any(x['k']=='N' and 'r' not in x for x in q['x']): err.append(f'{cid} {q["n"]} расчётное задание без разбора')
        if len(q['x'])>12: err.append(f'{cid} {q["n"]} заданий больше 12')
        if len({(x['q'],str(x.get('c')),str(x.get('o'))) for x in q['x']})!=len(q['x']): err.append(f'{cid} {q["n"]} повтор задания')
        if not q['g']: err.append(f'{cid} {q["n"]} нет схемы')
        if not q['s']: err.append(f'{cid} {q["n"]} нет источника')
    pg=PAGES.get(cid,[]);bad=[] if pg=='все' else set(pg)-{q['n'] for q in qs}
    if bad: err.append(f'{cid}: в pages.json нет вопросов {sorted(bad)}')
    for q in qs:
        if pg=='все' or q['n'] in pg: q['pg']=1
    if len(qs)!=need or len({q['n'] for q in qs})!=need: err.append(f'{cid}: {len(qs)} вместо {need}')
    out.append(dict(id=cid,t=title,s=short,**look(cid),st='beta' if cid in BETA else 'page' if any(q.get('pg') and (not q.get('l') or q['l'].get('hid')) for q in qs) else 'WIP',u=units,q=qs))
# формула вне $…$. То же правило tests/exam.test.js применяет к подписям схем и симуляциям: запись должна читаться и в JavaScript
PLAIN=re.compile(r'[√∑Σ]| \* |\$\.\d| · |(?<=[а-яё)]) / (?=[а-яё(])|(?<=[а-яё)]) − (?=[а-яё(])|\)\/[a-zA-Zа-я(\d]|(?<![A-Za-zА-Яа-яё\d₀-₉_/])(?<![$\d] )[A-Za-zА-Яа-яΔ][₀-₉ₐ-ₜ\d]? ?[=≤≥] ?[-−(]?[\d(]|(?<![A-Za-zА-Яа-я₀-₉)])[A-Za-zА-Яа-я][₀-₉ₐ-ₜ]+ ?[=≤≥<>] ?[\d(]|(?<![A-Za-zА-Яа-я])[a-z][₀-₉ₐ-ₜ]|[A-Za-z]·[A-Za-z]|[α-ω]|(?<![A-Za-zА-Яа-яё])(?<![$\d] )(?!(?:Бк|Па|Вт|Гц)(?![а-яё]))(?:[A-Za-z][а-я]{1,4}|[A-Za-z](?:max|min)|[А-Я][а-я]|Δ[A-Za-z])(?![A-Za-zА-Яа-яё]) ?[=≤≥<>/] ?\S|(?<![A-Za-zА-Яа-яё])(?:[A-Za-z][а-я]{1,4}|[Rbl](?:max|min)|Δ[A-Za-zА-Я])(?![A-Za-zА-Яа-яё])|(?<![A-Za-zА-Яа-яё])[A-ZА-Яa-z] = [A-ZА-Яa-z](?![A-Za-zА-Яа-яё])|(?<![A-Za-zА-Яа-яё])[A-Za-z]\/[A-Za-z](?![A-Za-z])|\d ?[·×/+−] ?\d+(?:,\d+)? = ')
def formulas(w,o):
    if isinstance(o,str):
        if o.count('$')%2: err.append(f'{w} непарный знак $: {o[:80]}')
        m=PLAIN.search(re.sub(r'\$[^$]*\$','$',o))
        if m: err.append(f'{w} формула без LaTeX, нужно $…$: {o[:80]}')
    elif isinstance(o,dict):
        for v in o.values(): formulas(w,v)
    elif isinstance(o,(list,tuple)):
        for v in o: formulas(w,v)
for c in out:
    for q in c['q']: formulas(f"{c['id']} {q['n']}",q)
for k in FIG-figs: err.append(f'схема {k} не используется')
for k,p in PH.items():
    if k not in used: err.append(f'фото {k} не используется')
    if not all(p.get(x) for x in ('t','a','l','p','w','h')): err.append(f'фото {k}: нет подписи, автора или лицензии')
print('вопросов',sum(len(c['q']) for c in out),'заданий',nex,'рисунки',sorted(figs),'симуляции',sorted(sims))
for e in err: print('!',e)
(R/'js/data.js').write_text('/* Создано tools/build.py, не править вручную */\nwindow.SESHAT_EXAM='+json.dumps(dict(courses=out,src=S,ph=PH),ensure_ascii=False,separators=(',',':'))+';\n')
sys.exit(bool(err))
