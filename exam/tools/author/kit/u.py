# общие помощники насосных: un, phone, jr, ext, cab, th
s2=open('/tmp/b22.py').read();exec(s2[:s2.index('# a\n')]);exec(s2[s2.index('def wheel'):s2.index('c1_=')])
def un(x,y,g,R=20,eye=1): return J(f"b({x-R-4}, {g-9}, {2*R+88}, 9, 0)",f"T('M{x-R+2} {g-9}v-4h8v4M{x+R+72} {g-9}v-4h8v4')",
 f"b({x-10}, {y+R-4}, 20, {g-9-y-R+4}, 0)",f"b({x+R-2}, {y-4}, 38, 8, 0)",f"b({x+R+5}, {y-12}, 24, 24, 3)",f"b({x+R+9}, {y+12}, 16, {g-9-y-12}, 0)",f"b({x+R+13}, {y-16}, 8, 4, 1)",
 (f"c({x+R+17}, {y+2}, 5) + T('M{x+R+12.5} {y+3}h9')" if eye else ""),
 f"b({x+R+34}, {y-17}, 46, 34, 3)",f"T('M{x+R+38} {y-11}h38M{x+R+38} {y-5}h38M{x+R+38} {y+1}h38M{x+R+38} {y+7}h38M{x+R+38} {y+12}h38')",f"b({x+R+47}, {y-24}, 18, 7, 1)",f"b({x+R+40}, {y+17}, 8, {g-9-y-17}, 0) + b({x+R+66}, {y+17}, 8, {g-9-y-17}, 0)",
 f"c({x}, {y}, {R}) + c({x}, {y}, {R*.45:.0f}) + c({x}, {y}, 3)",f"T('M{x-R+4} {y}h4M{x+R-8} {y}h4M{x} {y+R-8}v4')")
def phone(x,y): return J(f"b({x}, {y-12}, 30, 12, 2) + c({x+15}, {y-6}, 4)",f"body('M{x-4} {y-12}q0 -8 8 -8h22q8 0 8 8h-8v-3h-22v3z')")
def jr(x,y,w=44,h=8): return J(f"b({x}, {y-h}, {w}, {h}, 1)",f"T('M{x} {y-h+3}h{w}M{x} {y-h+6}h{w}M{x+w/2} {y-h}v{h}')")
def bookv(x,y,w,h,rows=7,fill=7): # раскрытый журнал, вид сверху
    k=(h-14)/rows;s=f"M{x+w/2} {y}v{h}"
    for i in range(rows+1): s+=f"M{x+5} {y+9+i*k:.1f}h{w/2-10}M{x+w/2+5} {y+9+i*k:.1f}h{w/2-10}"
    s+=f"M{x+w*.17:.0f} {y+9}v{h-14}M{x+w*.33:.0f} {y+9}v{h-14}M{x+w*.67:.0f} {y+9}v{h-14}M{x+w*.83:.0f} {y+9}v{h-14}"
    d=''.join(f"M{x+w*q:.0f} {y+9+(i+.6)*k:.1f}h{w*.09:.0f}" for i in range(fill) for q in(.05,.2,.36,.55,.7,.85))
    return J(f"b({x}, {y}, {w}, {h}, 3)",f"T('{s}')",f"ink('{d}', 0, 1.6)" if d else "")
def ext(x,g): return J(f"b({x}, {g-40}, 16, 40, 5)",f"b({x+5}, {g-46}, 6, 6, 1)",f"L('M{x+3} {g-49}h14M{x+5} {g-46}h-7q-5 2 -5 10v16')",f"T('M{x+3} {g-28}h10M{x+3} {g-23}h10M{x+3} {g-18}h10')")
def cab(x,g,w=52,h=96): return J(f"b({x}, {g-h}, {w}, {h}, 2)",f"b({x+6}, {g-h+7}, {w-12}, 18, 1)",f"T('M{x+10} {g-h+20}l8 -7l7 4l8 -6')",''.join([]) ,*[f"c({x+11+i*(w-22)/2}, {g-h+36}, 4)" for i in range(3)],*[f"b({x+8+i*(w-22)/2}, {g-h+47}, 6, 9, 1)" for i in range(3)],f"T('M{x+6} {g-h+64}h{w-12}v{h-72}h-{w-12}zM{x+w-12} {g-h+74}v8M{x+12} {g-12}h{w-26}M{x+12} {g-16}h{w-26}')")
def th(x,y0,y1,k): m=y1-(y1-y0)*k;return J(f"b({x-3}, {y0}, 6, {y1-y0}, 3)",f"c({x}, {y1+3}, 6)",f"ink('M{x} {y1+3}V{m:.0f}', 0, 2.6)","T('"+''.join(f"M{x+5} {y}h4" for y in range(int(y0)+4,int(y1)-3,6))+"')")
def dg(x,y,r,a,t=''): # прибор со стрелкой: a от -120 до 120 градусов
    import math;q=math.radians(a-90);s=''
    for i in range(9):
        z=math.radians(-120+i*30-90);s+=f"M{x+r*.95*math.cos(z):.1f} {y+r*.95*math.sin(z):.1f}L{x+r*.76*math.cos(z):.1f} {y+r*.76*math.sin(z):.1f}"
    return J(f"c({x}, {y}, {r})",f"T('{s}')",f"L('M{x} {y}L{x+r*.68*math.cos(q):.1f} {y+r*.68*math.sin(q):.1f}')",f"c({x}, {y}, 2)",lab(x,y+r*.72,t,a='middle',z=13) if t else "")
def pf(X,Y,w=166,h=126,d=22): return J(f"G('M{X+1} {Y+h-d}H{X+w-1}V{Y+h-1}H{X+1}Z')",f"L('M{X+1} {Y+h-d}H{X+w-1}')",gz(X+8,X+w-12,Y+h-d+5,Y+h-6,26,9))
def ck(x,y,r,hh,mm): 
    import math;p=lambda a,k:f"{x+r*k*math.sin(math.radians(a)):.1f} {y-r*k*math.cos(math.radians(a)):.1f}"
    return J(f"c({x}, {y}, {r})","T('"+''.join(f"M{p(i*30,.95)}L{p(i*30,.8)}" for i in range(12))+"')",f"L('M{x} {y}L{p(hh*30+mm/2,.5)}M{x} {y}L{p(mm*6,.75)}')")
def scr(x,y,w=34,h=24): return J(f"b({x}, {y-h-6}, {w}, {h}, 2)",f"b({x+w/2-3}, {y-6}, 6, 6, 0)",f"T('M{x+4} {y-h}h{w-8}M{x+4} {y-h+5}h{w-14}M{x+4} {y-13}l6 -5l6 3l8 -6')")
def dsk(x,g,w,h=30): return J(f"b({x}, {g-h}, {w}, 5, 1)",f"b({x+5}, {g-h+5}, 26, {h-5}, 0)",f"T('M{x+5} {g-h+14}h26M{x+14} {g-h+10}h8M{x+14} {g-h+19}h8')",f"L('M{x+w-6} {g-h+5}V{g}')")
def bls(x,y,*a): return "T('"+''.join(f"M{x} {y}m{p}" for p in a)+"')"
def fl2(g,H): return J(floor(g,H),gz(12,330,g+7,H-4,32,9))
