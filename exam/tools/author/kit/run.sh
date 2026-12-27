python3 exam/tools/build.py | rg '^!'; A=exam/tools/author
for n in "osp 1" "osp 2" "evv 1.1" "evv 1.2; node exam/tools/author/detail.js evv 1.4"; do node $A/detail.js $n 2>&1| head -9|cut -c1-200; done; node $A/cross.js 2>&1|head -12; node $A/shots.js geo 2>&1| tail -5
node exam/tools/landing.js 2>&1 | head -5 
node --test tests/exam.test.js 2>&1 | rg "^not ok|^    not ok|AssertionError|^\s+[+-] |error:|^# (pass|fail)" | cut -c1-300| head -40
