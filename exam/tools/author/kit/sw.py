exec(open('/tmp/pre15.py').read());exec(open('/tmp/x15.py').read())
S={}
# берег слева направо: река слева, берег справа. a — верх откоса, e — подножие, g — земля, w — вода, D — дно, H — низ
def bank(e,a,g,w,D,H,R=340,X=0,B=None):
    s=e+(a-e)*(D-w)/(D-g)
    return J(f"G('M{X} {D}H{e}L{a} {g}H{R}V{H}H{X}Z')",wt(f"M{X} {w}H{s:.1f}L{e} {D}H{X}Z",.3),f"L('M{X} {D}H{e}L{a} {g}H{R}')",f"ink('M{X} {w}H{s:.1f}', 1, 2)",f"T('M{X+14} {w+7}h12M{X+18} {w+11}h6M{X+58} {w+9}h12M{X+62} {w+13}h6')")
# сетка в раме
def net(x,y,w,h,k=4): return J(f"b({x}, {y}, {w}, {h}, 0)",f"Z('"+''.join(f"M{x} {y+i}h{w}" for i in range(k,int(h),k))+(''.join(f"M{x+i} {y}v{h}" for i in range(k,int(w),k)))+"', .7)")
def bars(x,y,w,h,k=5): return J(f"b({x}, {y}, {w}, {h}, 0)",f"L('"+''.join(f"M{x+i} {y}v{h}" for i in range(k,int(w),k))+"')")
# колодец в разрезе: x внутренний левый край, w ширина, t верх стен, z дно, lv уровень
def kol(x,w,t,z,lv,scr=1,pav=1,mid=.5,win=None):
    m=x+w*mid
    s=[sf(f"M{x} {t}H{x+w}V{z}H{x}Z"),wt(f"M{x} {lv}H{m}V{z}H{x}Z",.42),wt(f"M{m} {lv+3}H{x+w}V{z}H{m}Z",.42),f"ink('M{x} {lv}H{m}M{m} {lv+3}H{x+w}', 1, 1.8)"]
    if win: s+=[f"b({x-6}, {t}, 6, {win[0]-t}, 0)",f"b({x-6}, {win[1]}, 6, {z+6-win[1]}, 0)",bars(x-6,win[0],6,win[1]-win[0],2)]
    else: s+=[f"b({x-6}, {t}, 6, {z+6-t}, 0)"]
    s+=[f"b({x+w}, {t}, 6, {z+6-t}, 0)",f"b({x}, {z}, {w}, 6, 0)","T('"+''.join(f"M{x+w} {y+5}l6 -5" for y in range(int(t)+4,int(z),8))+"')"]
    if scr: s+=[f"b({m-2}, {t}, 4, {z-t-46}, 0)",net(m-3,z-46,6,40,3),f"b({m-2}, {z-6}, 4, 6, 0)"]
    if pav: s+=[f"b({x-8}, {t-30}, {w+16}, 30, 0)",f"body('M{x-14} {t-30}H{x+w+14}L{x+w/2} {t-46}Z')",f"b({x+w-12}, {t-22}, 12, 22, 0)",f"T('M{x} {t-22}h12v10h-12zM{x+6} {t-22}v10')"]
    return J(*s)
# водоприёмник на дне: железобетонный короб с решёткой, верх на Y
def crib(x,D,w=44,h=34): return J(f"body('M{x} {D}L{x+6} {D-h}H{x+w-6}L{x+w} {D}Z')",f"b({x-4}, {D-4}, {w+8}, 5, 0)",bars(x+10,D-h+7,w-20,h-18,4))
# насосная станция I подъёма: зал ниже земли, насос с электродвигателем
def ps(x,g,w=64,f=26,h=34): return J(sf(f"M{x} {g-h}H{x+w}V{g+f}H{x}Z"),f"b({x-4}, {g-h}, 4, {h+f+4}, 0) + b({x+w}, {g-h}, 4, {h+f+4}, 0) + b({x}, {g+f}, {w}, 4, 0)",f"b({x-8}, {g-h-5}, {w+16}, 5, 0)")
def pmp(x,y,k=1): return J(f"b({x-12}, {y+9}, 46, 4, 0)",f"b({x+9}, {y-4}, 5, 8, 0)",f"b({x+14}, {y-8}, 20, 16, 2)",f"T('M{x+17} {y-4}h14M{x+17} {y}h14M{x+17} {y+4}h14')",f"c({x}, {y}, 9)",f"c({x}, {y}, 3)")
def tb(d,w=8): return f"tube('{d}', {w})"
def brkr(x,y,w=8): return J(f"brk({x}, {x+6}, {y}, {w})",tb(f"M{x-12} {y}H{x}",w))
def funnel(x,y): return f"body('M{x-4} {y-8}h8l4 8h-16z')"
def tree(x,g,h=50): return poplar(x,g,h)
def boat(x,w,s=1): return J(f"body('M{x} {w-10*s:.0f}H{x+56*s:.0f}L{x+48*s:.0f} {w+4}H{x+8*s:.0f}Z')",f"b({x+14*s:.0f}, {w-24*s:.0f}, {20*s:.0f}, {14*s:.0f}, 0)",f"T('M{x+18*s:.0f} {w-20*s:.0f}h5v5h-5zM{x+26*s:.0f} {w-20*s:.0f}h5v5h-5z')")
def ship(x,w): return J(f"body('M{x} {w-16}H{x+120}L{x+108} {w+8}H{x+12}Z')",f"b({x+12}, {w-42}, 26, 26, 0)",f"b({x+18}, {w-54}, 14, 12, 0)",f"T('M{x+16} {w-38}h6v6h-6zM{x+28} {w-38}h6v6h-6zM{x+4} {w-10}h112')",*[f"b({x+46+i*22}, {w-28}, 18, 12, 0)" for i in range(3)],f"L('M{x+25} {w-54}V{w-66}')")
def buoy(x,w): return J(f"body('M{x-7} {w+3}h14l-3 -6h-8z')",f"b({x-2}, {w-20}, 4, 17, 0)",f"c({x}, {w-22}, 3)")
def icee(x0,x1,w,h=12): return J(f"body('M{x0} {w-3}H{x1}V{w+h-3}H{x0}Z')","T('"+''.join(f"M{x} {w+h-5}l6 -8" for x in range(int(x0)+6,int(x1)-8,16))+"')")
def reed(x,y,n=4): return J("L('"+''.join(f"M{x+i*6} {y}v-{20+i%2*7}" for i in range(n))+"')",*[f"b({x+i*6-1.5}, {y-28-i%2*7}, 3, 9, 1)" for i in range(n)])
def stones(P): return "body('"+''.join(f"M{x} {y}q2 -8 9 -7q8 0 8 7z" for x,y in P)+"')"
# a: два типа друг под другом
def russ(o,g=62,w=84,D=136,z=164,H=186,pav=1):
    g,w,D,z,H=[v+o for v in(g,w,D,z,H)]
    return J(bank(116,176,g,w,D,H),crib(40,D),tb(f"M62 {D+1}V{D+11}H190"),kol(190,52,g-6,z,w+4),ps(266,g,50,22),tb(f"M232 {z-14}V{g+6}H270",6),funnel(232,z-6),pmp(280,g+6),tb(f"M280 {g-3}V{g-22}H322",6),brkr(328,g-22,6))
def bere(o,g=62,w=84,D=150,z=164,H=186):
    g,w,D,z,H=[v+o for v in(g,w,D,z,H)]
    return J(f"G('M0 {D}H134V{g}H340V{H}H0Z')",wt(f"M0 {w}H134V{D}H0Z",.3),f"L('M0 {D}H134V{g}H340')",f"ink('M0 {w}H134', 1, 2)",f"T('M14 {w+7}h12M18 {w+11}h6M58 {w+9}h12M62 {w+13}h6')",kol(140,56,g-6,z,w+3,1,1,.5,(w+16,w+44)),ps(236,g,60,22),tb(f"M184 {z-14}V{g+6}H246",6),funnel(184,z-6),pmp(256,g+6),tb(f"M256 {g-3}V{g-22}H284",6),tb(f"M283 {g-22}H322",6),brkr(328,g-22,6),stones([(14,D),(40,D),(96,D)]),f"A('M96 {w+30}H128')")
# b: четыре берега 2×2
def cel(X,Y,n,inner): return J(f"b({X}, {Y}, 166, 124, 2)",inner(X,Y),f"mark({X+16}, {Y+17}, {n})",f"T('M{X} {Y}h166v124h-166z')")
def c1(X,Y): return J(bank(X+44,X+134,Y+60,Y+70,Y+104,Y+123,X+165,X+1),f"L('M{X+126} {Y+60}V{Y+30}')",f"body('M{X+106} {Y+34}Q{X+126} {Y+12} {X+146} {Y+34}Z')",f"T('M{X+116} {Y+33}Q{X+118} {Y+24} {X+126} {Y+22}Q{X+134} {Y+24} {X+136} {Y+33}')",f"b({X+136}, {Y+53}, 20, 4, 1)",f"L('M{X+139} {Y+57}v3M{X+153} {Y+57}v3')",boat(X+34,Y+70,.7))
def c2(X,Y): return J(f"G('M{X+1} {Y+110}H{X+84}L{X+94} {Y+70}L{X+90} {Y+44}L{X+112} {Y+26}H{X+165}V{Y+123}H{X+1}Z')",wt(f"M{X+1} {Y+60}H{X+92}L{X+94} {Y+70}L{X+84} {Y+110}H{X+1}Z"),f"ink('M{X+1} {Y+60}H{X+92}', 1, 2)",f"L('M{X+1} {Y+110}H{X+84}L{X+94} {Y+70}L{X+90} {Y+44}L{X+112} {Y+26}H{X+165}')",f"T('M{X+96} {Y+52}l12 5M{X+100} {Y+72}l16 -4M{X+92} {Y+92}l14 3M{X+118} {Y+40}l14 6M{X+14} {Y+67}h12M{X+44} {Y+69}h12')",tree(X+128,Y+26,22),tree(X+148,Y+26,20),stones([(X+20,Y+110),(X+54,Y+110)]))
def c3(X,Y): return J(f"G('M{X+1} {Y+108}H{X+80}V{Y+48}H{X+165}V{Y+123}H{X+1}Z')",wt(f"M{X+1} {Y+62}H{X+80}V{Y+108}H{X+1}Z"),f"ink('M{X+1} {Y+62}H{X+80}', 1, 2)",f"L('M{X+1} {Y+108}H{X+80}')",f"b({X+80}, {Y+42}, 12, 66, 0)",f"T('M{X+80} {Y+54}h12M{X+80} {Y+66}h12M{X+80} {Y+78}h12M{X+80} {Y+90}h12M{X+86} {Y+42}v12M{X+86} {Y+66}v12M{X+86} {Y+90}v12M{X+14} {Y+69}h12')",f"L('M{X+92} {Y+48}H{X+165}M{X+100} {Y+48}V{Y+22}M{X+96} {Y+22}h8')",f"b({X+97}, {Y+14}, 6, 8, 2)",f"b({X+116}, {Y+10}, 42, 38, 0)",f"T('M{X+122} {Y+16}h7v8h-7zM{X+134} {Y+16}h7v8h-7zM{X+146} {Y+16}h7v8h-7zM{X+122} {Y+30}h7v8h-7zM{X+146} {Y+30}h7v8h-7z')",f"b({X+133}, {Y+32}, 9, 16, 0)",boat(X+16,Y+62,.7))
def c4(X,Y): return J(bank(X+40,X+130,Y+58,Y+70,Y+104,Y+123,X+165,X+1),reed(X+76,Y+86,4),reed(X+100,Y+78,2),tree(X+148,Y+58,36),f"T('M{X+120} {Y+61}v-7M{X+136} {Y+58}l3 -8M{X+14} {Y+92}q6 -5 12 0t12 0')")
# c русловой подробно
def big(num=1,ex='',wd=(.0)):
    g,w,D,z,H=86,112,184,222,250
    return J(bank(110,168,g,w,D,H),crib(28,D,52,42),tb(f"M54 {D+1}V{D+14}H182",10),kol(182,60,g-6,z,w+5),ps(266,g,50,26),tb(f"M228 {z-16}V{g+8}H270",7),funnel(228,z-8),pmp(280,g+8),tb(f"M280 {g-1}V{g-20}H322",7),brkr(328,g-20,7),"A('M10 158H34')",ex)
# d причал: труба на дне, якорь
def anchor(x,y): return J(f"c({x}, {y}, 3)",f"L('M{x} {y+3}V{y+22}M{x-6} {y+8}h12M{x-10} {y+14}Q{x-8} {y+23} {x} {y+23}Q{x+8} {y+23} {x+10} {y+14}')")
# e колодец крупно
def bigk(ex=''):
    return J("G('M0 262H66V84H340V280H0Z')",wt("M0 112H66V262H0Z"),"L('M0 262H66V84H340')","ink('M0 112H66', 1, 2)","T('M8 120h12M12 124h6M30 124h12M34 128h6')",
     sf("M78 78H272V252H78Z"),wt("M78 117H172V252H78Z",.42),wt("M172 122H272V252H172Z",.42),"ink('M78 117H172M172 122H272', 1, 2)",
     "b(66, 78, 12, 74, 0) + b(66, 214, 12, 48, 0)",bars(66,152,12,62,3),"b(272, 78, 12, 184, 0) + b(78, 252, 194, 10, 0)","T('"+''.join(f"M272 {y+8}l12 -8" for y in range(84,250,10))+"')",
     "b(168, 78, 8, 72, 0)",net(166,150,12,94,4),"b(168, 244, 8, 8, 0)",sol("M78 252V244Q100 238 128 245T166 247V252Z",.7),
     "b(60, 36, 230, 42, 0)","body('M50 36H300L175 12Z')","T('M76 48h20v14h-20zM86 48v14M200 48h20v14h-20zM210 48v14')","b(258, 48, 16, 30, 0)",
     tb("M236 228V96H330",10),"body('M229 226h14l6 12h-26z')","A('M22 183H60')","A('M100 200H146')","A('M182 186H214')","L('M172 78V60M164 60H180')",ex)
# f решётка и сетка рядом
# g секции в плане и две компоновки
def pl():
    return J("G('M60 6H340V126H60Z')",wt("M0 6H60V126H0Z"),"ink('M60 6V126', 1, 2)","T('M10 24v12M14 40v8M30 70v12M34 90v8M20 104v10')","b(60, 16, 176, 100, 0)",wt("M68 24H228V62H68Z",.45),sf("M68 70H228V108H68Z"),"b(68, 24, 160, 38, 0)"[:0],"b(68, 62, 160, 8, 0)","L('M68 24H228V62H68ZM68 70H228V108H68Z')",net(142,24,8,38,4),net(142,70,8,38,4),bars(60,32,8,22,2),"b(60, 78, 8, 22, 0)",
      "c(196, 43, 7) + c(196, 43, 2.5)","c(196, 89, 7) + c(196, 89, 2.5)",tb("M202 43H300",7),tb("M202 89H300",7),brkr(306,43,7),brkr(306,89,7),"vlv(262, 43, .7)","vlv(262, 89, .7)",sol("M70 98Q90 92 112 99T138 100V106H70Z",.7))
def h2(X,sep):
    o=134;g,w,D,z,H=o+56,o+76,o+124,o+136,o+158
    s=[f"G('M{X} {D}H{X+34}V{g}H{X+170}V{H}H{X}Z')",wt(f"M{X} {w}H{X+34}V{D}H{X}Z"),f"L('M{X} {D}H{X+34}V{g}H{X+170}')",f"ink('M{X} {w}H{X+34}', 1, 2)"]
    if not sep: s+=[f"b({X+36}, {g-44}, 114, 44, 0)",sf(f"M{X+40} {g}H{X+140}V{z}H{X+40}Z"),kol(X+40,44,g,z,w+3,1,0,.5,(w+12,w+36)),f"b({X+90}, {g}, 50, {z-g}, 0) + b({X+140}, {g}, 6, {z-g+6}, 0) + b({X+90}, {z}, 50, 6, 0)",f"body('M{X+30} {g-44}H{X+156}L{X+93} {g-60}Z')",tb(f"M{X+74} {z-12}H{X+100}",6),pmp(X+108,z-12)[0:0] or J(f"c({X+110}, {z-12}, 8)",f"c({X+110}, {z-12}, 3)",f"b({X+107}, {z-34}, 6, 14, 0)",f"b({X+103}, {z-54}, 14, 20, 2)",f"T('M{X+106} {z-50}h8M{X+106} {z-46}h8M{X+106} {z-42}h8')"),tb(f"M{X+118} {z-12}H{X+130}V{g-24}H{X+152}",6),brkr(X+158,g-24,6),f"T('M{X+46} {g-34}h14v12h-14zM{X+80} {g-34}h14v12h-14z')"]
    else: s+=[kol(X+40,40,g-4,z,w+3,1,1,.5,(w+12,w+36)),ps(X+112,g,48,20,30),tb(f"M{X+71} {z-12}V{g+6}H{X+118}",5),pmp(X+124,g+6),tb(f"M{X+124} {g-3}V{g-18}H{X+154}",5)]
    return J(*s)
# h горная река
# i положение входа
# j чертёж яхт-клуба
def yacht(x,w,k=1): return J(f"body('M{x} {w-7}H{x+44*k:.0f}L{x+36*k:.0f} {w+3}H{x+8*k:.0f}Z')",f"L('M{x+20*k:.0f} {w-7}V{w-60*k:.0f}')",f"body('M{x+22*k:.0f} {w-58*k:.0f}V{w-12}H{x+42*k:.0f}Z') + body('M{x+18*k:.0f} {w-50*k:.0f}V{w-12}H{x+4*k:.0f}Z')")
# t1 долина: отмель и скала
# t2 сахарный завод: русловой без номеров
def plant(x,g): return J(f"b({x}, {g-36}, 40, 36, 0)",f"b({x+8}, {g-66}, 8, 30, 0)",f"T('M{x+8} {g-60}h8M{x+8} {g-54}h8M{x+22} {g-28}h12v9h-12z')")
# t3 сетку подняли
# t4 чистка: колодец осушен
# t5 размеры окна подо льдом
# t6 судно над водоприёмником
# t7 площадка у скалы
# t8 карта

def staff(x,y0,y1,w=8): return J(f"b({x}, {y0}, {w}, {y1-y0}, 0)",dark(''.join(f"M{x+1} {y}h{w/2-1}v5h-{w/2-1}z" for y in range(int(y0)+4,int(y1)-6,10))),"T('"+''.join(f"M{x+w/2} {y}h{w/2}" for y in range(int(y0)+4,int(y1)-3,5))+"')")
def fish(*P): return "T('"+''.join(f"M{x} {y}q8 -7 16 0q-8 7 -16 0l-5 -4v8z" for x,y in P)+"')"
def fir(x,g,h=40): return J(f"b({x-2}, {g-8}, 4, 8, 0)",f"body('M{x-h*.3:.0f} {g-7}L{x} {g-h*.62:.0f}L{x+h*.3:.0f} {g-7}Z')",f"body('M{x-h*.24:.0f} {g-h*.4:.0f}L{x} {g-h*.84:.0f}L{x+h*.24:.0f} {g-h*.4:.0f}Z')",f"body('M{x-h*.17:.0f} {g-h*.66:.0f}L{x} {g-h}L{x+h*.17:.0f} {g-h*.66:.0f}Z')")
def bare(x,g,h=40): return f"L('M{x} {g}V{g-h}M{x} {g-h*.35:.0f}l-9 -10M{x} {g-h*.45:.0f}l9 -11M{x} {g-h*.65:.0f}l-7 -9M{x} {g-h*.72:.0f}l7 -9')"
def diver(x,y): return J(f"b({x-13}, {y-31}, 6, 16, 2)",f"b({x-7}, {y-30}, 14, 18, 4)",f"b({x-7}, {y-14}, 6, 12, 1) + b({x+1}, {y-14}, 6, 12, 1)",f"b({x-9}, {y-3}, 9, 3, 1) + b({x+1}, {y-3}, 9, 3, 1)",f"L('M{x+6} {y-26}L{x+15} {y-20}L{x+20} {y-25}M{x-6} {y-25}L{x-10} {y-14}')",f"c({x}, {y-37}, 8)",f"c({x+2}, {y-37}, 4)",f"T('M{x-4} {y-24}h8M{x-4} {y-19}h8')")
def mus(P): return "body('"+''.join(f"M{x} {y}q1 {-7*s} 6 {-7*s}q5 0 6 {7*s}z" for x,y,s in P)+"') + T('"+''.join(f"M{x+3} {y}l3 {-6*s}M{x+9} {y}l-3 {-6*s}" for x,y,s in P)+"')"
def leaf(P): return "body('"+''.join(f"M{x} {y}q7 -9 14 -2q-4 10 -14 2z" for x,y in P)+"') + T('"+''.join(f"M{x} {y}l12 -2" for x,y in P)+"')"
def weed(P): return "ink('"+''.join(f"M{x} {y}q6 7 0 14t0 12" for x,y in P)+"', 1, 1.8)"
# труба в разрезе: стенки и вода
def cut(x0,x1,y0,y1,o=.42): return J(sf(f"M{x0} {y0}H{x1}V{y1}H{x0}Z"),wt(f"M{x0} {y0}H{x1}V{y1}H{x0}Z",o),f"b({x0}, {y0-5}, {x1-x0}, 5, 0) + b({x0}, {y1}, {x1-x0}, 5, 0)")
def rip(x,w): return f"T('M{x} {w+7}h12M{x+4} {w+11}h6')"
def cage(x,y,w=34,h=44): return J(net(x+3,y+3,w-6,h-6,5),f"L('M{x} {y}h{w}v{h}h-{w}zM{x+3} {y+3}h{w-6}v{h-6}h-{w-6}z')",f"b({x+w/2-5}, {y-5}, 10, 5, 1)")
def mount(P,g): return J(*[f"body('M{a} {g}L{m} {t}L{b_} {g}Z') + T('M{m} {t}L{m-5} {t+13}l5 -3l6 6l5 -5L{m} {t}M{m+8} {t+24}l7 12M{m-10} {t+30}l-6 11')" for a,m,b_,t in P])
def drop(x,y): return f"T('M{x} {y}v5')"
