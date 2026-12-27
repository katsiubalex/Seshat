exec(open('/tmp/w8.py').read())
GR=lambda X,Y,n,g,*a:pn(X,Y,166,126,n,pf(X,Y,166,126,126-g+Y),*a)
def ph(x,g,s): return f"ink('M{x-4.6*s:.1f} {g-33*s:.1f}v{4.5*s:.1f}M{x+4.6*s:.1f} {g-33*s:.1f}v{4.5*s:.1f}', 0, 3.4)" # наушники
def geo(x,g,s=1.5,d=14): return J(f"guy({x}, {g}, {s}, 1)",ph(x,g,s),f"L('M{x+d} {g-8}V{g-18*s:.0f}H{x+6*s:.0f}')",f"b({x+d-8}, {g-8}, 16, 8, 3)",f"T('M{x+d-5} {g-4}h10')",f"T('M{x+4*s:.0f} {g-29*s:.0f}q8 2 {d-4*s:.0f} {11*s:.0f}')")
def sn(x,y): return J(f"b({x-5}, {y-8}, 10, 8, 1)",f"L('M{x} {y-8}v-7')",f"c({x}, {y-17}, 2)")
def cr(x,y,k=1): return grp(x,y,k,"b(-22, -30, 44, 30, 3)","b(-17, -26, 34, 17, 1)","T('M-17 -13h34M-14 -13q8 0 10 -2q3 -9 5 0q3 2 12 2')","c(-12, -4, 2) + c(-4, -4, 2) + c(4, -4, 2)","L('M-8 -30q8 -8 16 0')")
def hum(x,y,*r): return "ink('"+''.join(f"M{x-q} {y-q*.7:.1f}q{-q*.35:.1f} {q*.7:.1f} 0 {q*1.4:.1f}M{x+q} {y-q*.7:.1f}q{q*.35:.1f} {q*.7:.1f} 0 {q*1.4:.1f}" for q in r)+"', 0, 1.6)"
def ck2(x,y,h=6): return f"L('M{x-2} {y-h}l4 {h*.6:.0f}l-4 {h*.6:.0f}l4 {h*.7:.0f}')"
def cyl(x,g): return J(f"b({x-7}, {g-38}, 14, 38, 5)",f"b({x-3}, {g-44}, 6, 6, 1)",f"L('M{x-5} {g-46}h10')",f"T('M{x-7} {g-24}h14M{x-7} {g-19}h14M{x-4} {g-10}h8')")
def gau(x,g,y,m,r=13,t=''): return J(f"tube('M{x} {y}V{g-24}', 4)",dg(x,g-24-r,r,m2a(m,60)),lab(x,g-24-2*r-6,t,a='middle',z=14) if t else "")
gas=lambda P:"ink('"+''.join(f"M{x} {y}q-3 -4 0 -7q3 -4 0 -7" for x,y in P)+"', 0, 1.5)"
