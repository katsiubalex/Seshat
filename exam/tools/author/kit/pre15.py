import sys;sys.path.insert(0,'/tmp')
s18=open('/tmp/b18.py').read()
exec(s18[:s18.index("S['zv18a']")])
exec(s18[s18.index("drum=lambda"):s18.index("S['zv18b']=")])
S={}
def rings(P): return "body('"+''.join(f"M{x-r:.1f} {y:.1f}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 -{2*r} 0z" for x,y,r in P)+"')"
def pack(x,q,w,a,b,r=2.6):
    P=[];n=0;y=a+r
    while y<b-r+.5:
        for s in(-1,1):
            X=q+r+(n%2)*r*.8
            while X<q+w: P.append((x+s*X,y,r));X+=2*r+.7
        y+=2*r+.3;n+=1
    b=y-r;return J(sf(f"M{x-q-w+2} {a}H{x+q+w-2}V{b:.1f}H{x-q-w+2}Z"),rings(P))
def sd(P,r=1.7): return f"dots({[[round(a,1),round(b,1)] for a,b in P]}, {r}, 'fsand')"
import random
def rnd(x,y,w,h,n,m=4.2,sd_=1):
    R=random.Random(x*7+y*13+n+sd_);P=[];k=0
    while len(P)<n and k<n*60:
        k+=1;p=(x+R.random()*w,y+R.random()*h)
        if all((p[0]-a)**2+(p[1]-b)**2>m*m for a,b in P): P.append(p)
    return P
def cloudy(x,y,w,h,n,k=7): return [(x+(i*k*1.7)%w,y+(i*h/n)) for i in range(n)]
def ga(d,w=2): return f"ink('{d}', 0, {w})"
def crater(a,b,g,h): m=(a+b)/2;return J(sf(f"M{a} {g-2}V{g}Q{a+8} {g+h*.6} {m} {g+h}Q{b-10} {g+h*.6} {b} {g}V{g-2}Z"),f"L('M{a} {g}Q{a+8} {g+h*.6} {m} {g+h}Q{b-10} {g+h*.6} {b} {g}')",f"T('M{a-8} {g}l5 7M{b+8} {g}l-5 7M{a+12} {g+h*.5+3}l-4 8M{b-14} {g+h*.5+3}l4 8M{m} {g+h+1}l1 9')")
W2=lambda x,y,s='left':0
