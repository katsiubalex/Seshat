# go.sh N : пересборка урока N из /tmp/bN.*
cd /home/user/workspace/katsiubalex/Seshat; if [ $1 -gt 200 ]; then Q=2.$(($1-200)); else Q=1.$1; fi; git checkout -q exam/content exam/js
python3 /tmp/mk.py $1 /tmp/b$1.js /tmp/p$1.txt && node /tmp/l1_$1.js || { echo STOP-text; exit; }
python3 /tmp/b$1.py >/tmp/py.log 2>&1 || { tail -1 /tmp/py.log | cut -c1-300; grep -o "line [0-9]*" /tmp/py.log | tail -2; echo STOP-py; exit; }
python3 exam/tools/build.py|rg '^!'
node exam/tools/landing.js; bash /tmp/run.sh | rg -A8 "Перес[^:]*: [1-9]|Налож[^:]*: [1-9]|not ok|error|# fail"; node exam/tools/author/detail.js evv $Q | rg "$Q:"
bash /tmp/two.sh zv$1a,zv$1b,zv$1c,zv$1d,zv$1e,zv$1f,zv$1g,zv$1h zv$1i,$(rg -q "zv$1j:" exam/js/figures31.js && echo zv$1j,)zv$1t1,zv$1t2,zv$1t3,zv$1t4,zv$1t5,zv$1t6
