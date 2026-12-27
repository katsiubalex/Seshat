# asm.sh N lastPrevScene oldSchemeFile : /tmp/s20N.py -> /tmp/b20N.py
N=$1
(cat /tmp/hp2.py /tmp/hp3.py /tmp/s$N.py; echo "import glob
for f in glob.glob('exam/js/figures*.js'):
    t=open(f).read();n=re.sub(r\"\\n    zw$((N-200))[a-z]\\w*: \\[.*\",\"\",t) if not f.endswith('figures31.js') else t
    if n!=t: open(f,'w').write(n)
put(S,'zv$N','$2',sch,'v$N','exam/js/$3')") > /tmp/b$N.py
