def cal(x,y,w=48): return J(f"b({x}, {y}, {w}, 40, 2) + b({x}, {y}, {w}, 10, 0)","T('"+''.join(f"M{x+6+i*9} {y+16+j*8}h5" for i in range(int((w-6)//9)) for j in range(3))+"')")
def bac(x,y,k=1,a=0): return f"`<g transform=\"translate({x} {y}) rotate({a}) scale({k})\">`+"+J("b(-9, -4, 18, 8, 4)","T('M-5 -4v8M0 -4v8M5 -4v8')","ink('M9 0q4 -5 7 0t7 0M9 2q4 5 7 1M-9 0q-4 -5 -7 0t-6 0', 0, 1.3)")+"+`</g>`"
def lens(x,y,r,*a): return J(f"c({x}, {y}, {r})",f"T('M{x-r+5} {y-6}q2 -8 8 -11')",*a)
def doc(x,g,w=44,h=56,st=0): return J(f"b({x}, {g-h}, {w}, {h}, 1)","T('"+''.join(f"M{x+6} {g-h+9+i*7}h{w-12 if i%3 else w-20}" for i in range(int((h-18)/7)))+"')",f"c({x+w-12}, {g-12}, 6) + c({x+w-12}, {g-12}, 3)" if st else "")
crk=lambda x,y,s=1:f"ink('M{x} {y}l{4*s} 8l{-6*s} 7l{7*s} 9l{-5*s} 8', 0, 2)"
ras=lambda P:"ink('"+''.join(f"M{x} {y}l-3 9" for x,y in P)+"', 1, 1.6)"
# --- сооружения раздела 2
def otk(x0,x1,yt,yb,yw=None,W=6,o=.65): # открытая ёмкость в разрезе
    return J(f"body('M{x0} {yt}V{yb}H{x1}V{yt}H{x1-W}V{yb-W}H{x0+W}V{yt}Z')","T('"+''.join(f"M{x} {yb}l5 {-W}" for x in range(int(x0)+8,int(x1)-8,12))+''.join(f"M{x0} {y}l{W} -5M{x1-W} {y}l{W} -5" for y in range(int(yt)+12,int(yb)-6,14))+"')",
      (wt(f"M{x0+W} {yw}H{x1-W}V{yb-W}H{x0+W}Z",o)+f"+T('M{x0+W} {yw}H{x1-W}M{x0+W+6} {yw+6}h12M{x1-W-22} {yw+10}h12')") if yw else "")
def rad(x0,x1,yt,yb,yw,br=1): # радиальный отстойник: дно к центру, ферма со скребками
    m=(x0+x1)/2;r=[f"body('M{x0} {yt}V{yb-10}L{m-14} {yb}V{yb+14}H{m+14}V{yb}L{x1} {yb-10}V{yt}H{x1-6}V{yb-16}L{m+8} {yb-6}V{yb+8}H{m-8}V{yb-6}L{x0+6} {yb-16}V{yt}Z')"]
    if yw: r+=[wt(f"M{x0+6} {yw}H{x1-6}V{yb-16}L{m+8} {yb-6}V{yb+8}H{m-8}V{yb-6}L{x0+6} {yb-16}Z",.6),f"T('M{x0+6} {yw}H{x1-6}M{x0+16} {yw+7}h14M{x1-32} {yw+9}h14')"]
    r+=[f"b({m-4}, {yt-8}, 8, {yb-yt-2}, 0) + L('M{m-20} {yt+2}V{yt+20}M{m+20} {yt+2}V{yt+20}')"]
    if br:
        n=int((m-x0)//12);r+=[f"b({x0-3}, {yt-13}, {m-x0+12}, 5, 0)","T('"+''.join(f"M{x0+i*12} {yt-13}v-12" for i in range(n+1))+f"M{x0-1} {yt-25}H{x0+n*12+1}M{x0-1} {yt-19}H{x0+n*12+1}"+"')",f"L('M{x0+14} {yt-8}V{yb-18}M{m-14} {yt-8}V{yb-9}M{x0+14} {yb-26}L{m-14} {yb-17}')","L('"+''.join(f"M{x} {yb-24+(x-x0)*9/(m-x0):.0f}l-5 8" for x in range(int(x0)+20,int(m)-14,9))+"')",f"c({x0+1}, {yt-4}, 4)"]
    return J(*r)
def flk2(x0,x1,yt,yb,yw,n=2): # лопастная камера хлопьеобразования
    r=[otk(x0,x1,yt,yb,yw)]
    w=(x1-x0)/n
    for i in range(n):
        m=x0+w*(i+.5);h=(yb-yw)/2-8;y=(yw+yb-6)/2
        r+=[f"c({m:.0f}, {y:.0f}, 4)",f"L('M{m:.0f} {y-h:.0f}V{y+h:.0f}M{m-h:.0f} {y:.0f}H{m+h:.0f}')",f"b({m-9:.0f}, {y-h-2:.0f}, 18, 4, 0) + b({m-9:.0f}, {y+h-2:.0f}, 18, 4, 0) + b({m-h-2:.0f}, {y-9:.0f}, 4, 18, 0) + b({m+h-2:.0f}, {y-9:.0f}, 4, 18, 0)"]
    return J(*r)
def prf(x,g,k=1): # напорный вертикальный фильтр: ось x, пол g, ширина 56k, высота 104k
    return grp(x,g,k,"body('M-26 -84Q-26 -102 0 -102T26 -84V-22Q26 -6 0 -6T-26 -22Z')","b(-22, -10, 5, 10, 0) + b(17, -10, 5, 10, 0)","c(0, -52, 8) + c(0, -52, 5)","T('M-26 -84H26M-26 -22H26M-6 -58l12 12M-20 -76h14M-20 -34h12')","b(-5, -108, 10, 6, 0)")
def mn(x,y,r=9,a=40): # манометр: стрелка под углом a от верха
    import math;q=math.radians(a);return J(f"L('M{x} {y+r}V{y+r+8}')",f"c({x}, {y}, {r})","T('"+''.join(f"M{x+(r-1)*math.sin(math.radians(z)):.1f} {y-(r-1)*math.cos(math.radians(z)):.1f}L{x+(r-3)*math.sin(math.radians(z)):.1f} {y-(r-3)*math.cos(math.radians(z)):.1f}" for z in(-120,-60,0,60,120))+"')",f"ink('M{x} {y}L{x+(r-3)*math.sin(q):.1f} {y-(r-3)*math.cos(q):.1f}', 0, 1.8)")
def mix(x0,x1,yt,yb,yw): # бак с мешалкой
    m=(x0+x1)/2;return J(otk(x0,x1,yt,yb,yw,5),f"b({m-20}, {yt-6}, 40, 5, 0) + b({m-7}, {yt-22}, 14, 16, 2) + T('M{m-7} {yt-17}h14M{m-7} {yt-12}h14')",f"L('M{x0} {yt-4}H{x1}M{m} {yt-1}V{yb-14}')",f"body('M{m} {yb-14}l-13 -5v9zM{m} {yb-14}l13 -5v9z')")
bag=lambda x,g,w=30:J(f"body('M{x} {g}q-3 -7 0 -14h{w}q3 7 0 14Z')",f"T('M{x+4} {g-14}v14M{x+w-4} {g-14}v14M{x+9} {g-8}h{w-18}M{x+9} {g-5}h{w-22}')")
def bags(x,g,n=3,w=30): return J(*[bag(x+(i%2)*3,g-i*14,w) for i in range(n)])
def pnl(x,g,w=40,h=74): # щит управления
    return J(f"b({x}, {g-h}, {w}, {h}, 2)",f"b({x+6}, {g-h+8}, {w-12}, 16, 1)","c({0}, {1}, 3) + c({2}, {1}, 3) + c({3}, {1}, 3)".format(x+w*.25,g-h+34,x+w*.5,x+w*.75),f"T('M{x+8} {g-h+18}l6 -5l5 4l7 -6M{x+6} {g-h+44}h{w-12}M{x+6} {g-h+50}h{w-12}M{x+6} {g-h+56}h{w-12}')")
def hou(x,g,w=40,h=60,f=3): # дом
    return J(f"b({x}, {g-h}, {w}, {h}, 0) + b({x-4}, {g-h-6}, {w+8}, 6, 0)","T('"+''.join(f"M{x+7+i*(w-14)/2:.0f} {g-h+8+j*17}h8v9h-8z" for i in range(2) for j in range(f) if j*17+20<h)+"')")
def pl(x,g,w=70,h=26): return J(f"b({x}, {g-h}, {w}, 5, 1) + L('M{x+5} {g-h+5}V{g}M{x+w-5} {g-h+5}V{g}')")
def fsk(x,g,k=1): return grp(x,g,k,"body('M-3 -22V-13L-9 0H9L3 -13V-22Z')",wt("M-6 -7H6L9 0H-9Z",.7),"T('M-5 -22h10M-4 -10h4')")
def p3(i,n,*a): X=(2,115,228)[i]; return pn(X,2,110,126,n,*a)
def tag(x,y,t): return J(f"b({x-13}, {y-8}, 26, 16, 1)",lab(x-7,y+5,t))
# --- сооружения очистки
def dots(x0,x1,y0,y1,dx=6,dy=5): return "T('"+''.join(f"M{x+(3 if j%2 else 0)} {y}h2" for j,y in enumerate(range(int(y0),int(y1),dy)) for x in range(int(x0),int(x1)-3,dx))+"')"
def grv(x0,x1,y,r=2.5): n=int((x1-x0)//(2*r+1));return ' + '.join(f"c({x0+r+1+i*(2*r+1):.1f}, {y}, {r})" for i in range(n))
def san(x0,x1,y0,y1): return J(f"G('M{x0} {y0}H{x1}V{y1}H{x0}Z')",f"L('M{x0} {y0}H{x1}')",dots(x0+3,x1,y0+5,y1-1))
def skf(x0,x1,yt,yb,yw,W=6,ht=.42,gut=2,o=.6): # скорый фильтр: вода, песок, гравий, дренажная труба
    h=yb-W-yt;ys=yt+h*(1-ht)-4;yg=yb-W-14;r=[otk(x0,x1,yt,yb,yw,W,o),san(x0+W,x1-W,round(ys),yg),grv(x0+W,x1-W,yg+3.5,2.6),f"tube('M{x0+W} {yb-W-4}H{x1-W}', 5)"]
    if gut:
        for i in range(gut):
            x=x0+(x1-x0)*(i+1)/(gut+1);g=round(ys-14);r.append(f"body('M{x-8:.0f} {g-9}h3v7q5 5 10 0v-7h3v9q-8 7 -16 0z')")
    return J(*r)
def vsm(x0,x1,yt,yb,yw,W=5): # вихревой смеситель: конус, вход снизу
    m=(x0+x1)/2;yc=yt+(yb-yt)*.42;return J(f"body('M{x0} {yt}V{yc:.0f}L{m-7} {yb}H{m+7}L{x1} {yc:.0f}V{yt}H{x1-W}V{yc-1:.0f}L{m+3} {yb-3}H{m-3}L{x0+W} {yc-1:.0f}V{yt}Z')",wt(f"M{x0+W} {yw}H{x1-W}V{yc-1:.0f}L{m+3} {yb-3}H{m-3}L{x0+W} {yc-1:.0f}Z",.65) if yw else "",(f"T('M{x0+W} {yw}H{x1-W}M{x0+W+5} {yw+5}h10')+ink('M{m-9} {yb-22}q9 -5 14 2M{m-13} {yb-34}q14 -7 22 2', 1, 1.6)") if yw else "")
def hot(x0,x1,yt,yb,yw,W=6,sil=1): # горизонтальный отстойник: дырчатые стенки, слой осадка, водослив
    r=[otk(x0,x1,yt,yb,yw,W)]
    for x in(x0+W+14,x1-W-24): r.append(f"b({x}, {yt+2}, 4, {yb-W-yt-2-14}, 0) + T('"+''.join(f"M{x} {y}h4" for y in range(int(yw or yt)+8,int(yb)-24,7))+"')")
    r.append(f"b({x1-W-14}, {(yw or yt+10)}, 14, 3, 0) + b({x1-W-14}, {(yw or yt+10)-4}, 3, 7, 0)")
    if sil: r.append(silt(x0+W,x1-W,yb-W,9))
    return J(*r)
def vot(x0,x1,yt,yb,yw,W=5,sil=1): # вертикальный отстойник: конус, центральная труба с отражателем
    m=(x0+x1)/2;yc=yt+(yb-yt)*.6;r=[f"body('M{x0} {yt}V{yc:.0f}L{m-9} {yb}H{m+9}L{x1} {yc:.0f}V{yt}H{x1-W}V{yc-2:.0f}L{m+6} {yb-W}H{m-6}L{x0+W} {yc-2:.0f}V{yt}Z')"]
    if yw: r.append(wt(f"M{x0+W} {yw}H{x1-W}V{yc-2:.0f}L{m+6} {yb-W}H{m-6}L{x0+W} {yc-2:.0f}Z",.6)+f"+T('M{x0+W} {yw}H{x1-W}M{x0+W+4} {yw+6}h9')")
    if sil: k=.32;y=yb-W-(yb-W-yc)*k;d=6+(m-6-x0-W)*k;r.append(f"G('M{m-d:.0f} {y:.0f}H{m+d:.0f}L{m+6} {yb-W}H{m-6}Z') + L('M{m-d:.0f} {y:.0f}H{m+d:.0f}')")
    r.append(f"b({m-6}, {yt-4}, 12, {yc-yt-8:.0f}, 0) + body('M{m-6} {yc-12:.0f}L{m-11} {yc-6:.0f}H{m+11}L{m+6} {yc-12:.0f}Z') + body('M{m-10} {yc+7:.0f}L{m} {yc:.0f}L{m+10} {yc+7:.0f}Z')")
    r.append(f"b({x0+W}, {(yw or yt+8)-3}, 9, 8, 0) + b({x1-W-9}, {(yw or yt+8)-3}, 9, 8, 0)")
    return J(*r)
def osl(x0,x1,yt,yb,yw,W=5,o=.55): # осветлитель с взвешенным осадком: два рабочих коридора и осадкоуплотнитель между ними
    a=x0+(x1-x0)*.36;b_=x1-(x1-x0)*.36;m1=(x0+a)/2;m2=(b_+x1)/2;yc=yb-(yb-yt)*.34;q=round(yt+(yb-yt)*.42)
    r=[f"body('M{x0} {yt}V{yc:.0f}L{m1-7:.0f} {yb}H{m2+7:.0f}L{x1} {yc:.0f}V{yt}Z')"]
    if yw: r.append(wt(f"M{x0+W} {yw}H{x1-W}V{yc-1:.0f}L{m2+4:.0f} {yb-W}H{m1-4:.0f}L{x0+W} {yc-1:.0f}Z",o))
    r+=[f"b({a:.0f}, {yt+8}, 4, {yc-yt-4:.0f}, 0) + b({b_-4:.0f}, {yt+8}, 4, {yc-yt-4:.0f}, 0)",f"L('M{a+2:.0f} {yc:.0f}L{m1+6:.0f} {yb-W}M{b_-2:.0f} {yc:.0f}L{m2-6:.0f} {yb-W}')"]
    for u,v in((x0+W,a),(b_,x1-W)): r.append("ink('"+''.join(f"M{x:.0f} {y}h2" for y in range(q,int(yc),6) for x in [u+4+i*7+(3 if (y-q)%12 else 0) for i in range(int((v-u-6)//7))])+"', 0, 2.2)")
    r.append(silt(round(a)+4,round(b_)-4,yb-W,12));
    for m in(m1,m2): r.append(f"c({m:.0f}, {yb-W-5}, 4)")
    for x in(a-1,b_-5): r.append(f"b({x:.0f}, {q-4}, 6, 7, 0)")
    for u,v in((x0+W,a),(b_,x1-W)): r.append(f"b({u+2:.0f}, {(yw or yt+8)-2}, 8, 7, 0) + b({v-10:.0f}, {(yw or yt+8)-2}, 8, 7, 0)")
    return J(*r)
def pmx(X,Y,w,h,n=4): # перегородчатый смеситель, план: вода змейкой
    r=[f"b({X}, {Y}, {w}, {h}, 0)",wt(f"M{X+4} {Y+4}h{w-8}v{h-8}h{8-w}z",.55)];s=(w-8)/(n+1);d=f"M{X+4+s/2:.0f} {Y+h/2:.0f}"
    for i in range(n):
        x=X+4+s*(i+1);up_=i%2==0;r.append(f"b({x-2:.0f}, {Y+4 if up_ else Y+4+h*.3:.0f}, 4, {h*.7-4:.0f}, 0)")
        yy=Y+h*.83 if up_ else Y+h*.17;d+=f"L{x-s/2+4:.0f} {yy:.0f}H{x+s/2-4:.0f}"
    r.append(f"ink('{d}L{X+w-5:.0f} {Y+h/2:.0f}', 1, 2)");return J(*r)
def tap(x,y,k=1): return grp(x,y,k,"b(-10, -4, 14, 7, 1) + b(4, -2, 8, 5, 0) + b(9, 1, 5, 9, 0) + b(-5, -9, 4, 5, 0) + b(-10, -12, 14, 3, 1)") # кран на стене, носик вниз справа
def glas(x,g,l=.6): return J(f"body('M{x-7} {g-20}L{x-5} {g}H{x+5}L{x+7} {g-20}Z')",wt(f"M{x-6} {g-20*l:.0f}H{x+6}L{x+5} {g-1}H{x-5}Z",.6))
def rot(x,y,h=46,k=.5): # ротаметр: конусная трубка, поплавок
    f=y+h*(1-k);return J(f"b({x-9}, {y-5}, 18, 6, 1) + b({x-9}, {y+h-1}, 18, 6, 1)",f"body('M{x-7} {y+1}H{x+7}L{x+4} {y+h-1}H{x-4}Z')",f"T('"+''.join(f"M{x+8} {v}h4" for v in range(int(y)+5,int(y+h)-3,6))+"')",f"body('M{x-4} {f-4:.0f}H{x+4}L{x} {f+5:.0f}Z')")
def con(x,g,k=1): return grp(x,g,k,"b(-40, -30, 80, 24, 9)","L('M-28 -30V-6M28 -30V-6')","b(-30, -6, 8, 6, 0) + b(22, -6, 8, 6, 0)","b(40, -24, 5, 4, 0) + b(40, -16, 5, 4, 0)","T('M-20 -22h40M-20 -14h28')") # контейнер с хлором
def scal(x,g,w=60): return J(f"b({x}, {g-7}, {w}, 7, 1) + L('M{x+w-4} {g-7}V{g-52}')",f"c({x+w-4}, {g-60}, 9)",f"T('M{x+w-4} {g-60}l4 -5M{x+w-11} {g-60}h2M{x+w-1+4} {g-60}h2')") # весы
def bin_(x,y,s=1): return f"ink('M{x} {y}h{6*s}M{x+3*s} {y-3*s}v{6*s}', 0, 1.5)"
def ufm(x,y): return J(f"b({x-10}, {y-14}, 10, 7, 1) + b({x+6}, {y+7}, 10, 7, 1)",f"T('M{x-5} {y-7}L{x+11} {y+7}')",f"tube('M{x-5} {y-14}V{y-30}', 2)",f"b({x-19}, {y-52}, 28, 22, 2) + b({x-15}, {y-48}, 20, 9, 1)") # накладной расходомер
def flt(x,yt,yw,g=0): return J(f"L('M{x} {yt-22}V{yw-6}')",f"c({x}, {yt-22}, 7) + T('M{x-9} {yt-22}h-5M{x+7} {yt-22}h6')",f"b({x-9}, {yw-6}, 18, 10, 4)") # поплавковый уровнемер
P5=lambda i,n,*a: pn((2,115,228)[i],2,110,126,n,*a) if i<3 else pn((2,172)[i-3],132,166,126,n,*a)
G4=lambda i,n,*a: pn((2,172)[i%2],2+130*(i//2),166,126,n,*a)
pp=lambda X,Y,w,*a: J(f"b({X}, {Y}, {w}, 124, 0)",*a)
F4=lambda i,g=116: fl(3+170*(i%2),167+170*(i%2),g+130*(i//2),9)
tbl=lambda x,g,w,h=30: J(f"b({x}, {g-h}, {w}, 5, 0)",f"L('M{x+6} {g-h+5}V{g}M{x+w-6} {g-h+5}V{g}')")
gr2=lambda y,H,x0=12,x1=330: J(f"G('M0 {y}H340V{H}H0Z') + L('M0 {y}H340')",gz(x0,x1,y+14,H-4,30,13))
def chl(x,y,k=1): return grp(x,y,k,"b(-18, -30, 36, 60, 2)","b(-14, -26, 28, 12, 1)","T('M-10 -17l6 -5l6 4l8 -6M-12 18h24M-12 23h24')","body('M-4 -8H4L3 10H-3Z')","c(0, 2, 2.5)","c(-11, 2, 3) + c(11, 2, 3)") # хлоратор на стене 36x60, центр x,y
def ozn(x,g,k=1): return grp(x,g,k,"b(-34, -40, 68, 30, 6)","b(-26, -10, 6, 10, 0) + b(20, -10, 6, 10, 0)","T('M-24 -34h48M-24 -28h48M-24 -22h48M-24 -16h48')","b(-6, -48, 12, 8, 1) + b(34, -30, 6, 10, 0)","ink('M-3 -56l-3 6h6l-3 6', 0, 1.8)") # озонатор
def bub(x0,x1,y0,y1,n=14,s=3):
    import random;R=random.Random(s);return ' + '.join(f"c({R.randint(int(x0),int(x1))}, {R.randint(int(y0),int(y1))}, {R.choice((1.5,2,2.5))})" for _ in range(n))
def ozt(x0,x1,yt,yb,yw): return J(otk(x0,x1,yt,yb,yw,5),f"tube('M{x0+12} {yt-10}V{yb-12}H{x1-12}', 4)",bub(x0+14,x1-14,yw+8,yb-20,int((x1-x0)/5)))
def rep_(x,y): return f"ink('M{x} {y}h10M{x+6} {y-4}l4 4l-4 4', 1, 1.8)"
def bst(x,g,k=1): return grp(x,g,k,"b(-7, -46, 14, 42, 5)","b(-5, -52, 10, 7, 1) + b(-9, -4, 18, 4, 0)","T('M-7 -34h14M-7 -30h14M-4 -12h8')")
def atm(x,y,t,r=11,cl=0): return J(wt(f"M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0z",.7) if cl else "",f"c({x}, {y}, {r})",lab(x,y+5,t,a='middle',z=14))
def hocl(x,y): return J(f"L('M{x-22} {y+8}L{x} {y-4}L{x+24} {y+10}')",atm(x,y-5,'O'),atm(x-22,y+9,'H',9),atm(x+25,y+10,'Cl',13,1))
def ocl(x,y): return J(f"L('M{x-13} {y}H{x+13}')",atm(x-13,y,'O'),atm(x+14,y,'Cl',13,1))
def nh2cl(x,y): return J(f"L('M{x-22} {y+12}L{x} {y-3}L{x+22} {y+12}M{x} {y-3}V{y-26}')",atm(x,y-3,'N'),atm(x-23,y+13,'H',9),atm(x+24,y+13,'Cl',13,1),atm(x,y-26,'H',9))
def chcl(x,y): return J(f"L('M{x-26} {y+6}L{x} {y}L{x+26} {y+6}M{x} {y}V{y+28}M{x} {y}V{y-26}')",atm(x,y,'C'),atm(x-27,y+7,'Cl',13,1),atm(x+27,y+7,'Cl',13,1),atm(x,y+29,'Cl',13,1),atm(x,y-25,'H',9))

import random as _rn
def hz(x0,x1,y0,y1,n,s=1,r=1.6): # облако газа: точки
    q=_rn.Random(s);return " + ".join(f"c({x0+(x1-x0)*(i+.5)/n:.0f}, {q.uniform(y0,y1):.0f}, {r})" for i in range(n))
dt=lambda *p: " + ".join(f"c({x}, {y}, 1.6)" for x,y in p)
def shop(y=26): return "T('M0 %d H340')"%y
def scb(x,g,s,d=1): # человек с аппаратом на сжатом воздухе: баллон за спиной
    b=x-d*8.2*s
    return J(f"b({b-2.6*s:.1f}, {g-26*s:.1f}, {5.2*s:.1f}, {14*s:.1f}, {2.4*s:.1f}) + b({b-1.2*s:.1f}, {g-28*s:.1f}, {2.4*s:.1f}, {2.4*s:.1f}, 0)",f"guy({x}, {g}, {s}, 1)",f"c({x}, {g-32*s:.1f}, {3.4*s:.1f}) + T('M{x-2.4*s:.1f} {g-33*s:.1f}h{4.8*s:.1f}')",f"ink('M{x} {g-29*s:.1f}q{-d*3*s:.1f} {3*s:.1f} {-d*6*s:.1f} {3*s:.1f}', 0, 2)")
def cyb(x,g,cp=1,v=1): # баллон хлора 24x62: колпак или открытый вентиль
    return J(f"b({x-11}, {g-58}, 22, 55, 7) + b({x-13}, {g-4}, 26, 4, 0) + T('M{x-11} {g-42}h22M{x-11} {g-37}h22M{x-6} {g-14}h12')",f"b({x-7}, {g-72}, 14, 15, 4) + T('M{x-7} {g-62}h14')" if cp else (f"b({x-3}, {g-68}, 6, 10, 0) + b({x+3}, {g-65}, 6, 4, 0) + L('M{x} {g-68}V{g-73}M{x-7} {g-73}h14')" if v else ""))
def vgr(x,y,w=30,h=20): return f"b({x}, {y}, {w}, {h}, 1) + T('"+''.join(f"M{x+3} {y+4+i*4}h{w-6}" for i in range(int((h-4)//4)))+"')"
def fan(x,y,r=13): return J(f"c({x}, {y}, {r}) + c({x}, {y}, 2.5) + body('M{x} {y}l-3 -{r-3}h7zM{x} {y}l{r-3} 3v-7zM{x} {y}l3 {r-3}h-7zM{x} {y}l-{r-3} -3v7z')")
def lmp(x,y,on=1): return J(f"b({x-6}, {y-3}, 12, 5, 0) + body('M{x-5} {y-3}V{y-10}Q{x} {y-17} {x+5} {y-10}V{y-3}Z')",f"ink('M{x-9} {y-11}l-7 -3M{x+9} {y-11}l7 -3M{x-5} {y-18}l-3 -6M{x+5} {y-18}l3 -6M{x} {y-20}v-7', 0, 1.8)" if on else "")
def cab(x,g,w=40,h=70,*a): return J(f"b({x}, {g-h}, {w}, {h}, 1) + b({x+3}, {g-h+4}, {w-6}, {h-10}, 0)",*a)
def gmk(x,y,k=1): return grp(x,y,k,"body('M-9 -10Q0 -17 9 -10V2Q0 10 -9 2Z') + c(-4, -5, 3) + c(4, -5, 3)","b(-5, 5, 10, 11, 1) + T('M-5 9h10M-5 12h10')") # противогаз
def abs_(x,y,k=1): return grp(x,y,k,"b(-6, -18, 12, 34, 5) + b(-3, -23, 6, 5, 0)","T('M-6 -8h12M-6 4h12')","ink('M3 -21q14 2 10 16', 0, 2)","c(13, 0, 6) + T('M9 -1h8')") # баллон с маской
def skr(x,y,k=1): return grp(x,y,k,"T('M-16 0h32')","c(0, 0, 12) + c(0, 0, 3)") 
def scrub(x,g,w=54,h=92): # колонна поглощения: раствор, орошение, загрузка
    return J(f"b({x}, {g-h}, {w}, {h}, 4)",wt(f"M{x+2} {g-22}H{x+w-2}V{g-4}Q{x+w-2} {g-2} {x+w-5} {g-2}H{x+5}Q{x+2} {g-2} {x+2} {g-4}Z",.75),f"T('M{x+2} {g-22}H{x+w-2}M{x+8} {g-15}h14M{x+24} {g-9}h14')",f"b({x+3}, {g-60}, {w-6}, 22, 0) + T('"+''.join(f"M{x+5+i*8} {g-40}l8 -18M{x+5+i*8} {g-58}l8 18" for i in range(int((w-10)//8)))+"')",f"L('M{x+8} {g-h+10}H{x+w-8}')","ink('"+''.join(f"M{x+12+i*10} {g-h+14}v7" for i in range(int((w-16)//10)))+"', 1, 1.6)")
def ves(x,g,w,m): return J(f"b({x}, {g-7}, {w}, 7, 1) + b({x+w-34}, {g-7-m}, 30, 14, 1) + T('M{x+w-30} {g-m-3}h22M{x+w-30} {g-m+1}h14') + L('M{x+w-19} {g-7}V{g+7-m}')")
def flc(x,y): return J(f"b({x-8}, {y-14}, 16, 28, 3) + T('M{x-8} {y-6}l16 6M{x-8} {y}l16 6M{x-8} {y+6}l12 5M{x-8} {y-6}h16') + b({x-4}, {y-18}, 8, 4, 0)")
def isp(x,g,w=46,h=64): return J(otk(x,x+w,g-h,g,g-h+12,5),f"L('M{x+12} {g-h-8}V{g-14}H{x+20}V{g-h+20}H{x+27}V{g-14}H{x+34}V{g-h-8}')")
def fro(x,y0,y1,s=7): return "ink('"+''.join(f"M{x-s} {y}h-5M{x+s} {y+3}h5M{x-s} {y+1}l-4 4M{x+s} {y+2}l4 -4" for y in range(int(y0),int(y1),9))+"', 1, 1.5)"
def cap(x,y,k,liq=1): # контейнер в разрезе, вентили друг над другом
    return J(f"body('M{x} {y+12}Q{x} {y} {x+12} {y}H{x+k-10}Q{x+k} {y} {x+k} {y+12}V{y+36}Q{x+k} {y+48} {x+k-10} {y+48}H{x+12}Q{x} {y+48} {x} {y+36}Z')",wt(f"M{x+2} {y+24}H{x+k-2}V{y+36}Q{x+k-2} {y+46} {x+k-10} {y+46}H{x+12}Q{x+2} {y+46} {x+2} {y+36}Z",.75),f"T('M{x+2} {y+24}H{x+k-2}M{x+12} {y+31}h18M{x+36} {y+37}h20') + b({x+k}, {y+8}, 8, 6, 0) + b({x+k}, {y+34}, 8, 6, 0) + b({x+10}, {y+48}, 9, 7, 0) + b({x+k-20}, {y+48}, 9, 7, 0)",f"L('M{x+k} {y+11}H{x+k-12}V{y+6}M{x+k} {y+37}H{x+k-12}V{y+43}')")
def bal(x,g,up=1):
    if up: return J(f"b({x-12}, {g-62}, 24, 58, 8)",wt(f"M{x-11} {g-28}H{x+11}V{g-12}Q{x+11} {g-5} {x+4} {g-5}H{x-4}Q{x-11} {g-5} {x-11} {g-12}Z",.75),f"T('M{x-11} {g-28}h22M{x-6} {g-20}h9') + b({x-4}, {g-71}, 8, 9, 0) + b({x-14}, {g-4}, 28, 4, 0)")
    return J(f"b({x-12}, {g-70}, 24, 56, 8)",wt(f"M{x-11} {g-42}H{x+11}V{g-22}Q{x+11} {g-15} {x+4} {g-15}H{x-4}Q{x-11} {g-15} {x-11} {g-22}Z",.75),f"T('M{x-11} {g-42}h22M{x-6} {g-34}h9') + b({x-4}, {g-14}, 8, 9, 0) + L('M{x-20} {g}V{g-60}H{x-12}M{x+20} {g}V{g-60}H{x+12}')")
import math
def jar(x,g,d=0,k=1,l=.75): # стакан с мешалкой; d — точек мути, низ осадка
    import random;R=random.Random(d+7);y0=-44*l
    pts=' + '.join(f"c({R.randint(-14,14)}, {R.randint(int(y0)+5,-6)}, 1.3)" for _ in range(d))
    return grp(x,g,k,wt(f"M-17 {y0:.0f}H17V-1H-17Z",.55),"L('M-20 -46h2V-2Q-18 0 -16 0H16Q18 0 18 -2V-46h2')",f"T('M-17 {y0:.0f}h34M10 -34h6M12 -28h4M10 -22h6M12 -16h4M10 -10h6')","L('M0 -58V-14') + b(-9, -18, 18, 6, 0)",pts or "T('M-12 -4h24M-9 -7h18')")
def dzn(x,g,k=1): # насос-дозатор: двигатель, головка, лимб; вход слева снизу, выход сверху головки
    return grp(x,g,k,"b(-24, -6, 56, 6, 0)","b(-6, -34, 26, 28, 2)","b(-22, -36, 16, 26, 1) + b(-19, -42, 10, 6, 0) + b(-19, -10, 10, 4, 0)","b(20, -30, 14, 18, 2) + T('M24 -28v14M28 -28v14')","c(7, -20, 8) + L('M7 -20l4 -5') + T('M1 -20h2M7 -26v2M11 -14l1 1M-2 -31h18M-2 -9h18')","T('M-19 -31h10M-19 -26h10M-19 -21h10M-19 -16h10')")
def rbk(x0,x1,yt,yb,yw,s=10,fl_=1,out=None): # растворный бак: решётка с мешками, осадок, поплавковый забор
    m=(x0+x1)/2
    return J(otk(x0,x1,yt,yb,yw,5),silt(x0+5,x1-5,yb-5,s) if s else "",f"T('M{x0+5} {yb-22-s}H{x1-5}')" if 0 else "",
      (f"c({x1-24}, {yw-1}, 6) + T('M{x1-30} {yw-1}h12') + tube('M{x1-24} {yw+7}V{yb-22}H{x1+8}', 3)") if fl_ else "")
sk=lambda x,g,w=30: bag(x,g,w)
def pal(x,g,n=3,m=2): # поддон с мешками
    return J(f"b({x-2}, {g-5}, {m*34+2}, 5, 0) + T('M{x+4} {g-5}v5M{x+m*17} {g-5}v5M{x+m*34-6} {g-5}v5')",*[bag(x+j*34,g-5-i*14,28) for j in range(m) for i in range(n)])
def brl(x,g,k=1): return grp(x,g,k,"b(-14, -40, 28, 40, 3) + b(-15, -29, 30, 3, 0) + b(-15, -14, 30, 3, 0)","T('M-14 -36h28M-8 -22h16M-8 -19h10') + b(4, -43, 6, 3, 0)")
def mtr(x,y): return J(f"b({x-9}, {y-16}, 18, 16, 2) + T('M{x-9} {y-12}h18M{x-9} {y-8}h18M{x-9} {y-4}h18')")
# из s207.py
# перегородчатый смеситель в разрезе вдоль канала: вода то над, то под перегородкой, уровень падает на dy за поворот
def psm(x0,x1,yt,yb,yw,n=6,dy=2,skip=(),sl=0):
    s=(x1-x0-12)/(n+1);xs=[x0+6+s*(i+1) for i in range(n)];r=[otk(x0,x1,yt,yb,None,6)]
    e=[x0+6]+xs+[x1-6];r.append(wt(f"M{x0+6} {yb-6}"+''.join(f"V{yw+dy*i:.1f}H{e[i+1]:.1f}" for i in range(n+1))+f"V{yb-6}Z",.65))
    r.append("T('"+''.join(f"M{e[i]+3:.0f} {yw+dy*i:.1f}H{e[i+1]-3:.0f}" for i in range(n+1))+"')")
    if sl: r.append(silt(x0+6,x1-6,yb-6,sl))
    for i,x in enumerate(xs):
        if i in skip: r.append(f"T('M{x-2:.0f} {yt+8}V{yb-24}M{x+2:.0f} {yt+8}V{yb-24}')");continue
        r.append(f"b({x-2:.0f}, {yt+4}, 4, {yb-yt-28}, 0)" if i%2==0 else f"b({x-2:.0f}, {yw+dy*i+14:.0f}, 4, {yb-6-yw-dy*i-14:.0f}, 0)")
    return J(*r)
def dstr(x0,x1,y,n=6,cl=()): # распределитель: труба с отверстиями, струи вниз; cl — забитые
    s=(x1-x0)/n;P=[x0+s*(i+.5) for i in range(n)]
    return J(f"b({x0}, {y-5}, {x1-x0}, 10, 3)","ink('"+''.join(f"M{p:.0f} {y+7}v9M{p-3:.0f} {y+12}l3 5l3 -5" for i,p in enumerate(P) if i not in cl)+"', 1, 1.5)",' + '.join(f"c({p:.0f}, {y+3}, 1.6)" for i,p in enumerate(P)),*[f"body('M{P[i]-5:.0f} {y+9}l3 -6h5l3 6l-5 3z')" for i in cl])
def bott(x,g,t=.6): return J(f"b({x-7}, {g-24}, 14, 24, 2) + b({x-4}, {g-30}, 8, 6, 0)",wt(f"M{x-6} {g-24*t:.0f}h12V{g-1}h-12z",.7),f"T('M{x-4} {g-18}h8')")
def dvr(x,y,k=1): return grp(x,y,k,"body('M-16 -6Q-2 -11 12 -6V5Q-2 9 -16 5Z') + c(20, -1, 7) + b(17, -5, 9, 7, 3)","body('M-16 -4L-36 -8L-50 -14L-52 -8L-36 -2L-16 1Z') + body('M-16 1L-34 6L-48 4L-50 10L-34 12L-14 5Z')","b(-14, -16, 24, 9, 4) + ink('M10 -12q10 -4 12 4', 0, 1.8)","L('M8 3L26 12L36 8') + c(38, 7, 3)","T('M-10 -12h16M-8 0h14')") # водолаз горизонтально вправо
def vlx(x,y,cl=1): return J(f"body('M{x-7} {y-7}L{x+7} {y+7}V{y-7}L{x-7} {y+7}Z') + L('M{x} {y}V{y-14}M{x-6} {y-14}h12')",f"ink('M{x-9} {y+11}h18', 0, 2.6)" if cl else "")
def tur(x,g,k=1,s=1): return f"`<g transform=\"translate({x} {g}) scale({k*s} {k})\">`+"+J("body('M16 -8Q24 -16 32 -12Q36 -6 28 -4L16 -4Z') + body('M-18 -4L-24 4H-14L-8 -3ZM10 -3L14 4H22L16 -5Z')","body('M-22 -5Q-16 -24 0 -24Q16 -24 20 -5Z')","T('M-14 -14L-6 -20H6L14 -14M-6 -20L-8 -5M6 -20L8 -5M-19 -10h38') + c(28, -9, 1.2)")+"+`</g>`"
def plm(x,g,h=70): return J(f"ink('M{x} {g}q-6 -{h//2} 4 -{h}', 0, 4)",f"body('M{x+4} {g-h}q-22 -12 -30 8q14 -8 30 -8q22 -12 30 8q-14 -8 -30 -8q-12 -22 -26 -10q16 0 26 10q12 -22 26 -10q-16 0 -26 10z')")
