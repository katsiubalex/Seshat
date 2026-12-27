exec(open('/tmp/u.py').read())
import math
def hs(x,g,w=34,h=22): return J(f"b({x}, {g-h}, {w}, {h}, 0)",f"body('M{x-4} {g-h}L{x+w/2} {g-h-15}L{x+w+4} {g-h}Z')",f"T('M{x+5} {g-h+6}h9v8h-9zM{x+9.5} {g-h+6}v8M{x+w-12} {g}v-14h7v14M{x+4} {g-h-4}h{w-8}M{x+9} {g-h-8}h{w-18}')")
def fb(x,g,n=5,w=42,lit=()): # многоэтажный дом
    k=max(2,int((w-6)//11));s=''.join(f"M{x+6+i*11} {g-n*14+j*14}h6v7h-6z" for i in range(k) for j in range(n-1 if n>1 else n))+f"M{x+w/2-4} {g}v-11h8v11M{x+5} {g-6}h5M{x+w-10} {g-6}h5"
    l=[f"b({x+6+i*11}, {g-n*14+j*14}, 6, 7, 0) + ink('M{x+7+i*11} {g-n*14+j*14+3.5}h4', 0, 4)" for i,j in lit]
    return J(f"b({x}, {g-n*14-5}, {w}, {n*14+5}, 0)",f"b({x-2}, {g-n*14-9}, {w+4}, 5, 0)",f"T('{s}')",*l)
def wtw(x,g,H=84,lv=.8,w=46): # водонапорная башня: x ось, H высота до крыши
    t=g-H;b_=t+30
    return J(f"L('M{x-w/2+6} {b_}L{x-w/2} {g}M{x+w/2-6} {b_}L{x+w/2} {g}')",f"T('M{x-w/2+4} {b_+(g-b_)*.35:.0f}H{x+w/2-4}M{x-w/2+2} {b_+(g-b_)*.7:.0f}H{x+w/2-2}M{x-w/2+5} {b_+(g-b_)*.35:.0f}L{x+w/2-2} {b_+(g-b_)*.7:.0f}M{x+w/2-5} {b_+(g-b_)*.35:.0f}L{x-w/2+2} {b_+(g-b_)*.7:.0f}')",
     f"tube('M{x} {b_}V{g}', 6)",f"b({x-w/2}, {t}, {w}, 30, 1)",wt(f"M{x-w/2+1} {t+29-26*lv:.0f}H{x+w/2-1}V{t+29}H{x-w/2+1}Z",.7),f"ink('M{x-w/2+1} {t+29-26*lv:.0f}H{x+w/2-1}', 1, 1.6)",f"body('M{x-w/2-4} {t}L{x} {t-13}L{x+w/2+4} {t}Z')",f"T('M{x-w/2+3} {t-3}h{w-6}M{x-10} {t-7}h20M{x+w/2-5} {t+4}v22')")
def pst(x,g,w=58,h=44,n=1): # насосная с открытой стеной
    return J(f"b({x}, {g-h}, {w}, {h}, 0)",f"b({x-4}, {g-h-6}, {w+8}, 6, 0)",f"T('M{x+4} {g-h+5}h{w-8}M{x+4} {g-h+9}h{w-14}')",*[bigp2(x+14+i*(w-14)/max(n,1),g) for i in range(n)])
def bigp2(x,g): return J(f"b({x-9}, {g-4}, 38, 4, 0)",f"b({x-4}, {g-9}, 8, 5, 0)",f"b({x+8}, {g-20}, 18, 13, 2)",f"T('M{x+10} {g-17}h14M{x+10} {g-14}h14M{x+10} {g-11}h14')",f"b({x+11}, {g-7}, 3, 3, 0) + b({x+20}, {g-7}, 3, 3, 0)",f"c({x}, {g-14}, 9) + c({x}, {g-14}, 3)")
def well(x,g,y,w=30,k=1): # колодец с задвижкой: g земля, y ось трубы
    return J(sf(f"M{x-w/2} {g}H{x+w/2}V{y+14}H{x-w/2}Z"),f"L('M{x-w/2} {g}V{y+14}H{x+w/2}V{g}')",f"b({x-11}, {g-5}, 22, 5, 1)",f"T('M{x-7} {g-3}h14M{x-w/2-3} {g+10}h3M{x+w/2} {g+10}h3M{x-w/2-3} {g+22}h3M{x+w/2} {g+22}h3')",f"tube('M{x-w/2-2} {y}H{x+w/2+2}', 7)",f"vlv({x}, {y}, .8)" if k else "")
def gd(g,H,x0=0,x1=340): return J(f"G('M{x0} {g}H{x1}V{H}H{x0}Z')",f"L('M{x0} {g}H{x1}')")
def m2a(m,mx=100): return -120+240*m/mx
def moon(x,y): return f"body('M{x} {y-9}a9 9 0 1 0 9 9a7 7 0 0 1 -9 -9z')"
def spray(x,y,s=1): return f"ink('M{x} {y}q{-5*s} {-10*s} {-14*s} {-8*s}M{x} {y}q0 {-12*s} {-4*s} {-20*s}M{x} {y}q{4*s} {-10*s} {12*s} {-10*s}', 1, 1.8)"
def lk(x,y): return f"ink('M{x} {y}q-3 8 -10 12M{x} {y}v15M{x} {y}q3 8 10 12', 1, 1.8)"
