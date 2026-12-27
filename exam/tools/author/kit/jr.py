import sys
note=sys.argv[-1];p='docs/worklog/exam-alpha.md';t=open(p).read()
open(p,'w').write(t.replace('## Долги',note+'\n\n## Долги',1))
