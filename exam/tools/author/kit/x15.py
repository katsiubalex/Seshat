def dark(d,o=.8): return f"`<path fill=\"var(--ink)\" fill-opacity=\"{o}\" d=\"{d}\"/>`"
def cab(x,y,w,h): return J(f"b({x}, {y}, {w}, {h}, 1)",f"b({x+4}, {y+4}, {w-8}, {h-8}, 0)")
def therm(x,y,h,k): return J(f"b({x-4}, {y}, 8, {h}, 4)",f"c({x}, {y+h+3}, 6)",f"ink('M{x} {y+h+3}V{y+h*(1-k):.0f}', 0, 3)","T('"+''.join(f"M{x+5} {y+6+i*8}h5" for i in range(int((h-6)//8)))+"')")
