# помощники работ в колодцах (нужны и дальше)
_s=open('/tmp/b7.py').read();exec(_s[:_s.index('# a\na1=')])
def pit(x,g,D,w=44,lid=0,cov=0): # открытый колодец: g земля, D дно; lid сторона, где лежит крышка
    a,b_=x-w/2,x+w/2
    return J(sf(f"M{a} {g-1.5}H{b_}V{D}H{a}Z"),f"b({a-5}, {g-1}, 5, {D-g+6}, 0) + b({b_}, {g-1}, 5, {D-g+6}, 0) + b({a}, {D}, {w}, 5, 0)","T('"+''.join(f"M{a-5} {y}h5M{b_} {y}h5" for y in range(int(g)+16,int(D)-4,18))+"')","L('"+''.join(f"M{a} {y}h7v5h-7" for y in range(int(g)+9,int(D)-9,13))+"')",
      (f"b({x+lid*(w/2+20)-13}, {g-5}, 26, 5, 1) + T('M{x+lid*(w/2+20)-8} {g-3}h16')" if lid else ""),(f"b({a-4}, {g-5}, {w+8}, 5, 1) + T('M{a+4} {g-3}h{w-8}')" if cov else ""))
def hyd(x,y0,y1): return J(f"b({x-4}, {y0+7}, 8, {y1-y0-7}, 0)",f"b({x-7}, {y0+2}, 14, 6, 1)",f"b({x-9}, {y1-5}, 18, 5, 0)",f"b({x-3}, {y0-2}, 6, 4, 1)",f"T('M{x-7} {y0+12}h14M{x-4} {y0+18}h8M{x-4} {y0+24}h8')")
def stn(x,g,k=1): return grp(x,g,k,"b(-4, -40, 8, 40, 1)","b(-7, -4, 14, 4, 0)","b(-16, -32, 12, 8, 1) + b(4, -32, 12, 8, 1) + b(-19, -34, 4, 12, 1) + b(15, -34, 4, 12, 1)","L('M0 -40V-50M-12 -50h24')","T('M-4 -20h8M-4 -14h8M-4 -9h8M-12 -32v8M12 -32v8')")
def vnt(x,y,k=1): return grp(x,y,k,"b(-4, -14, 8, 14, 0)","b(-8, -17, 16, 4, 0)","b(-10, -36, 20, 19, 6)","c(0, -27, 5)","b(-3, -41, 6, 5, 1)","T('M-10 -21h20M-6 -32h5M4 -32h3')")
def klk(x,g,k=1): return grp(x,g,k,"b(-6, -44, 12, 44, 3)","b(-8, -48, 16, 6, 3)","L('M-6 -34h-8q-4 0 -4 5v4')","L('M6 -36l14 -6')","c(20, -42, 2)","T('M-3 -30h6M-3 -24h6M-3 -18h6M-3 -12h6')","b(-9, -3, 18, 3, 0)")
def gsa(x,y,k=1,al=0): return grp(x,y,k,"b(-9, -13, 18, 26, 3)","b(-6, -10, 12, 9, 1)","c(-3, 4, 2) + c(3, 4, 2)","T('M-4 -7h5M-4 -4h8M-5 9h10')","ink('M-14 -6q-5 6 0 12M-19 -9q-8 9 0 18M14 -6q5 6 0 12M19 -9q8 9 0 18', 0, 1.8)" if al else "")
def hrn(x,y,s): return f"ink('M{x-4*s:.1f} {y-27*s:.1f}L{x+3.5*s:.1f} {y-17*s:.1f}M{x+4*s:.1f} {y-27*s:.1f}L{x-3.5*s:.1f} {y-17*s:.1f}M{x-4.5*s:.1f} {y-17*s:.1f}H{x+4.5*s:.1f}', 0, 2)" # привязь
def trp(x,g,h=66,w=34): return J(f"L('M{x-w} {g}L{x-2} {g-h}M{x+w} {g}L{x+2} {g-h}M{x+4} {g-h}L{x+8} {g}')" if 0 else f"L('M{x-w} {g}L{x-2} {g-h}M{x+w} {g}L{x+2} {g-h}')",f"b({x-6}, {g-h-5}, 12, 7, 2)",f"T('M{x-w*.6:.0f} {g-h*.4:.0f}H{x+w*.6:.0f}')",f"c({x+w*.55:.0f}, {g-h*.45:.0f}, 4)")
def clp(x,y,w=16,h=20): return J(f"b({x}, {y}, {w}, {h}, 1) + b({x+w/2-3}, {y-2}, 6, 4, 1)","T('"+''.join(f"M{x+3} {y+5+i*3.5:g}h{w-6}" for i in range(int((h-6)//3.5)))+"')")
def cone(x,g): return J(f"body('M{x-6} {g-3}L{x-1.5} {g-20}h3L{x+6} {g-3}Z')",f"b({x-9}, {g-3}, 18, 3, 0)",f"T('M{x-4} {g-9}h8M{x-3} {g-14}h6')")
def fnc(x0,x1,g): return J(f"b({x0}, {g-26}, 4, 26, 0) + b({x1-4}, {g-26}, 4, 26, 0) + b({x0}, {g-24}, {x1-x0}, 8, 0)","T('"+''.join(f"M{x} {g-16}l6 -8" for x in range(int(x0)+6,int(x1)-8,10))+f"M{x0+4} {g-8}H{x1-4}')")
def flame(x,y): return raw(f"M{x} {y}q-9 -8 -2 -17q0 6 4 6q-1 -8 4 -13q0 8 5 12q4 8 -3 12z",o=.9)
def plt(x,y,w,h,*L): return J(f"b({x}, {y}, {w}, {h}, 3)",f"T('M{x+3} {y+3}h{w-6}v{h-6}h-{w-6}z')",*[lab(x+w/2,y+17+i*18,t,a='middle',z=14) for i,t in enumerate(L)])
def horse(x,g,k=1): return grp(x,g,k,"body('M0 0V-22Q-3 -34 6 -36H30Q36 -42 42 -56L46 -60L48 -56L58 -48L56 -43L48 -44Q46 -34 40 -26V0H35V-20H9V0Z')","L('M1 -33q-9 4 -7 20')","T('M40 -54q-4 8 -10 16M37 -52l-4 -1M35 -47l-4 -1M50 -53h1M4 -3h3M36 -3h3')")
def wall(X,Y,w,h): return "T('"+''.join(f"M{X} {Y+j*11}h{w}"+''.join(f"M{X+(j%2)*11+i*22} {Y+j*11}v11" for i in range(1-(j%2)+0,int(w//22)+(0 if j%2 else 0)) ) for j in range(int(h//11)))+"')"
