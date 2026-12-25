"""Шаги урока для файлов <курс>_<номер>.py. Порядок полей описан в README.md."""
def pick(v,q,p,o,t=None):
    d=dict(k='pick',q=q,p=p,o=o)
    if t:d['t']=t
    d['v']=v; return d
def text(v,h,p,flow,t,key=None): return dict(k='text',h=h,p=p,flow=flow,t=t,key=key,v=v)
def sort(v,h,p,b,i,t=None):
    d=dict(k='sort',h=h,p=p,b=b,i=i)
    if t:d['t']=t
    d['v']=v; return d
def find(v,h,p,i,t=None):
    d=dict(k='find',h=h,p=p,i=i)
    if t:d['t']=t
    d['v']=v; return d
