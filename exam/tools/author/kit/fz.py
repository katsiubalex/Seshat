import re,sys
p=sys.argv[1];L=open(p).read().split('\n')
for i,l in enumerate(L):
    if l: L[i]=re.sub(r'(\d) (\d{3})(?!\d)','\\1\u00a0\\2',re.sub(r'(\d) (м³|м²|см|мм|мг/л|мкм|мл|ч\b|кг|м\b|л\b)','\\1\u00a0\\2',l)) if l[0] in 'NRPQTSO-' else l
    L[i]=L[i].replace('п. ','п.\u00a0')
open(p,'w').write('\n'.join(L))
