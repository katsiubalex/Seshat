import re
def one(x,g,r,q,y,p,ph,cb,cs,f,e,d,ex=''):
    if d-e<6: e=d-6
    return f"skb({x}, {{ g: {g}, r: {r}, q: {q}, y: {y}, p: {p}, ph: {ph}, cb: {cb}, cs: {cs}, f: {f}, e: {e}, d: {d}{ex} }})"
def cone(x,r,st,dy,l,R,w=30):
    a=x-r-14;b=x+r+14
    return f"M{l} {st}H{a-w}Q{a-6} {st+4} {a} {dy}",f"M{b} {dy}Q{b+6} {st+4} {b+w} {st}H{R}"
def water(x,r,st,dy,l,R,z,w=30):
    A,B=cone(x,r,st,dy,l,R,w)
    return f"wat('{A}H{x+r+14}{B[B.index('Q'):]}V{z}H{l}Z') + ink('{A}{B}', 1, 1.6)"
def waste(d): return f"`<path fill=\"var(--waste)\" fill-opacity=\".8\" d=\"{d}\"/>`"
def pipe(x,y0,y,X,w=8): return f"tube('M{x} {y0}V{y}H{X}', {w}) + brk({X+10}, {X+16}, {y}, {w}) + tube('M{X-2} {y}H{X+10}', {w})"
def broken(x,a,b): return f"`<path fill=\"var(--sf)\" d=\"M{x} {a}h10v{b-a}h-10z\"/>` + ink('M{x+5} {a}V{b}', 1, 5)"
def cloud(x,y=0): return f"body('M{x} {y+26}Q{x+2} {y+10} {x+20} {y+13}Q{x+36} {y+2} {x+50} {y+14}Q{x+68} {y+14} {x+66} {y+26}Z') + T('M{x+12} {y+31}l-4 11M{x+26} {y+31}l-4 11M{x+40} {y+31}l-4 11M{x+54} {y+31}l-4 11')"
def dent(x,r,Y,h=34,k=8):
    # смятие обсадной трубы: стенки вдавлены внутрь с двух сторон
    L=x-r-3.4;R=x+r+3.4
    return (f"`<path fill=\"var(--sf)\" d=\"M{L-1:.1f} {Y}H{L+3.9:.1f}V{Y+h}H{L-1:.1f}ZM{R+1:.1f} {Y}H{R-3.9:.1f}V{Y+h}H{R+1:.1f}Z\"/>` + "
      f"body('M{L:.1f} {Y}C{L:.1f} {Y+h*.3:.1f} {L+k} {Y+h*.3:.1f} {L+k} {Y+h/2}C{L+k} {Y+h*.7:.1f} {L:.1f} {Y+h*.7:.1f} {L:.1f} {Y+h}H{L+3.4:.1f}C{L+3.4:.1f} {Y+h*.7:.1f} {L+k+3.4:.1f} {Y+h*.7:.1f} {L+k+3.4:.1f} {Y+h/2}C{L+k+3.4:.1f} {Y+h*.3:.1f} {L+3.4:.1f} {Y+h*.3:.1f} {L+3.4:.1f} {Y}ZM{R:.1f} {Y}C{R:.1f} {Y+h*.3:.1f} {R-k} {Y+h*.3:.1f} {R-k} {Y+h/2}C{R-k} {Y+h*.7:.1f} {R:.1f} {Y+h*.7:.1f} {R:.1f} {Y+h}H{R-3.4:.1f}C{R-3.4:.1f} {Y+h*.7:.1f} {R-k-3.4:.1f} {Y+h*.7:.1f} {R-k-3.4:.1f} {Y+h/2}C{R-k-3.4:.1f} {Y+h*.3:.1f} {R-3.4:.1f} {Y+h*.3:.1f} {R-3.4:.1f} {Y}Z')")
def hole(x,y): return f"`<path fill=\"var(--ink)\" d=\"M{x} {y}l5 -4l4 5l-2 8l-6 1l-3 -5z\"/>`"
def poplar(x,y,h=60): return f"L('M{x} {y}V{y-h*.3:.0f}') + body('M{x} {y-h}Q{x+11} {y-h*.6:.0f} {x+8} {y-h*.25:.0f}Q{x} {y-h*.15:.0f} {x-8} {y-h*.25:.0f}Q{x-11} {y-h*.6:.0f} {x} {y-h}Z') + T('M{x} {y-h*.3:.0f}V{y-h*.8:.0f}M{x} {y-h*.4:.0f}l5 -7M{x} {y-h*.5:.0f}l-5 -7M{x} {y-h*.6:.0f}l4 -6')"
def put(S,prefix,after,scheme=None,name=None,old=None):
    p='exam/js/figures31.js';t=open(p).read()
    t=re.sub(r"\n    "+prefix+r"\w+: \[.*","",t)
    i=t.index(f"\n    {after}: ");e=t.index("\n",i+1)
    while not re.match(r"\n    \w+: |\n  \}",t[e:]): e=t.index("\n",e+1)
    t=t[:e]+''.join(f"\n    {k}: {v}," for k,v in S.items())+t[e:]
    if scheme:
        a=t.find(f"    {name}: {{")
        if a>=0: t=t[:a]+t[t.index("\n",a)+1:]
        i=t.index("    well: { t:");t=t[:i]+scheme+"\n"+t[i:]
    open(p,'w').write(t)
    if old:
        t=open(old).read()
        a=t.find(f"    {name}: {{")
        if a>=0:
            m=re.compile(r"\n    \w+: |\n  \}").search(t,a+5);t=t[:a]+t[m.start()+1:];open(old,'w').write(t)
