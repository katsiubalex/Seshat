import re
P='/home/user/workspace/katsiubalex/Seshat/exam/js/figures31.js'
s=open(P).read()
def span(k):
    a=s.index("\n    %s: ["%k)+1;return a,re.compile(r"\n    (?:zv?\w+: |//|/\*)|\n  }").search(s,a).start()
def get(k): a,b=span(k);return s[a:b]
def scene(k,new):
    global s
    a,b=span(k);s=s[:a]+"    %s: %s,"%(k,new)+s[b:]
def sub(k,*prs):
    global s
    a,b=span(k);t=s[a:b]
    for o,n in prs:
        assert t.count(o)==1,(k,o,t.count(o));t=t.replace(o,n)
    s=s[:a]+t+s[b:]
def glob(o,n,c=1):
    global s
    assert s.count(o)==c,(o[:60],s.count(o));s=s.replace(o,n)
def save(): open(P,'w').write(s)
