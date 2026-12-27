# вопрос, число шагов
cd /home/user/workspace/katsiubalex/Seshat; Q=$1; N=$2
sed "s/\[\['osp','1'\],\['osp','2'\],\['evv','1.1'\]\]/[['evv','$Q']]/; s/i<16/i<$N/" /tmp/s2.js >/tmp/sx.js
sed "s/\[\['evv','1.2','light'\],\['evv','1.2','dark'\]\]/[['evv','$Q','light']]/" /tmp/q12.js >/tmp/qx.js
(python3 -m http.server 8123 >/dev/null 2>&1 & echo $! >/tmp/h); sleep 1; node /tmp/sx.js|tail -1; node /tmp/qx.js; kill $(cat /tmp/h)
python3 - $Q $N <<'P'
from PIL import Image
import sys
q,n=sys.argv[1],int(sys.argv[2]);d='/home/user/workspace/shots/'
f=[d+f'eevv{q}_{i}.png' for i in range(n)]
I=[Image.open(x).convert('RGB') for x in f];h=Image.open(d+f'q-evv{q}light.png').convert('RGB');h=h.crop((0,0,h.width,min(h.height,3000)));I=[h]+I
I=[i.resize((400,int(i.height*400/i.width))) for i in I]
for k in range(0,len(I),7):
    J=I[k:k+7];W=Image.new('RGB',(405*len(J),max(i.height for i in J)))
    for j,i in enumerate(J):W.paste(i,(j*405,0))
    W.save(f'/tmp/w{k//7}.png')
P
