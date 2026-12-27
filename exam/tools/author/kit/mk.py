# сборка /tmp/lNN.js из тела: mk.py NN title-less body.js plan.txt
import sys
n,body,plan=sys.argv[1],open(sys.argv[2]).read(),open(sys.argv[3]).read().strip('\n')
s=open('/tmp/l115.js').read()
S=2 if int(n)>200 else 1;m=int(n)-200 if S==2 else n
s=s.replace('exam/content/k1.txt',f'exam/content/k{S}.txt')
head=s[:s.index('x.h=')].replace("L['1.15']",f"L['{S}.{m}']")
i=s.index('x.x=[');j=s.index('- Русловой водозабор: водоприёмник');k=s.index('`;\nfs.writeFileSync(k');e=s.index("const q='exam/content/sources.json'")
tail=s[i:j].replace('zv15t',f'zv{n}t').replace("'## 15 |'",f"'## {m} |'")+plan.replace('\\','\\\\').replace('`','\\`')+s[k:e].replace('1.15',f'{S}.{m}')
open(f'/tmp/l1_{n}.js','w').write(head+body+'\n'+tail)
