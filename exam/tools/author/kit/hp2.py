exec(open('/tmp/h9.py').read())
ex=open('/tmp/b27.py').read().split('\n# a\n')[0].split('\n',1)[1];exec(ex)
_t=open('/tmp/b26.py').read()
for n in('chk','seg'):
    m=re.search(rf'^({n}=lambda.*|def {n}\(.*)$',_t,re.M);exec(m.group(1))
te=lambda d,w=9,m='w': f"tube('{d}', {w}, '{m}')"
def PU(x,y,k=1,full=1): # насос: ось (x,y); вход x-22k; выход вверх (x-4k, y-24k); низ y+22k; вправо до x+48k
    return grp(x,y,k,"b(-16, 16, 66, 6, 0)","b(-10, 10, 8, 6, 0) + b(18, 10, 6, 6, 0) + b(36, 10, 6, 6, 0)","body('M-20 -6L-12 -9V9L-20 6Z') + b(-23, -9, 4, 18, 0)","b(-8, -20, 8, 10, 0) + b(-11, -24, 14, 4, 0)","c(-4, 0, 14)",wt("M-17 0A13 13 0 0 0 9 0A13 13 0 0 0 -17 0Z",.7) if full else "","c(-4, 0, 6) + c(-4, 0, 2)","T('M-4 -6V-13M-4 6V13M2 0h7M-10 0h-7')","b(10, -3, 7, 6, 0)","b(17, -11, 31, 22, 3)","T('M21 -7h23M21 -3h23M21 1h23M21 5h23')","b(26, -16, 12, 5, 1)","L('M5 -11l4 -6') + c(10, -19, 2.4)")
def vv(x,y,s=1): return J(f"vlv({x}, {y}, {s})",f"L('M{x} {y-12*s:.0f}V{y-24*s:.0f}M{x-8*s:.0f} {y-24*s:.0f}h{16*s:.0f}')")
def vv2(x,y,s=1): # на вертикальной трубе не используется
    return vv(x,y,s)
def fv(x,y,k=1): return grp(x,y,k,"b(-9, -14, 18, 7, 0)","body('M-8 -7H8L11 8H-11Z')","T('M-6 -4v10M-2 -4v10M2 -4v10M6 -4v10M-9 1h18')")
def fl(x0,x1,y,h=8): return J(f"b({x0}, {y}, {x1-x0}, {h}, 0)","T('"+''.join(f"M{x} {y+h}l{h} {-h}" for x in range(int(x0)+6,int(x1)-10,22))+"')")
def smp(x0,x1,y0,yb,yw,k=.7): return J(sf(f"M{x0} {y0}H{x1}V{yb}H{x0}Z"),wt(f"M{x0} {yw}H{x1}V{yb}H{x0}Z",k),f"L('M{x0} {y0}V{yb}H{x1}V{y0}')",f"T('M{x0+5} {yw}H{x1-5}M{x0+10} {yw+6}h12M{x1-24} {yw+11}h12')")
def fish(x,y,k=1,s=1): return f"`<g transform=\"translate({x} {y}) scale({k*s} {k})\">`+"+J("body('M-13 0Q-3 -8 9 -1L15 -6V6L9 1Q-3 8 -13 0Z')","c(-8, -1, 1)","T('M-3 -4q3 4 0 8M2 -3q2 3 0 6')")+"+`</g>`"
ar1=lambda d: f"ink('{d}', 1, 2.2)"
def eje(x,y,k=1): return grp(x,y,k,"body('M-26 -5H-8L2 -2V2L-8 5H-26Z')","body('M-10 -9H4L14 -4H24L34 -7V7L24 4H14L4 9H-10Z')","L('M-26 -5H-8L2 -2M-26 5H-8L2 2')","ink('M-22 0H28M22 -4l6 4l-6 4', 1, 1.8)")
def tk(x,y,w,h,l=.7): return J(f"b({x}, {y}, {w}, {h}, 1)",wt(f"M{x+1} {y+h-h*l:.1f}h{w-2}V{y+h-1}h{-(w-2)}Z",.7),f"T('M{x+4} {y+h-h*l:.1f}h{w-8}M{x+6} {y+h-h*l+5:.1f}h8')")
dp=lambda *P:"ink('"+''.join(f"M{x} {y}q-3 5 0 6q3 -1 0 -6" for x,y in P)+"', 1, 1.6)"
WD=lambda d,o=.7:wt(d,o)
def RZ(x0,x1,yt,yb,yw,v=None,h=None,cols=2,o=.7,W=7): # подземный резервуар: крыша yt, низ yb, уровень yw
    a=[sf(f"M{x0} {yt}H{x1}V{yb}H{x0}Z"),wt(f"M{x0+W} {yw}H{x1-W}V{yb-W}H{x0+W}Z",o) if yw else "",f"b({x0}, {yt}, {x1-x0}, {W}, 0) + b({x0}, {yb-W}, {x1-x0}, {W}, 0) + b({x0}, {yt+W}, {W}, {yb-yt-2*W}, 0) + b({x1-W}, {yt+W}, {W}, {yb-yt-2*W}, 0)"]
    if yw: a.append(f"T('M{x0+W} {yw}H{x1-W}M{x0+W+8} {yw+6}h14M{x1-W-30} {yw+11}h16')")
    for i in range(cols):
        x=x0+(x1-x0)*(i+1)/(cols+1)-3;a.append(f"b({x:.0f}, {yt+W}, 6, {yb-yt-2*W}, 0)")
    a.append("T('"+''.join(f"M{x} {yt+W}l5 {-W}M{x} {yb}l5 {-W}" for x in range(int(x0)+6,int(x1)-8,12))+"')")
    return J(*a,vst(v,yt,v and 34) if v else "",hat(h,yt) if h else "")
def vst(x,yt,H=34): return J(f"b({x-4}, {yt-H}, 8, {H}, 0)",f"body('M{x-11} {yt-H}L{x} {yt-H-9}L{x+11} {yt-H}Z')",f"T('M{x-4} {yt-H+4}h8M{x-4} {yt-H+7}h8M{x-4} {yt-H+10}h8M{x-1} {yt-H+2}v10M{x+2} {yt-H+2}v10')")
def hat(x,yt,H=22): return J(f"b({x-11}, {yt-H}, 22, {H}, 0)",f"b({x-15}, {yt-H-5}, 30, 5, 1)",f"T('M{x-11} {yt-H+6}h22M{x-11} {yt-6}h22')")
up=lambda x,y0,y1:ar1(f"M{x} {y0}V{y1}M{x-4} {y1+6}l4 -6l4 6");dn=lambda x,y0,y1:ar1(f"M{x} {y0}V{y1}M{x-4} {y1-6}l4 6l4 -6")
soil=lambda H,g,x0=12,x1=330,d=16:J(f"G('M0 {g}H340V{H}H0Z')",f"L('M0 {g}H340')",gz(x0,x1,g+d,H-6,30,13))
# a
fun=lambda x,y,w=11,h=9:f"body('M{x-w} {y}H{x+w}L{x+5} {y+h}H{x-5}Z')" # воронка: верх y
grt=lambda x,y,h=20:f"b({x-7}, {y-h/2:.0f}, 7, {h}, 0) + T('M{x-7} {y-5}h7M{x-7} {y}h7M{x-7} {y+5}h7')" # решётка на входе
cyo="M{0} {1}a11 10 0 1 1 -8 -10M{2} {3}l-7 -1M{2} {3}l-4 5"
stg=lambda x,y:f"ink('{cyo.format(x,y,x-8,y-10)}', 0, 2)"
pou=lambda x,y,w=11:f"ink('M{x-w-3} {y+3}q-3 6 -2 12M{x+w+3} {y+3}q3 6 2 12', 1, 1.8)"
lad=lambda x,y0,y1:f"L('M{x-5} {y0}V{y1}M{x+5} {y0}V{y1}') + T('"+''.join(f"M{x-5} {y}h10" for y in range(int(y0)+6,int(y1)-2,8))+"')"
ice=lambda x,y,k=1:grp(x,y,k,"body('M-7 0L0 22L7 0Z')","c(0, -5, 8) + c(0, -15, 6)","T('M-5 6l8 6M5 4l-7 9')")
def ovf(x,y,g,xw,D,k=0): # воронка (x,y), затвор, колодец xw..xw+60
    return J(sf(f"M{xw} {g}H{xw+60}V{D}H{xw}Z"),wt(f"M{xw+4} {D-22}H{xw+56}V{D-4}H{xw+4}Z",.6),f"L('M{xw} {g}V{D}H{xw+60}V{g}M{xw+4} {g}V{D-4}H{xw+56}V{g}')",f"b({xw-4}, {g-6}, 68, 6, 0)",te(f"M{x} {y+8}V{y+46}H{x+46}V{y+78}H{x+72}V{y+46}H{xw+26}V{y+60}",9,''),te(f"M{x+46} {y+58}V{y+78}H{x+72}V{y+58}",9),fun(x,y,12,10))
rkt=lambda x,y,a=0,k=1:f"`<g transform=\"translate({x} {y}) rotate({a}) scale({k})\">`+"+J("c(0, -14, 10)","T('M-9 -14h18M-7 -19h14M-7 -9h14M0 -24v20M-5 -22v16M5 -22v16')","b(-2, -4, 4, 18, 1)")+"+`</g>`"
def slp(x0,x1,xs,yf,yb,d=16): # дно с уклоном к приямку xs..x1-7
    return J(f"body('M{x0+7} {yf-d}L{xs} {yf}V{yb-7}H{x0+7}Z')",f"T('"+''.join(f"M{x} {yb-10}l6 -8" for x in range(int(x0)+14,int(xs)-10,14))+"')")
flw=lambda x,g,h=20:J(f"L('M{x} {g}V{g-h}') + T('M{x} {g-h/2:.0f}l-5 -4M{x} {g-h/2-3:.0f}l5 -4')",f"c({x-4}, {g-h}, 4) + c({x+4}, {g-h}, 4) + c({x}, {g-h-5}, 4) + c({x}, {g-h+4}, 4) + c({x}, {g-h}, 2)")
pot=lambda x,g:f"body('M{x-7} {g-12}H{x+7}L{x+5} {g}H{x-5}Z')"
def fpb(x,yt,H=22): return J(f"b({x-14}, {yt-H}, 28, 16, 1)",f"T('M{x-14} {yt-H+4}h28M{x-14} {yt-H+8}h28M{x-14} {yt-H+12}h28')")
def dog(x,g,k=1,s=1): return f"`<g transform=\"translate({x} {g}) scale({k*s} {k})\">`+"+J("body('M-16 -18Q-4 -22 10 -20L16 -28L18 -34L22 -29L30 -24L28 -20L20 -18L16 -10L16 0H12L11 -9L-9 -9L-10 0H-14L-16 -10Z')","L('M-16 -18Q-26 -22 -22 -32Q-18 -34 -18 -29')","T('M-6 -20v5M0 -20v5M6 -20v5') + c(22, -26, 1)")+"+`</g>`"
sno=lambda P:"T('"+''.join(f"M{x} {y}l5 -4M{x} {y}l5 4M{x} {y}l-5 -3M{x} {y}l-5 3" for x,y in P)+"')"
tgt=lambda x,g:J(f"L('M{x-12} {g}L{x-4} {g-30}M{x+12} {g}L{x+4} {g-30}')",f"c({x}, {g-42}, 17) + c({x}, {g-42}, 11) + c({x}, {g-42}, 5)")
msk=lambda x,g,s:J(f"c({x}, {g-32*s:.1f}, {3.2*s:.1f})",f"T('M{x-2*s:.1f} {g-32*s:.1f}h{4*s:.1f}M{x} {g-34*s:.1f}v{4*s:.1f}')",f"b({x+3.5*s:.1f}, {g-20*s:.1f}, {5*s:.1f}, {7*s:.1f}, 1)")
def spr(x,y,dx,dy,n=5,w=34): # факел из точки: направление dx,dy
    import math;a=math.atan2(dy,dx);r=[]
    for i in range(n):
        q=a+(i-(n-1)/2)*.16;r.append(f"M{x+6*math.cos(q):.0f} {y+6*math.sin(q):.0f}L{x+w*math.cos(q):.0f} {y+w*math.sin(q):.0f}")
    return "ink('"+''.join(r)+"', 1, 1.5)"
def bkt(x,g,k=1): return grp(x,g,k,"body('M-14 -26H14L11 0H-11Z')",wt("M-13 -18H13L11 -1H-11Z",.6),"L('M-14 -26Q0 -40 14 -26')","T('M-10 -12h8M2 -8h7')")
def gid(x,g,k=1): return grp(x,g,k,"b(-11, -30, 22, 30, 3)","b(-4, -36, 8, 6, 0)","L('M0 -36V-46M-8 -46H8')","T('M-11 -22h22M-11 -8h22M-6 -18v6M0 -18v6')")
slm=lambda P,w=7:"ink('"+''.join(f"M{x} {y}q{w} 5 0 11q{w} 5 0 11" for x,y in P)+"', 0, 1.7)"
def mist(x0,x1,y0,y1,n=60,s=1,w=2.6):
    import random;R=random.Random(s);nx=max(1,round((n*(x1-x0)/(y1-y0))**.5));ny=max(1,round(n/nx));return "ink('"+''.join(f"M{x0+(i+.2+.6*R.random())*(x1-x0)/nx:.0f} {y0+(j+.2+.6*R.random())*(y1-y0)/ny:.0f}h1.4" for i in range(nx) for j in range(ny))+f"', 1, {w})"
def gen(x,g,k=1): return grp(x,g,k,"b(-20, -30, 40, 24, 3)",wt("M-18 -20H18V-8H-18Z",.6),"b(-7, -40, 14, 10, 0) + b(-13, -45, 26, 5, 1)","c(-12, -4, 4) + c(12, -4, 4)","L('M20 -26H29V-40')","T('M-14 -26h10M-3 -40v10M3 -40v10M-9 -43h18')")
def kmp(x,g,k=1): return grp(x,g,k,"b(-26, -22, 52, 17, 8)","b(-18, -36, 16, 14, 1) + b(2, -32, 14, 10, 1)","c(-16, -4, 4) + c(16, -4, 4)","L('M26 -16H33V-28')","T('M-14 -33v8M-10 -33v8M-6 -33v8M2 -27h14M-18 -14h36')")
def nz(x,y): return f"b({x-2}, {y}, 4, 4, 0) + body('M{x-5} {y+10}L{x-2} {y+4}H{x+2}L{x+5} {y+10}Z') + ink('M{x-5} {y+14}l-5 8M{x} {y+14}v9M{x+5} {y+14}l5 8', 1, 1.5)"
btl=lambda x,g:J(f"b({x-6}, {g-16}, 12, 16, 2) + b({x-3}, {g-21}, 6, 5, 1)",wt(f"M{x-5} {g-11}h10v10h-10z",.6))
def silt(x0,x1,g,h=10):
    n=max(2,round((x1-x0)/40));w=(x1-x0)/n;return J(f"G('M{x0} {g}V{g-h}"+''.join(f"q{w/4:.1f} -5 {w/2:.1f} 0t{w/2:.1f} 0" for _ in range(n))+f"V{g}Z') + L('M{x0} {g-h}"+''.join(f"q{w/4:.1f} -5 {w/2:.1f} 0t{w/2:.1f} 0" for _ in range(n))+"')","T('"+''.join(f"M{x} {g-3-(x%3)*2}h4" for x in range(int(x0)+6,int(x1)-6,11))+"')")
seal=lambda x,y:f"ink('M{x} {y-9}V{y}', 0, 1.6) + c({x}, {y+4}, 4.5)" # пломба
def scrp(x,g,s=1.8,d=1): # человек со скребком: рукоять от рук к пластине на дне
    return J(f"guy({x}, {g}, {s}, 1)",f"L('M{x+d*5.5*s:.0f} {g-15*s:.0f}L{x+d*(5.5*s+24):.0f} {g-5}')",f"b({x+d*(5.5*s+24)-(2 if d>0 else 2):.0f}, {g-10}, 5, 10, 0)")
def brsh(x,g,s=1.8,d=1,h=34): # человек со щёткой у стены
    X=x+d*5.5*s;Y=g-16*s;return J(f"guy({x}, {g}, {s}, 1)",f"L('M{X:.0f} {Y:.0f}L{X+d*16:.0f} {Y-h}')",f"b({X+d*16-(0 if d>0 else 5):.0f}, {Y-h-8:.0f}, 5, 16, 1)",f"T('M{X+d*(22 if d>0 else 22):.0f} {Y-h-6:.0f}v12')")
def jet(x,g,s=1.8,d=1,w=50,hx=None): # человек с брандспойтом, рукав hx по полу
    X=x+d*5.5*s;Y=g-15*s;return J(f"guy({x}, {g}, {s}, 1)",f"L('M{X:.0f} {Y:.0f}L{X+d*18:.0f} {Y-9:.0f}M{X+d*1:.0f} {Y+3:.0f}L{X+d*18:.0f} {Y-6:.0f}')",spr(round(X+d*18),round(Y-8),d,-.35,6,w))
def rack(x,g): # стойка с тремя скребками, ширина 44
    return J(f"L('M{x} {g}V{g-42}H{x+44}V{g}')","L('"+''.join(f"M{x+i} {g-10}V{g-58}" for i in(10,22,34))+"')",*[f"b({x+i-5}, {g-10}, 10, 10, 0)" for i in(10,22,34)],f"T('M{x+7} {g-46}h6M{x+19} {g-46}h6M{x+31} {g-46}h6M{x+2} {g-39}h40')")
