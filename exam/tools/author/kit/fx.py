import sys
def go(n,R):
    p=f'/tmp/{n}';t=open(p).read()
    for a,b in R:
        if a not in t: print('НЕТ',a[:60])
        t=t.replace(a,b)
    open(p,'w').write(t)
